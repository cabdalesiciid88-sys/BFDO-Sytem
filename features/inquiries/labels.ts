import type { InquiryStatus } from "@prisma/client";

export const INQUIRY_STATUS_VALUES = ["NEW", "IN_PROGRESS", "RESPONDED", "CLOSED"] as const satisfies readonly InquiryStatus[];

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  NEW: "New",
  IN_PROGRESS: "In progress",
  RESPONDED: "Responded",
  CLOSED: "Closed",
};

export function inquiryStatusVariant(status: InquiryStatus): "default" | "secondary" | "outline" {
  if (status === "NEW") return "default";
  if (status === "CLOSED") return "outline";
  return "secondary";
}

/** Short labels for staff screens (the public form uses friendlier wording). */
export const INQUIRY_TYPE_SHORT: Record<string, string> = {
  GENERAL: "General",
  VOLUNTEER: "Volunteer",
  PARTNERSHIP: "Partnership",
  COLLABORATION: "Collaboration",
  PROGRAM: "Program question",
};
