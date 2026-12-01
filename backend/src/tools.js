import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

const dir = path.join(process.cwd(), "src", "data");
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));

export const referenceInput = z.object({ testName: z.string().min(1), ageRange: z.string().default("adult") });
export const medicineInput = z.object({ name: z.string().min(1) });
export const schemeInput = z.object({ profile: z.object({ region: z.string().optional(), ageRange: z.string().optional(), category: z.string().optional() }).partial() });
export const firstAidInput = z.object({ topic: z.string().min(1) });

export function lookupReferenceRange(input) {
  const data = referenceInput.parse(input);
  const match = readJson("reference_ranges.json").find((entry) => entry.test.toLowerCase().includes(data.testName.toLowerCase()) || data.testName.toLowerCase().includes(entry.test.toLowerCase()));
  return match ? z.object({test:z.string(),unit:z.string(),low:z.number(),high:z.number(),borderlineMargin:z.number().optional()}).parse(match) : null;
}

export function lookupMedicineInfo(input) {
  const data = medicineInput.parse(input);
  const match = readJson("medicines.json").find((entry) => entry.name.toLowerCase() === data.name.toLowerCase());
  return match ? z.object({name:z.string(),purpose:z.string(),precautions:z.string(),source:z.string()}).parse(match) : null;
}

export function searchHealthSchemes(input) {
  const data = schemeInput.parse(input);
  return z.array(z.object({name:z.string(),eligibility:z.string(),documents:z.array(z.string()),link:z.string(),verification:z.string()})).parse(readJson("schemes.json"));
}

export function getFirstAid(input) {
  const data = firstAidInput.parse(input);
  const match = readJson("first_aid.json").find((entry) => entry.topic === data.topic.toLowerCase());
  return match ? z.object({topic:z.string(),steps:z.array(z.string()),emergencyTriggers:z.array(z.string())}).parse(match) : null;
}
