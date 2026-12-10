"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/client";
import { requireUser } from "@/lib/auth/current-user";
import { hashPassword } from "@/lib/auth/password";
import { ForbiddenError } from "@/lib/permissions/errors";
import { CAN_MANAGE_USERS } from "@/lib/permissions/roles";
import { requireNotSelfDemotion } from "@/lib/permissions/user-access";
import { archiveUser, deactivateUser, reactivateUser } from "@/lib/users/lifecycle";
import { createMember } from "@/lib/members/create-member";
import {
  diffMemberChanges,
  wouldCreateSupervisionCycle,
  type TrackedMemberValues,
} from "@/lib/members/history";
import { MEMBER_CATEGORY_LABELS, ROLE_LABELS } from "@/lib/members/labels";
import { recordAuditLog } from "@/lib/audit/log";
import {
  createUserSchema,
  MEMBER_FORM_FIELDS,
  resetPasswordSchema,
  updateUserSchema,
  type UpdateUserInput,
} from "@/features/team/schema";

/** On error, the submitted values come back so the form can be refilled
 *  (React resets a form after its action runs). Never includes passwords. */
export type TeamFormState = { error: string; values?: Record<string, string> } | null;
export type ResetPasswordState = { error: string } | { success: true } | null;

function submittedValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const name of MEMBER_FORM_FIELDS) {
    const v = formData.get(name);
    if (typeof v === "string") values[name] = v;
  }
  return values;
}

function readMemberForm(formData: FormData): Record<string, FormDataEntryValue | null> {
  return Object.fromEntries(MEMBER_FORM_FIELDS.map((name) => [name, formData.get(name)]));
}

function profileData(input: UpdateUserInput) {
  return {
    skills: input.skills ?? null,
    qualifications: input.qualifications ?? null,
    areasOfInterest: input.areasOfInterest ?? null,
    responsibilities: input.responsibilities ?? null,
    emergencyContactName: input.emergencyContactName ?? null,
    emergencyContactPhone: input.emergencyContactPhone ?? null,
    emergencyContactRelationship: input.emergencyContactRelationship ?? null,
    adminNotes: input.adminNotes ?? null,
  };
}

/** Checks the referenced department/position/supervisor exist and are valid. */
async function validateReferences(input: UpdateUserInput, memberId: string | null): Promise<string | null> {
  if (input.departmentId) {
    const dept = await prisma.department.findUnique({ where: { id: input.departmentId } });
    if (!dept) return "That department no longer exists.";
  }
  if (input.positionId) {
    const position = await prisma.position.findUnique({ where: { id: input.positionId } });
    if (!position) return "That position no longer exists.";
  }
  if (input.supervisorId) {
    if (input.supervisorId === memberId) return "A member cannot supervise themself.";
    const supervisor = await prisma.user.findUnique({ where: { id: input.supervisorId } });
    if (!supervisor || supervisor.status !== "ACTIVE") return "Choose an active member as supervisor.";
    if (
      memberId &&
      (await wouldCreateSupervisionCycle(memberId, input.supervisorId, async (id) => {
        const u = await prisma.user.findUnique({ where: { id }, select: { supervisorId: true } });
        return u?.supervisorId ?? null;
      }))
    ) {
      return "That would create a supervision loop (this member already supervises them, directly or indirectly).";
    }
  }
  return null;
}

