import "server-only";
import { prisma } from "@/lib/db/client";
import type { MemberCategory, Prisma, Role, UserStatus } from "@prisma/client";

export type TeamListFilters = {
  search?: string;
  role?: Role;
  status?: UserStatus;
  category?: MemberCategory;
  departmentId?: string;
  page?: number;
};

export const MEMBERS_PAGE_SIZE = 25;

export async function listUsers(filters: TeamListFilters = {}) {
  const and: Prisma.UserWhereInput[] = [];
  if (filters.role) and.push({ role: filters.role });
  if (filters.category) and.push({ category: filters.category });
  if (filters.departmentId) and.push({ departmentId: filters.departmentId });
  // Archived former members are hidden unless explicitly asked for, so the
  // directory shows the current organization by default.
  if (filters.status) and.push({ status: filters.status });
  else and.push({ status: { not: "ARCHIVED" } });
  if (filters.search) {
    and.push({
      OR: [
        { fullName: { contains: filters.search } },
        { email: { contains: filters.search } },
        { bfdoId: { contains: filters.search } },
      ],
    });
  }

  const where: Prisma.UserWhereInput = { AND: and };
  const page = Math.max(1, filters.page ?? 1);

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        bfdoId: true,
        fullName: true,
        email: true,
        role: true,
        status: true,
        category: true,
        department: { select: { id: true, name: true } },
        position: { select: { id: true, title: true } },
      },
      orderBy: { fullName: "asc" },
      skip: (page - 1) * MEMBERS_PAGE_SIZE,
      take: MEMBERS_PAGE_SIZE,
    }),
    prisma.user.count({ where }),
  ]);

  return { users, total, page, pageCount: Math.max(1, Math.ceil(total / MEMBERS_PAGE_SIZE)) };
}

export async function getUserDetail(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: {
      department: { select: { id: true, name: true } },
      position: { select: { id: true, title: true } },
      supervisor: { select: { id: true, fullName: true, bfdoId: true } },
      supervisees: {
        where: { status: { not: "ARCHIVED" } },
        select: { id: true, fullName: true, bfdoId: true },
        orderBy: { fullName: "asc" },
      },
      profile: true,
      projectMemberships: {
        select: {
          roleInProject: true,
          project: { select: { id: true, title: true, referenceCode: true, status: true } },
        },
        orderBy: { addedAt: "desc" },
      },
      memberHistory: {
        orderBy: { effectiveAt: "desc" },
        take: 50,
        include: { changedBy: { select: { fullName: true } } },
      },
    },
  });
}

export async function listDepartments() {
  return prisma.department.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
}

/** Active positions, labelled with their department for the member form. */
export async function listPositionOptions() {
  const positions = await prisma.position.findMany({
    where: { isActive: true },
    select: { id: true, title: true, department: { select: { name: true } } },
    orderBy: [{ title: "asc" }],
  });
  return positions.map((p) => ({
    id: p.id,
    label: p.department ? `${p.title} (${p.department.name})` : p.title,
  }));
}

/** People who can be picked as a supervisor (active members). */
export async function listSupervisorOptions() {
  const users = await prisma.user.findMany({
    where: { status: "ACTIVE" },
    select: { id: true, fullName: true, bfdoId: true },
    orderBy: { fullName: "asc" },
  });
  return users.map((u) => ({ id: u.id, label: `${u.fullName} (${u.bfdoId})` }));
}
