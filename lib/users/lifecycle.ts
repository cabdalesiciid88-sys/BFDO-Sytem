import "server-only";
import type { UserStatus } from "@prisma/client";
import { prisma } from "@/lib/db/client";
import { USER_STATUS_LABELS } from "@/lib/members/labels";

/**
 * Suspension and archiving must flip status AND delete every session for
 * the user in the SAME transaction (docs/permissions.md hard rule 3), so
 * access ends on the user's very next request rather than whenever a stale
 * session happens to expire. Never split these into two separate calls.
 *
 * Every status change also writes a member_history row in that same
 * transaction, so the member's history can't miss a change.
 */
async function changeStatus(
  userId: string,
  to: UserStatus,
  actorId: string | null,
  revokeSessions: boolean,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const before = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: { status: true },
    });
    await tx.user.update({
      where: { id: userId },
      data: { status: to, archivedAt: to === "ARCHIVED" ? new Date() : null },
    });
    if (revokeSessions) await tx.session.deleteMany({ where: { userId } });
    if (before.status !== to) {
      await tx.memberHistory.create({
        data: {
          userId,
          changeType: "STATUS",
          fromValue: USER_STATUS_LABELS[before.status],
          toValue: USER_STATUS_LABELS[to],
          changedById: actorId,
        },
      });
    }
  });
}

/** Suspend: blocks sign-in immediately. Stored as DEACTIVATED. */
export async function deactivateUser(userId: string, actorId: string | null = null): Promise<void> {
  await changeStatus(userId, "DEACTIVATED", actorId, true);
}

/** Archive a former member: blocks sign-in, keeps the record and history. */
export async function archiveUser(userId: string, actorId: string | null = null): Promise<void> {
  await changeStatus(userId, "ARCHIVED", actorId, true);
}

export async function reactivateUser(userId: string, actorId: string | null = null): Promise<void> {
  await changeStatus(userId, "ACTIVE", actorId, false);
}