/** Display values for member_history, resolved by name at the time of change. */
async function trackedValues(values: {
  category: keyof typeof MEMBER_CATEGORY_LABELS | null;
  role: keyof typeof ROLE_LABELS;
  departmentId: string | null;
  positionId: string | null;
  supervisorId: string | null;
}): Promise<TrackedMemberValues> {
  const [dept, position, supervisor] = await Promise.all([
    values.departmentId
      ? prisma.department.findUnique({ where: { id: values.departmentId }, select: { name: true } })
      : null,
    values.positionId
      ? prisma.position.findUnique({ where: { id: values.positionId }, select: { title: true } })
      : null,
    values.supervisorId
      ? prisma.user.findUnique({ where: { id: values.supervisorId }, select: { fullName: true } })
      : null,
  ]);
  return {
    CATEGORY: values.category ? MEMBER_CATEGORY_LABELS[values.category] : null,
    ROLE: ROLE_LABELS[values.role],
    DEPARTMENT: dept?.name ?? null,
    POSITION: position?.title ?? null,
    SUPERVISOR: supervisor?.fullName ?? null,
  };
}

export async function createTeamMember(
  _prevState: TeamFormState,
  formData: FormData,
): Promise<TeamFormState> {
  const user = await requireUser();
  if (!CAN_MANAGE_USERS.has(user.role)) {
    return { error: "You do not have permission to manage members.", values: submittedValues(formData) };
  }

  const parsed = createUserSchema.safeParse({
    ...readMemberForm(formData),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form for errors.", values: submittedValues(formData) };
  }
  const input = parsed.data;

  // Identity check: one person, one account. Email is the unique key; a
  // matching phone number is flagged rather than silently allowed.
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    return { error: `This email already belongs to ${existing.fullName} (${existing.bfdoId}). Edit that member instead of creating a new account.`, values: submittedValues(formData) };
  }
  if (input.phone && formData.get("allowSharedPhone") !== "on") {
    const samePhone = await prisma.user.findFirst({ where: { phone: input.phone } });
    if (samePhone) {
      return {
        error: `This phone number already belongs to ${samePhone.fullName} (${samePhone.bfdoId}). If this really is a different person, tick "Different person, shared phone" and save again.`,
        values: submittedValues(formData),
      };
    }
  }

  const referenceError = await validateReferences(input, null);
  if (referenceError) return { error: referenceError, values: submittedValues(formData) };

  const passwordHash = await hashPassword(input.password);

  const created = await prisma.$transaction(async (tx) => {
    const member = await createMember(
      {
        fullName: input.fullName,
        email: input.email,
        role: input.role,
        category: input.category ?? null,
        departmentId: input.departmentId ?? null,
        positionId: input.positionId ?? null,
        supervisorId: input.supervisorId ?? null,
        phone: input.phone ?? null,
        location: input.location ?? null,
        joinedAt: input.joinedAt ?? null,
        passwordHash,
        status: "ACTIVE",
      },
      { actorId: user.id, tx },
    );
    await tx.memberProfile.create({ data: { userId: member.id, ...profileData(input) } });
    return member;
  });

  await recordAuditLog({
    actorId: user.id,
    action: "user.create",
    targetType: "User",
    targetId: created.id,
    afterValue: { bfdoId: created.bfdoId, email: created.email, role: created.role, category: created.category },
  });

  revalidatePath("/team");
  redirect(`/team/${created.id}`);
}

