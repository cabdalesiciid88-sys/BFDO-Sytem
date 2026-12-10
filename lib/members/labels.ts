import type { MemberCategory, MemberChangeType, Role, UserStatus } from "@prisma/client";

/** Display labels shared by every member-related screen. Pure, no DB. */

export const MEMBER_CATEGORY_VALUES = [
  "FULL_TIME_STAFF",
  "PART_TIME_STAFF",
  "VOLUNTEER",
  "INTERN",
  "CONSULTANT",
  "TEMPORARY_PROJECT_WORKER",
] as const satisfies readonly MemberCategory[];

export const MEMBER_CATEGORY_LABELS: Record<MemberCategory, string> = {
  FULL_TIME_STAFF: "Full-time Staff",
  PART_TIME_STAFF: "Part-time Staff",
  VOLUNTEER: "Volunteer",
  INTERN: "Intern",
  CONSULTANT: "Consultant",
  TEMPORARY_PROJECT_WORKER: "Temporary Project Worker",
};

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  INVITED: "Invited",
  ACTIVE: "Active",
  DEACTIVATED: "Suspended",
  ARCHIVED: "Archived",
};

export const ROLE_LABELS: Record<Role, string> = {
  SYSTEM_ADMIN: "System Administrator",
  LEADERSHIP: "Organization Leadership",
  PROJECT_MANAGER: "Project Manager",
  COORDINATOR: "Coordinator",
  TEAM_MEMBER: "Team Member",
};

export const MEMBER_CHANGE_LABELS: Record<MemberChangeType, string> = {
  JOINED: "Registered",
  CATEGORY: "Category",
  POSITION: "Position",
  DEPARTMENT: "Department",
  SUPERVISOR: "Supervisor",
  ROLE: "System role",
  STATUS: "Account status",
};

export function statusBadgeVariant(status: UserStatus): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "ACTIVE":
      return "default";
    case "DEACTIVATED":
      return "destructive";
    case "ARCHIVED":
      return "outline";
    default:
      return "secondary";
  }
}
