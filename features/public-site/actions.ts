"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { prisma } from "@/lib/db/client";
import { isRateLimited } from "@/lib/auth/rate-limit";
import { inquirySchema } from "@/features/public-site/schema";

export type InquiryFormState =
  | { status: "error"; message: string; values?: Record<string, string> }
  | { status: "success" }
  | null;

const INQUIRY_RATE_LIMIT = { maxAttempts: 5, windowMs: 60 * 60 * 1000 };
const FIELDS = ["type", "fullName", "email", "phone", "organization", "programArea", "message"] as const;

async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/**
 * Public, unauthenticated form handler. Defences: server-side validation,
 * a hidden honeypot field, and a per-IP rate limit. Stores the message for
 * staff review only; it never creates accounts or member records.
 */
export async function submitInquiry(_prev: InquiryFormState, formData: FormData): Promise<InquiryFormState> {
  const values: Record<string, string> = {};
  for (const name of FIELDS) {
    const v = formData.get(name);
    if (typeof v === "string") values[name] = v;
  }

  // Honeypot: real visitors never see or fill the "website" field. Pretend
  // success so bots get no signal.
  if (typeof formData.get("website") === "string" && String(formData.get("website")).length > 0) {
    return { status: "success" };
  }

  const ip = await clientIp();
  if (isRateLimited(`inquiry:${ip}`, INQUIRY_RATE_LIMIT)) {
    return {
      status: "error",
      message: "You've sent several messages recently. Please wait an hour and try again.",
      values,
    };
  }

  const parsed = inquirySchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Please check the form.", values };
  }

  try {
    await prisma.inquiry.create({
      data: {
        ...parsed.data,
        phone: parsed.data.phone ?? null,
        organization: parsed.data.organization ?? null,
        programArea: parsed.data.programArea ?? null,
        ipHash: createHash("sha256").update(ip).digest("hex"),
      },
    });
  } catch (err) {
    console.error("[inquiry] failed to save", err);
    return {
      status: "error",
      message: "Sorry, we couldn't send your message just now. Please try again in a few minutes.",
      values,
    };
  }

  return { status: "success" };
}
