"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateInquiry, type InquiryUpdateState } from "@/features/inquiries/actions";
import { INQUIRY_STATUS_LABELS, INQUIRY_STATUS_VALUES } from "@/features/inquiries/labels";

const selectClassName =
  "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

export function InquiryUpdateForm({
  inquiry,
  members,
}: {
  inquiry: { id: string; status: string; assignedToId: string | null; internalNotes: string | null };
  members: { id: string; label: string }[];
}) {
  const [state, action, isPending] = useActionState<InquiryUpdateState, FormData>(
    updateInquiry.bind(null, inquiry.id),
    null,
  );
  useEffect(() => {
    if (state && "success" in state) toast.success("Inquiry updated");
  }, [state]);

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <select id="status" name="status" defaultValue={inquiry.status} className={selectClassName} disabled={isPending}>
            {INQUIRY_STATUS_VALUES.map((s) => (
              <option key={s} value={s}>
                {INQUIRY_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="assignedToId">Assigned to</Label>
          <select id="assignedToId" name="assignedToId" defaultValue={inquiry.assignedToId ?? ""} className={selectClassName} disabled={isPending}>
            <option value="">Nobody yet</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="internalNotes">Internal notes</Label>
        <Textarea id="internalNotes" name="internalNotes" defaultValue={inquiry.internalNotes ?? ""} disabled={isPending} />
        <p className="text-xs text-muted-foreground">Only staff see these notes.</p>
      </div>
      {state && "error" in state ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}
