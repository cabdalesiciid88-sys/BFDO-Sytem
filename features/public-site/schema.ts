import { z } from "zod";

const emptyToUndefined = (v: unknown) =>
  v == null || (typeof v === "string" && v.trim() === "") ? undefined : v;

export const INQUIRY_TYPE_VALUES = ["GENERAL", "VOLUNTEER", "PARTNERSHIP", "COLLABORATION", "PROGRAM"] as const;

export const INQUIRY_TYPE_LABELS: Record<(typeof INQUIRY_TYPE_VALUES)[number], string> = {
  GENERAL: "General inquiry",
  VOLUNTEER: "I want to volunteer",
  PARTNERSHIP: "Partnership request",
  COLLABORATION: "Collaboration proposal",
  PROGRAM: "Question about a program",
};

export const inquirySchema = z.object({
  type: z.enum(INQUIRY_TYPE_VALUES),
  fullName: z.string().trim().min(2, "Please enter your name").max(200),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address").max(254),
  phone: z.preprocess(emptyToUndefined, z.string().trim().max(50).optional()),
  organization: z.preprocess(emptyToUndefined, z.string().trim().max(200).optional()),
  programArea: z.preprocess(emptyToUndefined, z.string().trim().max(100).optional()),
  message: z
    .string()
    .trim()
    .min(10, "Please write a short message (at least 10 characters)")
    .max(5000, "Please keep your message under 5,000 characters"),
});

export type InquiryInput = z.infer<typeof inquirySchema>;
