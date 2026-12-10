import { cn } from "@/lib/utils";

/** Consistent page section: width, spacing and an optional eyebrow/title/intro. */
export function Section({
  eyebrow,
  title,
  intro,
  className,
  children,
  id,
}: {
  eyebrow?: string;
  title?: string;
  intro?: string;
  className?: string;
  children?: React.ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className={cn("scroll-mt-24 px-5 py-14 sm:px-8 md:py-20", className)}>
      <div className="mx-auto max-w-6xl">
        {eyebrow || title || intro ? (
          <div className="mb-10 max-w-2xl">
            {eyebrow ? (
              <p className="mb-3 text-xs font-bold tracking-[0.18em] text-bfdo-coral-deep uppercase">{eyebrow}</p>
            ) : null}
            {title ? (
              <h2 className="text-3xl font-bold tracking-tight text-balance text-ink md:text-4xl">{title}</h2>
            ) : null}
            {intro ? <p className="mt-4 text-lg leading-relaxed text-pretty text-ink/70">{intro}</p> : null}
          </div>
        ) : null}
        {children}
      </div>
    </section>
  );
}

/**
 * Top-of-page banner used by every inner page. With `image`, the banner is a
 * photo with a navy overlay and white text; without, a soft light card.
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  image,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  image?: string;
}) {
  return (
    <div className="px-3 pt-6 sm:px-6">
      <div
        className={cn(
          "relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] px-6 py-16 shadow-[0_30px_60px_-30px_oklch(0.27_0.06_255/0.45)] sm:px-10 md:py-24",
          image ? "bg-ink" : "bg-gradient-to-br from-brand-mist via-brand-soft to-[oklch(0.9_0.04_250)]",
        )}
      >
        {image ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/65 to-ink/25" />
          </>
        ) : null}
        <div className="relative">
          <p className={cn("mb-3 text-xs font-bold tracking-[0.18em] uppercase", image ? "text-bfdo-coral" : "text-bfdo-coral-deep")}>
            {eyebrow}
          </p>
          <h1 className={cn("max-w-3xl text-4xl font-bold tracking-tight text-balance md:text-5xl", image ? "text-white" : "text-ink")}>
            {title}
          </h1>
          {intro ? (
            <p className={cn("mt-5 max-w-2xl text-lg leading-relaxed text-pretty", image ? "text-white/85" : "text-ink/75")}>{intro}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** Honest empty state for sections BFDO hasn't published content to yet. */
export function ComingSoon({ title, text, icon }: { title: string; text: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-white/80 bg-white/70 px-6 py-16 text-center shadow-[0_18px_40px_-20px_oklch(0.45_0.08_250/0.3)] backdrop-blur-xl">
      <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-b from-[oklch(0.82_0.08_250))] to-brand-deep text-white shadow-md">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-ink/65">{text}</p>
    </div>
  );
}
