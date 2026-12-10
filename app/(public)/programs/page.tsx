import Link from "next/link";
import { Check } from "lucide-react";
import { PROGRAMS } from "@/content/site";
import { PROGRAM_COLOR_CLASSES, PROGRAM_ICONS } from "@/components/public/program-style";
import { PageHero, Section } from "@/components/public/section";

export const metadata = {
  title: "Our Programs | BFDO",
  description: "BFDO's six program areas: education, health, youth development, leadership development, sustainable development and community development.",
};

export default function ProgramsPage() {
  return (
    <>
      <PageHero
        eyebrow="Our programs"
        title="Six connected areas of work"
        intro="Each program area responds to community needs, and they reinforce each other: healthy, educated young people become the leaders their communities need."
      />
      <nav aria-label="Program areas" className="sticky top-16 z-30 border-b border-ink/10 bg-brand-mist/95 backdrop-blur md:top-20">
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-5 py-3 sm:px-8">
          {PROGRAMS.map((p) => (
            <a key={p.slug} href={`#${p.slug}`} className="shrink-0 rounded-full border border-ink/10 bg-white px-4 py-1.5 text-sm font-medium text-ink hover:border-ink/30">
              {p.name}
            </a>
          ))}
        </div>
      </nav>
      <Section>
        <div className="space-y-6">
          {PROGRAMS.map((p) => {
            const Icon = PROGRAM_ICONS[p.slug];
            const c = PROGRAM_COLOR_CLASSES[p.color];
            return (
              <article
                key={p.slug}
                id={p.slug}
                className="scroll-mt-40 grid gap-8 overflow-hidden rounded-3xl border border-white/80 bg-white/75 shadow-[0_18px_40px_-20px_oklch(0.45_0.08_250)/0.3)] backdrop-blur-xl p-8 md:grid-cols-[auto_1fr_1fr] md:p-10"
              >
                <span className={`flex size-16 items-center justify-center rounded-2xl ${c.soft} ${c.text}`}>
                  {Icon ? <Icon className="size-8" /> : null}
                </span>
                <div>
                  <h2 className="text-2xl font-semibold text-ink">{p.name}</h2>
                  <p className="mt-3 text-lg leading-relaxed text-ink/75">{p.summary}</p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold tracking-[0.16em] text-ink/50 uppercase">Focus areas</h3>
                  <ul className="mt-3 space-y-2.5">
                    {p.focus.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-ink">
                        <Check className={`mt-0.5 size-5 shrink-0 ${c.text}`} />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link href="/get-involved#volunteer" className={`mt-5 inline-block text-sm font-semibold ${c.text} hover:underline`}>
                    Volunteer in {p.name.toLowerCase()}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </Section>
    </>
  );
}
