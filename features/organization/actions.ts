"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/client";
import { requireUser } from "@/lib/auth/current-user";
import { CAN_MANAGE_USERS } from "@/lib/permissions/roles";
import { ForbiddenError } from "@/lib/permissions/errors";
import { recordAuditLog } from "@/lib/audit/log";
import { departmentSchema, positionSchema } from "@/features/organization/schema";

export type OrgFormState = { error: string } | { success: true } | null;

async function requireStructureManager() {
  const user = await requireUser();
  if (!CAN_MANAGE_USERS.has(user.role)) {
    throw new ForbiddenError("You do not have permission to manage the organization structure.");
  }
  return user;
}

function isUniqueViolation(err: unknown) {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";
}

function done() {
  revalidatePath("/organization");
  revalidatePath("/team");
}

/** Create (no id) or rename/update (with id) a department. */
export async function saveDepartment(
  departmentId: string | null,
  _prev: OrgFormState,
  formData: FormData,
): Promise<OrgFormState> {
  const user = await requireStructureManager();
  const parsed = departmentSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };

  const data = { name: parsed.data.name, description: parsed.data.description ?? null };
  try {
    if (departmentId) {
      const before = await prisma.department.findUnique({ where: { id: departmentId } });
      if (!before) return { error: "Department not found." };
      await prisma.department.update({ where: { id: departmentId }, data });
      await recordAuditLog({
        actorId: user.id,
        action: "department.update",
        targetType: "Department",
        targetId: departmentId,
        beforeValue: { name: before.name },
        afterValue: { name: data.name },
      });
    } else {
      const created = await prisma.department.create({ data });
      await recordAuditLog({
        actorId: user.id,
        action: "department.create",
        targetType: "Department",
        targetId: created.id,
        afterValue: { name: created.name },
      });
    }
  } catch (err) {
    if (isUniqueViolation(err)) return { error: "A department with this name already exists." };
    throw err;
  }
  done();
  return { success: true };
}

/** Deletes a department only when nobody and no position belongs to it. */
export async function deleteDepartment(departmentId: string): Promise<void> {
  const user = await requireStructureManager();
  const dept = await prisma.department.findUnique({
    where: { id: departmentId },
    include: { _count: { select: { users: true, positions: true } } },
  });
  if (!dept) return;
  if (dept._count.users > 0 || dept._count.positions > 0) {
    throw new Error("Move this department's members and positions elsewhere before deleting it.");
  }
  await prisma.department.delete({ where: { id: departmentId } });
  await recordAuditLog({
    actorId: user.id,
    action: "department.delete",
    targetType: "Department",
    targetId: departmentId,
    beforeValue: { name: dept.name },
  });
  done();
}

export async function savePosition(
  positionId: string | null,
  _prev: OrgFormState,
  formData: FormData,
): Promise<OrgFormState> {
  const user = await requireStructureManager();
  const parsed = positionSchema.safeParse({
    title: formData.get("title"),
    departmentId: formData.get("departmentId"),
    description: formData.get("description"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };

  if (parsed.data.departmentId) {
    const dept = await prisma.department.findUnique({ where: { id: parsed.data.departmentId } });
    if (!dept) return { error: "That department no longer exists." };
  }

  const data = {
    title: parsed.data.title,
    departmentId: parsed.data.departmentId ?? null,
    description: parsed.data.description ?? null,
  };
  // MySQL treats NULLs as distinct in unique indexes, so the
  // (departmentId, title) constraint doesn't stop two department-less
  // positions with the same title. Check that case by hand.
  const clash = await prisma.position.findFirst({
    where: { title: data.title, departmentId: data.departmentId, NOT: positionId ? { id: positionId } : undefined },
  });
  if (clash) return { error: "A position with this title already exists in that department." };

  try {
    if (positionId) {
      await prisma.position.update({ where: { id: positionId }, data });
    } else {
      positionId = (await prisma.position.create({ data })).id;
    }
  } catch (err) {
    if (isUniqueViolation(err)) return { error: "A position with this title already exists in that department." };
    throw err;
  }
  await recordAuditLog({
    actorId: user.id,
    action: "position.save",
    targetType: "Position",
    targetId: positionId,
    afterValue: data,
  });
  done();
  return { success: true };
}

/** Retire a position: hidden from the member form, kept on existing members. */
export async function setPositionActive(positionId: string, isActive: boolean): Promise<void> {
  const user = await requireStructureManager();
  await prisma.position.update({ where: { id: positionId }, data: { isActive } });
  await recordAuditLog({
    actorId: user.id,
    action: isActive ? "position.restore" : "position.retire",
    targetType: "Position",
    targetId: positionId,
  });
  done();
}
