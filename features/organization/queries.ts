import "server-only";
import { prisma } from "@/lib/db/client";

export async function listDepartmentsWithCounts() {
  return prisma.department.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { users: { where: { status: { not: "ARCHIVED" } } }, positions: true } },
    },
  });
}

export async function listPositionsWithCounts() {
  return prisma.position.findMany({
    orderBy: [{ isActive: "desc" }, { title: "asc" }],
    include: {
      department: { select: { id: true, name: true } },
      _count: { select: { users: { where: { status: { not: "ARCHIVED" } } } } },
    },
  });
}
