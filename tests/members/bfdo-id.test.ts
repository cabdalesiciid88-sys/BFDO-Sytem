import { describe, expect, it } from "vitest";
import { formatBfdoId } from "@/lib/members/bfdo-id";
import { diffMemberChanges, wouldCreateSupervisionCycle } from "@/lib/members/history";

describe("formatBfdoId", () => {
  it("pads to three digits", () => {
    expect(formatBfdoId(1)).toBe("BFDO-001");
    expect(formatBfdoId(41)).toBe("BFDO-041");
    expect(formatBfdoId(999)).toBe("BFDO-999");
  });

  it("keeps growing past 999 instead of truncating", () => {
    expect(formatBfdoId(1000)).toBe("BFDO-1000");
    expect(formatBfdoId(12345)).toBe("BFDO-12345");
  });

  it("rejects numbers that can't be member numbers", () => {
    expect(() => formatBfdoId(0)).toThrow();
    expect(() => formatBfdoId(-3)).toThrow();
    expect(() => formatBfdoId(1.5)).toThrow();
  });
});

describe("diffMemberChanges", () => {
  const base = { CATEGORY: "Volunteer", POSITION: null, DEPARTMENT: "Education", SUPERVISOR: null, ROLE: "Team Member" };

  it("records nothing when nothing changed", () => {
    expect(diffMemberChanges(base, { ...base })).toEqual([]);
  });

  it("records one entry per changed field, e.g. volunteer becoming staff", () => {
    const after = { ...base, CATEGORY: "Full-time Staff", POSITION: "Project Assistant" };
    expect(diffMemberChanges(base, after)).toEqual([
      { changeType: "CATEGORY", fromValue: "Volunteer", toValue: "Full-time Staff" },
      { changeType: "POSITION", fromValue: null, toValue: "Project Assistant" },
    ]);
  });
});

describe("wouldCreateSupervisionCycle", () => {
  // a is supervised by b, b by c, c by nobody
  const chain: Record<string, string | null> = { a: "b", b: "c", c: null };
  const supervisorOf = async (id: string) => chain[id] ?? null;

  it("allows a normal reporting line", async () => {
    expect(await wouldCreateSupervisionCycle("d", "a", supervisorOf)).toBe(false);
  });

  it("blocks a member supervising their own supervisor's supervisor", async () => {
    // making a the supervisor of c would make c -> a -> b -> c
    expect(await wouldCreateSupervisionCycle("c", "a", supervisorOf)).toBe(true);
  });

  it("blocks self-supervision", async () => {
    expect(await wouldCreateSupervisionCycle("a", "a", supervisorOf)).toBe(true);
  });
});
