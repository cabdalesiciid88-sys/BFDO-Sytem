import { z } from "zod";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/password";
import { MEMBER_CATEGORY_VALUES } from "@/lib/members/labels";

// A conditionally-rendered field (e.g. no departments exist yet) is simply
// absent from the DOM at submit time, so FormData.get() returns null, not
// "" — both must collapse to undefined for an .optional() field.
const emptyToUndefined = (v: unknown) =>
  v == null || (typeof v === "string" && v.trim() === "") ? undefined : v;

export const ROLE_VALUES = [
  "SYSTEM_ADMIN",
  "LEADERSHIP",
  "PROJECT_MANAGER",
  "COORDINATOR",
  "TEAM_MEMBER",
] as const;

const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
  .max(100);

const optionalText = (max: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

const optionalId = z.preprocess(emptyToUndefined, z.string().trim().optional());

/** Fields an administrator manages on every member, in both create and edit. */
const memberFields = {
  fullName: z.string().trim().min(1, "Full name is required").max(200),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  role: z.enum(ROLE_VALUES),
  category: z.preprocess(emptyToUndefined, z.enum(MEMBER_CATEGORY_VALUES).optional()),
  departmentId: optionalId,
  positionId: optionalId,
  supervisorId: optionalId,
  phone: optionalText(50),
  location: optionalText(200),
  joinedAt: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  skills: optionalText(5000),
  qualifications: optionalText(5000),
  areasOfInterest: optionalText(5000),
  responsibilities: optionalText(5000),
  emergencyContactName: optionalText(200),
  emergencyContactPhone: optionalText(50),
  emergencyContactRelationship: optionalText(100),
  adminNotes: optionalText(5000),
};

export const createUserSchema = z.object({ ...memberFields, password: passwordSchema });
export const updateUserSchema = z.object(memberFields);

/** The names every member form submits, so actions read FormData in one place. */
export const MEMBER_FORM_FIELDS = Object.keys(memberFields) as (keyof typeof memberFields)[];

export const resetPasswordSchema = z.object({
  password: passwordSchema,
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
