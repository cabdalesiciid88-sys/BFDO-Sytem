"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveDepartment, savePosition, type OrgFormState } from "@/features/organization/actions";

const selectClassName =
  "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

function useSuccessReset(state: OrgFormState, message: string) {
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state && "success" in state) {
      toast.success(message);
      formRef.current?.reset();
    }
  }, [state, message]);
  return formRef;
}

export function DepartmentForm({
  department,
}: {
  department?: { id: string; name: string; description: string | null };
}) {
  const [state, action, isPending] = useActionState<OrgFormState, FormData>(
    saveDepartment.bind(null, department?.id ?? null),
    null,
  );
  const formRef = useSuccessReset(state, department ? "Department updated" : "Department added");

  return (
    <form ref={formRef} action={action} className="grid gap-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end" noValidate>
      <div className="space-y-1">
        <Label htmlFor={`dept-name-${department?.id ?? "new"}`}>Name</Label>
        <Input id={`dept-name-${department?.id ?? "new"}`} name="name" defaultValue={department?.name ?? ""} required disabled={isPending} />
      </div>
      <div className="space-y-1">
        <Label htmlFor={`dept-desc-${department?.id ?? "new"}`}>Description</Label>
        <Input id={`dept-desc-${department?.id ?? "new"}`} name="description" defaultValue={department?.description ?? ""} disabled={isPending} />
      </div>
      <Button type="submit" disabled={isPending}>
        {department ? "Save" : "Add department"}
      </Button>
      {state && "error" in state ? (
        <p role="alert" className="text-sm text-destructive sm:col-span-3">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}

export function PositionForm({
  departments,
  position,
}: {
  departments: { id: string; name: string }[];
  position?: { id: string; title: string; departmentId: string | null; description: string | null };
}) {
  const [state, action, isPending] = useActionState<OrgFormState, FormData>(
    savePosition.bind(null, position?.id ?? null),
    null,
  );
  const formRef = useSuccessReset(state, position ? "Position updated" : "Position added");
  const key = position?.id ?? "new";

  return (
    <form ref={formRef} action={action} className="grid gap-3 sm:grid-cols-[1fr_1fr_1.5fr_auto] sm:items-end" noValidate>
      <div className="space-y-1">
        <Label htmlFor={`pos-title-${key}`}>Title</Label>
        <Input id={`pos-title-${key}`} name="title" defaultValue={position?.title ?? ""} required disabled={isPending} />
      </div>
      <div className="space-y-1">
        <Label htmlFor={`pos-dept-${key}`}>Department</Label>
        <select id={`pos-dept-${key}`} name="departmentId" defaultValue={position?.departmentId ?? ""} className={selectClassName} disabled={isPending}>
          <option value="">Organization-wide</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1">
        <Label htmlFor={`pos-desc-${key}`}>Description</Label>
        <Input id={`pos-desc-${key}`} name="description" defaultValue={position?.description ?? ""} disabled={isPending} />
      </div>
      <Button type="submit" disabled={isPending}>
        {position ? "Save" : "Add position"}
      </Button>
      {state && "error" in state ? (
        <p role="alert" className="text-sm text-destructive sm:col-span-4">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
