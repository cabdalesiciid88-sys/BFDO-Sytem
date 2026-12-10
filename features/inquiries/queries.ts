import "server-only";
import { prisma } from "@/lib/db/client";
import type { InquiryStatus, InquiryType, Prisma } from "@prisma/client";

export const INQUIRIES_PAGE_SIZE = 25;

export async function listInquiries(filters: { status?: InquiryStatus; type?: InquiryType; page?: number }) {
  const where: Prisma.InquiryWhereInput = {
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.type ? { type: filters.type } : {}),
  };
  const page = Math.max(1, filters.page ?? 1);
  const [rows, total, newCount] = await Promise.all([
    prisma.inquiry.findMany({
      where,
      orderBy: { submittedAt: "desc" },
      skip: (page - 1) * INQUIRIES_PAGE_SIZE,
      take: INQUIRIES_PAGE_SIZE,
      include: { assignedTo: { select: { fullName: true } } },
    }),
    prisma.inquiry.count({ where }),
    prisma.inquiry.count({ where: { status: "NEW" } }),
  ]);
  return { rows, total, newCount, page, pageCount: Math.max(1, Math.ceil(total / INQUIRIES_PAGE_SIZE)) };
}

export async function getInquiry(id: string) {
  return prisma.inquiry.findUnique({
    where: { id },
    include: { assignedTo: { select: { id: true, fullName: true } } },
  });
}
