import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MISSION, PROGRAMS, SITE, VALUES, VISION } from "@/content/site";
import { PageHero, Section } from "@/components/public/section";

export const metadata = { title: "About BFDO", description: SITE.intro };

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About BFDO" title="A development organisation built around people and communities" intro={SITE.intro} />

      <Section>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl bg-ink p-8 text-white md:p-10">
            <h2 className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">Mission</h2>
            <p className="mt-4 text-xl leading-relaxed font-medium md:text-2xl">{MISSION}</p>
          </div>
          <div className="rounded-3xl border border-white/80 bg-white/75 shadow-[0_18px_40px_-20px_oklch(0.45_0.08_250)/0.3)] backdrop-blur-xl p-8 md:p-10">
            <h2 className="text-xs font-semibold tracking-[0.18em] text-brand-deep uppercase">Vision</h2>
            <p className="mt-4 text-xl leading-relaxed font-medium text-ink md:text-2xl">{VISION}</p>
          </div>
        </div>
      </Section>

      <Section eyebrow="Objectives" title="What we set out to do" className="bg-white">
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROGRAMS.map((p, i) => (
            <li key={p.slug} className="rounded-2xl border border-ink/10 bg-brand-mist p-6">
              <span className="text-sm font-semibold text-ink/40 tabular-nums">0{i + 1}</span>
              <p className="mt-2 font-semibold text-ink">{p.name}</p>
              <p className="mt-1 leading-relaxed text-ink/70">{p.summary}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section eyebrow="Core values" title="What guides us">
        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.title} className="rounded-2xl bg-white p-6 shadow-sm shadow-ink/5">
              <dt className="font-semibold text-ink">{v.title}</dt>
              <dd className="mt-2 leading-relaxed text-ink/70">{v.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section className="pt-0 md:pt-0">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-white/80 bg-white/75 shadow-[0_18px_40px_-20px_oklch(0.45_0.08_250)/0.3)] backdrop-blur-xl p-8 md:p-10">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold text-ink">Want to know more about how we work?</h2>
            <p className="mt-2 text-ink/70">Get in touch with our team, or find out how you can take part.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="rounded-full bg-ink px-6 py-3 font-semibold text-white hover:bg-ink/90">
              Contact us
            </Link>
            <Link href="/get-involved" className="inline-flex items-center gap-1 rounded-full px-4 py-3 font-semibold text-brand-deep hover:bg-brand/10">
              Get involved <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
