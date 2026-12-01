import "dotenv/config";
import { z } from "zod";

export const llmResponseSchema = z.object({
  language: z.string().default("en"),
  classification: z.string().optional(),
  answer: z.string(),
});

export async function llmClient({ prompt, system, imageUrl, json = true, timeoutMs = 30000 }) {
  if (!process.env.LLM_API_KEY) throw new Error("LLM_API_KEY is not configured");

  const provider = process.env.LLM_PROVIDER || "gemini";
  if (provider !== "gemini") throw new Error(`Unsupported LLM_PROVIDER: ${provider}`);

  const model = process.env.LLM_MODEL || "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.LLM_API_KEY}`;
  const parts = [{ text: `${system ? `${system}\n\n` : ""}${prompt}` }];
  if (imageUrl) parts.push({ inlineData: { mimeType: "image/jpeg", data: imageUrl } });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: json ? { responseMimeType: "application/json" } : {},
      }),
    });
    if (!response.ok) throw new Error(`LLM request failed (${response.status})`);
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "";
    if (!text) throw new Error("LLM returned an empty result");
    return json ? JSON.parse(text) : text;
  } finally {
    clearTimeout(timer);
  }
}
