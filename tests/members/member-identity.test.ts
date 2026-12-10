import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db/client";
import { createMember } from "@/lib/members/create-member";
import { archiveUser, deactivateUser, reactivateUser } from "@/lib/users/lifecycle";
import { resetTestDatabase } from "../helpers/reset-db";

beforeEach(resetTestDatabase);
afterAll(() => prisma.$disconnect());

let n = 0;
function newMember() {
  n += 1;
  return {
    email: `member-${Date.now()}-${n}@example.test`,
    fullName: `Member ${n}`,
    passwordHash: "x",
    status: "ACTIVE" as const,
  };
}

describe("BFDO IDs", () => {
  it("gives every member a sequential, formatted ID and a JOINED history entry", async () => {
    const first = await createMember(newMember());
    const second = await createMember(newMember());
    expect(first.bfdoId).toBe("BFDO-001");
    expect(second.bfdoId).toBe("BFDO-002");

    const history = await prisma.memberHistory.findMany({ where: { userId: first.id } });
    expect(history).toHaveLength(1);
    expect(history[0]?.changeType).toBe("JOINED");
  });

  it("never hands out the same ID during simultaneous registrations", async () => {
    const members = await Promise.all(Array.from({ length: 15 }, () => createMember(newMember())));
    const ids = new Set(members.map((m) => m.bfdoId));
    expect(ids.size).toBe(15);
    expect([...members.map((m) => m.memberNumber)].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 15 }, (_, i) => i + 1),
    );
  });

  it("never reuses an ID, even after a failed registration", async () => {
    const first = await createMember(newMember());
    // Duplicate email fails the insert; the transaction (and its counter
    // increment) rolls back, so no gap and no reuse either way.
    await expect(createMember({ ...newMember(), email: first.email })).rejects.toThrow();
    const next = await createMember(newMember());
    expect(next.memberNumber).toBeGreaterThan(first.memberNumber);
  });

  it("keeps the same ID through suspension, archiving and reactivation", async () => {
    const member = await createMember(newMember());
    await deactivateUser(member.id);
    await archiveUser(member.id);
    await reactivateUser(member.id);
    const reloaded = await prisma.user.findUniqueOrThrow({ where: { id: member.id } });
    expect(reloaded.bfdoId).toBe(member.bfdoId);
    expect(reloaded.status).toBe("ACTIVE");
    expect(reloaded.archivedAt).toBeNull();

    const statusChanges = await prisma.memberHistory.findMany({
      where: { userId: member.id, changeType: "STATUS" },
      orderBy: { effectiveAt: "asc" },
    });
    expect(statusChanges.map((h) => h.toValue)).toEqual(["Suspended", "Archived", "Active"]);
  });

  it("archiving revokes every session", async () => {
    const member = await createMember(newMember());
    await prisma.session.create({
      data: { userId: member.id, tokenHash: `hash-${member.id}`, expiresAt: new Date(Date.now() + 60_000) },
    });
    await archiveUser(member.id);
    expect(await prisma.session.count({ where: { userId: member.id } })).toBe(0);
  });
});
