"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db/client";
import { requireUser } from "@/lib/auth/current-user";
import { CAN_MANAGE_INQUIRIES } from "@/lib/permissions/roles";
import { recordAuditLog } from "@/lib/audit/log";
import { INQUIRY_STATUS_VALUES } from "@/features/inquiries/labels";

export type InquiryUpdateState = { error: string } | { success: true } | null;

const emptyToUndefined = (v: unknown) =>
  v == null || (typeof v === "string" && v.trim() === "") ? undefined : v;

const updateSchema = z.object({
  status: z.enum(INQUIRY_STATUS_VALUES),
  assignedToId: z.preprocess(emptyToUndefined, z.string().optional()),
  internalNotes: z.preprocess(emptyToUndefined, z.string().trim().max(10000).optional()),
});

export async function updateInquiry(
  inquiryId: string,
  _prev: InquiryUpdateState,
  formData: FormData,
): Promise<InquiryUpdateState> {
  const user = await requireUser();
  if (!CAN_MANAGE_INQUIRIES.has(user.role)) return { error: "You do not have permission to handle inquiries." };

  const parsed = updateSchema.safeParse({
    status: formData.get("status"),
    assignedToId: formData.get("assignedToId"),
    internalNotes: formData.get("internalNotes"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };

  const before = await prisma.inquiry.findUnique({ where: { id: inquiryId } });
  if (!before) return { error: "Inquiry not found." };

  if (parsed.data.assignedToId) {
    const assignee = await prisma.user.findUnique({ where: { id: parsed.data.assignedToId } });
    if (!assignee || assignee.status !== "ACTIVE") return { error: "Choose an active member to assign." };
  }

  const data = {
    status: parsed.data.status,
    assignedToId: parsed.data.assignedToId ?? null,
    internalNotes: parsed.data.internalNotes ?? null,
  };
  await prisma.inquiry.update({ where: { id: inquiryId }, data });
  await recordAuditLog({
    actorId: user.id,
    action: "inquiry.update",
    targetType: "Inquiry",
    targetId: inquiryId,
    beforeValue: { status: before.status, assignedToId: before.assignedToId },
    afterValue: { status: data.status, assignedToId: data.assignedToId },
  });

  revalidatePath("/inquiries");
  revalidatePath(`/inquiries/${inquiryId}`);
  return { success: true };
}
