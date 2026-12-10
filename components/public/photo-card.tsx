import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * A text card with a photo behind it: the photo fills the card and a navy
 * gradient keeps the white text readable. Links when given an href.
 */
export function PhotoCard({
  image,
  title,
  text,
  eyebrow,
  icon,
  href,
  className,
  children,
}: {
  image: string;
  title: string;
  text?: string;
  eyebrow?: string;
  icon?: React.ReactNode;
  href?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const body = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt=""
        loading="lazy"
        className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/60 to-ink/10" />
      <div className="relative mt-auto flex flex-col p-6 text-white">
        {icon ? (
          <span className="mb-3 flex size-11 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur">
            {icon}
          </span>
        ) : null}
        {eyebrow ? <span className="text-xs font-bold tracking-[0.14em] text-bfdo-coral uppercase">{eyebrow}</span> : null}
        <h3 className="text-xl font-bold">{title}</h3>
        {text ? <p className="mt-1.5 text-sm leading-relaxed text-white/85">{text}</p> : null}
        {children}
      </div>
    </>
  );
  const base = cn(
    "group relative isolate flex min-h-64 flex-col overflow-hidden rounded-3xl bg-ink shadow-[0_18px_40px_-20px_oklch(0.27_0.06_255/0.5)]",
    className,
  );
  return href ? (
    <Link href={href} className={cn(base, "transition hover:-translate-y-0.5")}>
      {body}
    </Link>
  ) : (
    <div className={base}>{body}</div>
  );
}
