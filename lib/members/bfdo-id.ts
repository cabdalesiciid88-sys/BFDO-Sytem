import type { Prisma } from "@prisma/client";

/**
 * BFDO organizational IDs: "BFDO-" + the member's permanent sequence number,
 * zero-padded to 3 digits (BFDO-001, BFDO-041, ... BFDO-999, BFDO-1000).
 *
 * The number is the source of truth (users.memberNumber); the string is
 * stored alongside it (users.bfdoId) so it can be searched and indexed.
 * Deliberately independent of category, department and position, so it
 * never changes when a member's role does.
 *
 * No "server-only" import: scripts/create-admin.ts and the test helpers run
 * this outside Next.js.
 */

export const MEMBER_SEQUENCE = "member";
const PREFIX = "BFDO-";
const MIN_DIGITS = 3;

export function formatBfdoId(memberNumber: number): string {
  if (!Number.isInteger(memberNumber) || memberNumber < 1) {
    throw new Error(`Invalid member number: ${memberNumber}`);
  }
  return PREFIX + String(memberNumber).padStart(MIN_DIGITS, "0");
}

/**
 * Allocates the next member number. MUST be called inside a transaction
 * that also creates the user row:
 *
 * - The upsert takes an exclusive row lock on the counter until the
 *   transaction commits, so concurrent registrations queue up behind each
 *   other instead of reading the same value.
 * - If the user insert fails, the whole transaction rolls back, including
 *   the increment. If it commits, the counter has moved past that number
 *   for good, so a number is never handed out twice, even after a member
 *   is archived.
 * - users.memberNumber and users.bfdoId are also UNIQUE in the database,
 *   as a last line of defence.
 */
export async function allocateMemberNumber(tx: Prisma.TransactionClient): Promise<number> {
  // The first-ever insert starts after any existing member numbers, so a
  // database restored without its id_sequences row can't reissue a number.
  await tx.$executeRaw`
    INSERT INTO id_sequences (name, lastValue)
    SELECT ${MEMBER_SEQUENCE}, COALESCE(MAX(memberNumber), 0) + 1 FROM users
    ON DUPLICATE KEY UPDATE lastValue = lastValue + 1`;

  const rows = await tx.$queryRaw<{ lastValue: number | bigint }[]>`
    SELECT lastValue FROM id_sequences WHERE name = ${MEMBER_SEQUENCE}`;
  const value = rows[0]?.lastValue;
  if (value === undefined) throw new Error("Member ID sequence row is missing.");
  return Number(value);
}
