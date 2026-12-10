import type { MemberChangeType } from "@prisma/client";

/** Display values of the fields member_history tracks, before or after an edit. */
export type TrackedMemberValues = Record<
  Exclude<MemberChangeType, "JOINED" | "STATUS">,
  string | null
>;

export type MemberHistoryEntry = {
  changeType: MemberChangeType;
  fromValue: string | null;
  toValue: string | null;
};

/**
 * Pure diff of the tracked fields, producing one history entry per field
 * that actually changed. Kept free of DB access so it can be unit tested.
 */
export function diffMemberChanges(
  before: TrackedMemberValues,
  after: TrackedMemberValues,
): MemberHistoryEntry[] {
  const entries: MemberHistoryEntry[] = [];
  for (const key of Object.keys(before) as (keyof TrackedMemberValues)[]) {
    if ((before[key] ?? null) !== (after[key] ?? null)) {
      entries.push({ changeType: key, fromValue: before[key], toValue: after[key] });
    }
  }
  return entries;
}

/**
 * True if making `proposedSupervisorId` the supervisor of `memberId` would
 * create a loop (the member would end up supervising themself, directly or
 * through a chain). `supervisorOf` returns a person's current supervisor id.
 */
export async function wouldCreateSupervisionCycle(
  memberId: string,
  proposedSupervisorId: string,
  supervisorOf: (id: string) => Promise<string | null>,
): Promise<boolean> {
  let current: string | null = proposedSupervisorId;
  // Bounded walk: an organization of this size will never have a chain
  // anywhere near this deep, and the bound guards against existing bad data.
  for (let depth = 0; current && depth < 200; depth++) {
    if (current === memberId) return true;
    current = await supervisorOf(current);
  }
  return false;
}
