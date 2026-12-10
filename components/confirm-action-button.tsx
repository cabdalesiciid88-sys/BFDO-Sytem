"use client";

import { useState, useTransition } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

/**
 * A button that asks for confirmation before running a server action.
 * Use for anything destructive or hard to undo (suspend, archive, delete).
 * `action` must be a server action (e.g. `someAction.bind(null, id)`), not
 * a plain function, since it crosses the server/client boundary.
 */
export function ConfirmActionButton({
  action,
  label,
  title,
  description,
  confirmLabel,
  variant = "destructive",
}: {
  action: () => Promise<void>;
  label: string;
  title: string;
  description: string;
  confirmLabel?: string;
  variant?: "destructive" | "outline" | "default";
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant={variant} disabled={isPending} />}>
        {isPending ? "Working…" : label}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant={variant === "destructive" ? "destructive" : "default"}
            onClick={() => {
              setOpen(false);
              startTransition(() => action());
            }}
          >
            {confirmLabel ?? label}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
