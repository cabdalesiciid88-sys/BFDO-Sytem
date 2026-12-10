import { z } from "zod";

const emptyToUndefined = (v: unknown) =>
  v == null || (typeof v === "string" && v.trim() === "") ? undefined : v;

export const departmentSchema = z.object({
  name: z.string().trim().min(1, "Department name is required").max(120),
  description: z.preprocess(emptyToUndefined, z.string().trim().max(2000).optional()),
});

export const positionSchema = z.object({
  title: z.string().trim().min(1, "Position title is required").max(120),
  departmentId: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  description: z.preprocess(emptyToUndefined, z.string().trim().max(2000).optional()),
});
