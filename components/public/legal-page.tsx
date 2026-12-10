import Link from "next/link";
import { PageHero } from "@/components/public/section";

export type LegalSection = { id: string; title: string; body: React.ReactNode };

export const LEGAL_PAGES = [
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms of use" },
  { href: "/cookies", label: "Cookie policy" },
  { href: "/safeguarding", label: "Safeguarding & photo consent" },
];

/**
 * Shared layout for the legal pages: banner, an "on this page" index and
 * readable prose. The wording is a plain-language starting point written
 * to match how this website actually works; BFDO should have it reviewed
 * against the law of the country it operates in.
 */
export function LegalPage({
  eyebrow,
  title,
  intro,
  updated,
  sections,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} intro={intro} />
      <section className="px-5 py-14 sm:px-8 md:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[240px_1fr]">
          <aside className="hidden lg:sticky lg:top-28 lg:block lg:self-start">
            <p className="text-xs font-bold tracking-[0.16em] text-ink/50 uppercase">On this page</p>
            <ul className="mt-3 space-y-1.5 text-sm">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-ink/75 hover:text-bfdo-blue">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-xs font-bold tracking-[0.16em] text-ink/50 uppercase">Legal</p>
            <ul className="mt-3 space-y-1.5 text-sm">
              {LEGAL_PAGES.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="text-ink/75 hover:text-bfdo-blue">
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
          <article className="max-w-3xl rounded-3xl border border-ink/10 bg-white p-7 shadow-[0_18px_40px_-20px_oklch(0.27_0.06_255/0.25)] md:p-10">
            <p className="text-sm text-ink/60">Last updated: {updated}</p>
            {sections.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-28 border-t border-ink/10 pt-8 mt-8 first-of-type:mt-6 first-of-type:border-0 first-of-type:pt-0">
                <h2 className="text-xl font-bold text-ink">{s.title}</h2>
                <div className="mt-3 space-y-3 leading-relaxed text-ink/80 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">{s.body}</div>
              </section>
            ))}
            <div className="mt-10 rounded-2xl bg-brand-soft/70 p-5 text-sm text-ink/80">
              Questions about this page? <Link href="/contact" className="font-bold text-bfdo-blue hover:underline">Contact us</Link> and choose
              &ldquo;General inquiry&rdquo;.
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
