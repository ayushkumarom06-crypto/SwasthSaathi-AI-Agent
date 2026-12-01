import { z } from "zod";

export const agentRunSchema = z.object({
  agent: z.enum([
    "orchestrator","intake","explainer","care_navigator","safety_triage",
    "reviewer","companion","quiz_master"
  ]),
  status: z.enum(["running","completed","failed","fallback"]),
  output: z.unknown(),
  durationMs: z.number().nonnegative(),
});

export const turnLimit = 6;
export const revisionLimit = 2;

export function isRedFlagText(text = "") {
  const flags = [
    "chest pain","cannot breathe","can't breathe","trouble breathing","stroke",
    "face droop","severe bleeding","suicide","self harm","choking","unconscious",
    "seizure","snake bite","snakebite","heart attack"
  ];
  const lower = text.toLowerCase();
  return flags.some((flag) => lower.includes(flag));
}

export async function executeWithRetry(task, fallback, retries = 1) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
    }
  }
  return typeof fallback === "function" ? fallback(lastError) : fallback;
}
