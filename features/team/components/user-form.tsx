"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createTeamMember, updateTeamMember, type TeamFormState } from "@/features/team/actions";
import { ROLE_VALUES } from "@/features/team/schema";
import { MEMBER_CATEGORY_LABELS, MEMBER_CATEGORY_VALUES, ROLE_LABELS } from "@/lib/members/labels";

type Option = { id: string; label: string };

type EditableMember = {
  id: string;
  fullName: string;
  email: string;
  role: string;
  category: string | null;
  departmentId: string | null;
  positionId: string | null;
  supervisorId: string | null;
  phone: string | null;
  location: string | null;
  joinedAt: Date | null;
  profile: {
    skills: string | null;
    qualifications: string | null;
    areasOfInterest: string | null;
    responsibilities: string | null;
    emergencyContactName: string | null;
    emergencyContactPhone: string | null;
    emergencyContactRelationship: string | null;
    adminNotes: string | null;
  } | null;
};

type UserFormProps = {
  departments: { id: string; name: string }[];
  positions: Option[];
  supervisors: Option[];
} & ({ mode: "create" } | { mode: "edit"; targetUser: EditableMember });

const selectClassName =
  "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 dark:bg-input/30";

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4">
      <div>
        <legend className="text-sm font-semibold">{title}</legend>
        {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Field({ id, label, wide, children }: { id: string; label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={wide ? "space-y-2 sm:col-span-2" : "space-y-2"}>
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

export function UserForm(props: UserFormProps) {
  const action =
    props.mode === "create" ? createTeamMember : updateTeamMember.bind(null, props.targetUser.id);
  const [state, formAction, isPending] = useActionState<TeamFormState, FormData>(action, null);

  const m = props.mode === "edit" ? props.targetUser : null;
  const p = m?.profile ?? null;
  // After a failed save, refill from what was submitted (React resets forms
  // after an action runs), otherwise from the saved member.
  const sent = state?.values;
  const val = (name: string, saved: string | null | undefined) => sent?.[name] ?? saved ?? "";
  const supervisorOptions = props.supervisors.filter((s) => s.id !== m?.id);

  return (
    <form action={formAction} className="space-y-8" noValidate>
      <Section title="Identity and contact">
        <Field id="fullName" label="Full name" wide>
          <Input id="fullName" name="fullName" required defaultValue={val("fullName", m?.fullName)} disabled={isPending} />
        </Field>
        <Field id="email" label="Email">
          <Input id="email" name="email" type="email" required defaultValue={val("email", m?.email)} disabled={isPending} />
        </Field>
        <Field id="phone" label="Phone">
          <Input id="phone" name="phone" type="tel" defaultValue={val("phone", m?.phone)} disabled={isPending} />
        </Field>
        <Field id="location" label="Location">
          <Input id="location" name="location" defaultValue={val("location", m?.location)} disabled={isPending} />
        </Field>
        <Field id="joinedAt" label="Joining date">
          <Input
            id="joinedAt"
            name="joinedAt"
            type="date"
            defaultValue={val("joinedAt", m?.joinedAt ? m.joinedAt.toISOString().slice(0, 10) : null)}
            disabled={isPending}
          />
        </Field>
        {props.mode === "create" ? (
          <label className="flex items-center gap-2 text-sm text-muted-foreground sm:col-span-2">
            <input type="checkbox" name="allowSharedPhone" disabled={isPending} />
            Different person, shared phone (only tick this if the form warns you)
          </label>
        ) : null}
      </Section>

      <Section title="Place in the organization" description="Changes here are recorded in the member's history.">
        <Field id="category" label="Member category">
          <select id="category" name="category" defaultValue={val("category", m?.category)} className={selectClassName} disabled={isPending}>
            <option value="">Not set</option>
            {MEMBER_CATEGORY_VALUES.map((value) => (
              <option key={value} value={value}>
                {MEMBER_CATEGORY_LABELS[value]}
              </option>
            ))}
          </select>
        </Field>
        <Field id="role" label="System role (what they can access)">
          <select id="role" name="role" defaultValue={val("role", m?.role ?? "TEAM_MEMBER")} className={selectClassName} disabled={isPending}>
            {ROLE_VALUES.map((value) => (
              <option key={value} value={value}>
                {ROLE_LABELS[value]}
              </option>
            ))}
          </select>
        </Field>
        <Field id="departmentId" label="Department">
          <select id="departmentId" name="departmentId" defaultValue={val("departmentId", m?.departmentId)} className={selectClassName} disabled={isPending}>
            <option value="">None</option>
            {props.departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </Field>
        <Field id="positionId" label="Position">
          <select id="positionId" name="positionId" defaultValue={val("positionId", m?.positionId)} className={selectClassName} disabled={isPending}>
            <option value="">None</option>
            {props.positions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id="supervisorId" label="Supervisor" wide>
          <select id="supervisorId" name="supervisorId" defaultValue={val("supervisorId", m?.supervisorId)} className={selectClassName} disabled={isPending}>
            <option value="">None</option>
            {supervisorOptions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
      </Section>

      <Section title="Skills and responsibilities">
        <Field id="skills" label="Skills" wide>
          <Textarea id="skills" name="skills" defaultValue={val("skills", p?.skills)} disabled={isPending} />
        </Field>
        <Field id="qualifications" label="Qualifications" wide>
          <Textarea id="qualifications" name="qualifications" defaultValue={val("qualifications", p?.qualifications)} disabled={isPending} />
        </Field>
        <Field id="areasOfInterest" label="Areas of interest" wide>
          <Textarea id="areasOfInterest" name="areasOfInterest" defaultValue={val("areasOfInterest", p?.areasOfInterest)} disabled={isPending} />
        </Field>
        <Field id="responsibilities" label="Assigned responsibilities" wide>
          <Textarea id="responsibilities" name="responsibilities" defaultValue={val("responsibilities", p?.responsibilities)} disabled={isPending} />
        </Field>
      </Section>

      <Section title="Emergency contact" description="Private: visible only to member managers and the member.">
        <Field id="emergencyContactName" label="Name">
          <Input id="emergencyContactName" name="emergencyContactName" defaultValue={val("emergencyContactName", p?.emergencyContactName)} disabled={isPending} />
        </Field>
        <Field id="emergencyContactPhone" label="Phone">
          <Input id="emergencyContactPhone" name="emergencyContactPhone" type="tel" defaultValue={val("emergencyContactPhone", p?.emergencyContactPhone)} disabled={isPending} />
        </Field>
        <Field id="emergencyContactRelationship" label="Relationship">
          <Input id="emergencyContactRelationship" name="emergencyContactRelationship" defaultValue={val("emergencyContactRelationship", p?.emergencyContactRelationship)} disabled={isPending} />
        </Field>
      </Section>

      <Section title="Administrator notes" description="Never shown to the member.">
        <Field id="adminNotes" label="Notes" wide>
          <Textarea id="adminNotes" name="adminNotes" defaultValue={val("adminNotes", p?.adminNotes)} disabled={isPending} />
        </Field>
      </Section>

      {props.mode === "create" ? (
        <Section title="Sign-in">
          <Field id="password" label="Initial password" wide>
            <Input id="password" name="password" type="text" required disabled={isPending} />
            <p className="text-xs text-muted-foreground">
              Share this with the new member directly. Email invitations come later, once email is set up.
            </p>
          </Field>
        </Section>
      ) : null}

      {state?.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : props.mode === "create" ? "Register member" : "Save changes"}
      </Button>
    </form>
  );
}
