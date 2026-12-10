import type { Prisma } from "@prisma/client";
import { prisma } from "../db/client";
import { allocateMemberNumber, formatBfdoId } from "./bfdo-id";

export type NewMemberData = Omit<Prisma.UserUncheckedCreateInput, "memberNumber" | "bfdoId">;

/**
 * The only way to create a user row. Allocates the permanent BFDO ID and
 * writes the member's first history entry in the same transaction, so a
 * member can never exist without an ID or with a duplicate one.
 *
 * Pass `tx` to join a caller's transaction; otherwise one is opened here.
 */
export async function createMember(
  data: NewMemberData,
  options: { actorId?: string | null; tx?: Prisma.TransactionClient } = {},
) {
  const run = async (tx: Prisma.TransactionClient) => {
    const memberNumber = await allocateMemberNumber(tx);
    const user = await tx.user.create({
      data: { ...data, memberNumber, bfdoId: formatBfdoId(memberNumber) },
    });
    await tx.memberHistory.create({
      data: {
        userId: user.id,
        changeType: "JOINED",
        toValue: user.bfdoId,
        changedById: options.actorId ?? null,
      },
    });
    return user;
  };

  return options.tx ? run(options.tx) : prisma.$transaction(run);
}