export async function updateTeamMember(
  userId: string,
  _prevState: TeamFormState,
  formData: FormData,
): Promise<TeamFormState> {
  const user = await requireUser();
  if (!CAN_MANAGE_USERS.has(user.role)) {
    return { error: "You do not have permission to manage members.", values: submittedValues(formData) };
  }

  const parsed = updateUserSchema.safeParse(readMemberForm(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form for errors.", values: submittedValues(formData) };
  }
  const input = parsed.data;

  try {
    requireNotSelfDemotion(user.id, userId, input.role);
  } catch (err) {
    if (err instanceof ForbiddenError) return { error: err.message, values: submittedValues(formData) };
    throw err;
  }

  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (!existing) return { error: "Member not found.", values: submittedValues(formData) };

  if (input.email !== existing.email) {
    const clash = await prisma.user.findUnique({ where: { email: input.email } });
    if (clash) return { error: `This email already belongs to ${clash.fullName} (${clash.bfdoId}).`, values: submittedValues(formData) };
  }

  const referenceError = await validateReferences(input, userId);
  if (referenceError) return { error: referenceError, values: submittedValues(formData) };

  const next = {
    category: input.category ?? null,
    role: input.role,
    departmentId: input.departmentId ?? null,
    positionId: input.positionId ?? null,
    supervisorId: input.supervisorId ?? null,
  };
  const [beforeValues, afterValues] = await Promise.all([
    trackedValues(existing),
    trackedValues(next),
  ]);
  const changes = diffMemberChanges(beforeValues, afterValues);

  const userData: Prisma.UserUncheckedUpdateInput = {
    ...next,
    fullName: input.fullName,
    email: input.email,
    phone: input.phone ?? null,
    location: input.location ?? null,
    joinedAt: input.joinedAt ?? null,
  };

  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: userId }, data: userData });
    await tx.memberProfile.upsert({
      where: { userId },
      create: { userId, ...profileData(input) },
      update: profileData(input),
    });
    if (changes.length > 0) {
      await tx.memberHistory.createMany({
        data: changes.map((c) => ({ ...c, userId, changedById: user.id })),
      });
    }
  });

  await recordAuditLog({
    actorId: user.id,
    action: "user.update",
    targetType: "User",
    targetId: userId,
    beforeValue: { fullName: existing.fullName, email: existing.email, ...beforeValues },
    afterValue: { fullName: input.fullName, email: input.email, ...afterValues },
  });

  revalidatePath(`/team/${userId}`);
  revalidatePath("/team");
  redirect(`/team/${userId}`);
}

async function requireMemberManager(targetUserId: string, verb: string) {
  const user = await requireUser();
  if (!CAN_MANAGE_USERS.has(user.role)) {
    throw new ForbiddenError("You do not have permission to manage members.");
  }
  if (targetUserId === user.id) {
    throw new Error(`You cannot ${verb} your own account.`);
  }
  return user;
}

/** Suspend (stored as DEACTIVATED): blocks sign-in until reactivated. */
export async function deactivateTeamMember(userId: string): Promise<void> {
  const user = await requireMemberManager(userId, "suspend");
  await deactivateUser(userId, user.id);
  await recordAuditLog({ actorId: user.id, action: "user.deactivate", targetType: "User", targetId: userId });
  revalidatePath("/team");
  revalidatePath(`/team/${userId}`);
}

/** Archive a former member. Their record, ID and history are kept. */
export async function archiveTeamMember(userId: string): Promise<void> {
  const user = await requireMemberManager(userId, "archive");
  await archiveUser(userId, user.id);
  await recordAuditLog({ actorId: user.id, action: "user.archive", targetType: "User", targetId: userId });
  revalidatePath("/team");
  revalidatePath(`/team/${userId}`);
}

export async function reactivateTeamMember(userId: string): Promise<void> {
  const user = await requireMemberManager(userId, "reactivate");
  await reactivateUser(userId, user.id);
  await recordAuditLog({ actorId: user.id, action: "user.reactivate", targetType: "User", targetId: userId });
  revalidatePath("/team");
  revalidatePath(`/team/${userId}`);
}

export async function resetTeamMemberPassword(
  userId: string,
  _prevState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const user = await requireUser();
  if (!CAN_MANAGE_USERS.has(user.role)) {
    return { error: "You do not have permission to manage members." };
  }

  const parsed = resetPasswordSchema.safeParse({ password: formData.get("password") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form for errors." };
  }

  const passwordHash = await hashPassword(parsed.data.password);

  // Revoking sessions on password reset so a stolen session can't outlive
  // the credential change.
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: userId }, data: { passwordHash } });
    await tx.session.deleteMany({ where: { userId } });
  });

  await recordAuditLog({
    actorId: user.id,
    action: "user.password_reset",
    targetType: "User",
    targetId: userId,
  });

  revalidatePath(`/team/${userId}`);
  return { success: true };
}
