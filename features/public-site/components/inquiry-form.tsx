"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitInquiry, type InquiryFormState } from "@/features/public-site/actions";
import { INQUIRY_TYPE_LABELS, INQUIRY_TYPE_VALUES } from "@/features/public-site/schema";

type InquiryType = (typeof INQUIRY_TYPE_VALUES)[number];

const inputClass =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base text-ink placeholder:text-ink/40 outline-none transition focus:border-brand-deep focus:ring-4 focus:ring-brand-deep/15 disabled:opacity-60";
const labelClass = "mb-1.5 block text-sm font-medium text-ink";

export function InquiryForm({
  defaultType = "GENERAL",
  allowedTypes = [...INQUIRY_TYPE_VALUES],
  programOptions = [],
  defaultProgram = "",
  submitLabel = "Send message",
}: {
  defaultType?: InquiryType;
  allowedTypes?: InquiryType[];
  programOptions?: string[];
  defaultProgram?: string;
  submitLabel?: string;
}) {
  const [state, action, isPending] = useActionState<InquiryFormState, FormData>(submitInquiry, null);

  if (state?.status === "success") {
    return (
      <div role="status" className="rounded-3xl border border-brand/40 bg-white p-8 text-center">
        <CheckCircle2 className="mx-auto mb-3 size-10 text-brand-deep" />
        <h3 className="text-xl font-semibold text-ink">Thank you, your message has been sent.</h3>
        <p className="mt-2 text-ink/70">A member of the BFDO team will review it and get back to you.</p>
      </div>
    );
  }

  const sent = state?.status === "error" ? state.values : undefined;
  const v = (name: string, fallback = "") => sent?.[name] ?? fallback;

  return (
    <form action={action} className="space-y-5" noValidate>
      {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {allowedTypes.length > 1 ? (
        <div>
          <label htmlFor="inq-type" className={labelClass}>
            How can we help?
          </label>
          <select id="inq-type" name="type" defaultValue={v("type", defaultType)} className={inputClass} disabled={isPending}>
            {allowedTypes.map((t) => (
              <option key={t} value={t}>
                {INQUIRY_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <input type="hidden" name="type" value={allowedTypes[0]} />
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="inq-name" className={labelClass}>
            Full name
          </label>
          <input id="inq-name" name="fullName" autoComplete="name" required defaultValue={v("fullName")} className={inputClass} disabled={isPending} />
        </div>
        <div>
          <label htmlFor="inq-email" className={labelClass}>
            Email
          </label>
          <input id="inq-email" name="email" type="email" autoComplete="email" required defaultValue={v("email")} className={inputClass} disabled={isPending} />
        </div>
        <div>
          <label htmlFor="inq-phone" className={labelClass}>
            Phone <span className="font-normal text-ink/50">(optional)</span>
          </label>
          <input id="inq-phone" name="phone" type="tel" autoComplete="tel" defaultValue={v("phone")} className={inputClass} disabled={isPending} />
        </div>
        <div>
          <label htmlFor="inq-org" className={labelClass}>
            Organisation <span className="font-normal text-ink/50">(optional)</span>
          </label>
          <input id="inq-org" name="organization" autoComplete="organization" defaultValue={v("organization")} className={inputClass} disabled={isPending} />
        </div>
      </div>

      {programOptions.length > 0 ? (
        <div>
          <label htmlFor="inq-program" className={labelClass}>
            Program area of interest <span className="font-normal text-ink/50">(optional)</span>
          </label>
          <select id="inq-program" name="programArea" defaultValue={v("programArea", defaultProgram)} className={inputClass} disabled={isPending}>
            <option value="">No preference</option>
            {programOptions.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div>
        <label htmlFor="inq-message" className={labelClass}>
          Message
        </label>
        <textarea id="inq-message" name="message" rows={5} required defaultValue={v("message")} className={inputClass} disabled={isPending} />
      </div>

      {state?.status === "error" ? (
        <p role="alert" className="rounded-xl bg-brand/10 px-4 py-3 text-sm text-brand-deep">
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-brand-deep px-7 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-brand-deep/90 disabled:opacity-60"
        >
          {isPending ? "Sending…" : submitLabel}
        </button>
        <p className="text-xs text-ink/55">We only use your details to reply to you.</p>
      </div>
    </form>
  );
}
