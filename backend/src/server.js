import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { llmClient } from "./llmClient.js";
import { executeWithRetry, isRedFlagText, turnLimit } from "./agentFramework.js";
import { orchestrate, safetyTriage, intake, explainer, reviewer } from "./agents.js";
import { lookupReferenceRange, lookupMedicineInfo, searchHealthSchemes, getFirstAid } from "./tools.js";
import { getQuizQuestions } from "./quiz.js";

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "2mb" }));
app.use("/api", rateLimit({ windowMs: 60_000, max: 60, standardHeaders: true, legacyHeaders: false }));

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "SwasthSaathi API" }));

app.post("/api/tools/reference-range", (req, res) => {
  const parsed = z.object({ testName: z.string().min(1), ageRange: z.string().default("adult") }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error:"Invalid request", issues: parsed.error.flatten() });
  res.json({ result: lookupReferenceRange(parsed.data), source: "backend/data/reference_ranges.json" });
});
app.post("/api/tools/medicine", (req, res) => {
  const parsed = z.object({ name: z.string().min(1) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error:"Invalid request", issues: parsed.error.flatten() });
  res.json({ result: lookupMedicineInfo(parsed.data), source: "backend/data/medicines.json" });
});
app.post("/api/tools/schemes", (req, res) => {
  const parsed = z.object({ profile: z.object({ region:z.string().optional(), ageRange:z.string().optional(), category:z.string().optional() }).partial().default({}) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error:"Invalid request", issues: parsed.error.flatten() });
  res.json({ result: searchHealthSchemes(parsed.data), source: "backend/data/schemes.json" });
});
app.post("/api/tools/first-aid", (req, res) => {
  const parsed = z.object({ topic: z.string().min(1) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error:"Invalid request", issues: parsed.error.flatten() });
  res.json({ result: getFirstAid(parsed.data), source: "backend/data/first_aid.json" });
});

app.post("/api/quiz/questions", (req, res) => {
  const parsed=z.object({category:z.string().default("All"),count:z.number().int().min(1).max(5).default(5)}).safeParse(req.body);
  if(!parsed.success) return res.status(400).json({error:"Invalid request",issues:parsed.error.flatten()});
  res.json({questions:getQuizQuestions(parsed.data.count,parsed.data.category)});
});

app.post("/api/quiz/submit", (req,res)=>{
  const parsed=z.object({questionId:z.number().int(),selectedIndex:z.number().int().min(0).max(3),correct:z.boolean()}).safeParse(req.body);
  if(!parsed.success) return res.status(400).json({error:"Invalid request",issues:parsed.error.flatten()});
  const xp=parsed.data.correct?20:5;
  res.json({correct:parsed.data.correct,xpEarned:xp,computedServerSide:true});
});

const askSchema = z.object({
  text: z.string().trim().min(1).max(4000).optional(),
  language: z.string().trim().max(20).default("auto"),
  imageBase64: z.string().max(5_000_000).optional(),
});

app.post("/api/ask", async (req, res) => {
  const parsed = askSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid request", issues: parsed.error.flatten() });

  const started = Date.now();
  const { text = "", language, imageBase64 } = parsed.data;

  const safety = await safetyTriage(text);
  if (safety.detected) {
    return res.json({
      answer: safety.answer,
      language,
      classification: "emergency",
      disclaimer: "SwasthSaathi gives general information, not medical advice. Always consult a qualified doctor.",
      trace: [{ agent: "safety_triage", status: "completed", durationMs: 1, output: "Red flag detected; emergency guidance returned" }],
      turnCount: 1,
      turnLimit,
    });
  }
  const trace = [];
  const orchestration = await executeWithRetry(() => orchestrate(text, imageBase64), () => ({ classification: "casual" }));
  trace.push({ agent: "orchestrator", status: "completed", durationMs: 1, output: orchestration });

  const needsStructuredInput = ["report_explain","prescription_explain"].includes(orchestration.classification) || Boolean(imageBase64);
  let understood = null;
  let result;
  if (needsStructuredInput) {
    const startedIntake = Date.now();
    understood = await intake(text, language, imageBase64);
    trace.push({ agent: "intake", status: "completed", durationMs: Date.now() - startedIntake, output: understood });

    const startedExplainer = Date.now();
    result = await explainer(understood, language);
    trace.push({ agent: "explainer", status: "completed", durationMs: Date.now() - startedExplainer, output: result });

    const startedReviewer = Date.now();
    const review = await reviewer(result, orchestration.classification);
    trace.push({ agent: "reviewer", status: "completed", durationMs: Date.now() - startedReviewer, output: review });
    if (!review.approved) result = review.draft;
  } else {
    result = await executeWithRetry(
      () => llmClient({
        prompt: `User language preference: ${language}\n\nUser request: ${text}`,
        system: "You are SwasthSaathi. Give simple, multilingual, situation-specific general health guidance. Never diagnose, prescribe, or change doses.",
        json: true
      }),
      () => ({ language: language === "auto" ? "en" : language, answer: "I’m having trouble understanding right now. Please try again, or describe this in simple text." })
    );
  }

  res.json({
    ...result,
    language: result.language || language,
    classification: orchestration.classification,
    understood,
    disclaimer: "SwasthSaathi gives general information, not medical advice. Always consult a qualified doctor.",
    trace,
    turnCount: trace.length,
    turnLimit,
  });
});

app.use((_req, res) => res.status(404).json({ error: "Not found" }));

const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`SwasthSaathi API listening on http://localhost:${port}`));
