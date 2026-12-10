import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MISSION, PROGRAMS, SITE, VALUES, VISION } from "@/content/site";
import { PageHero, Section } from "@/components/public/section";
import { PhotoCard } from "@/components/public/photo-card";

export const metadata = { title: "About BFDO", description: SITE.intro };

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About BFDO" title="A development organisation built around people and communities" intro={SITE.intro} image="/images/site/team.jpg" />

      <Section>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="relative overflow-hidden rounded-3xl bg-ink p-8 text-white md:p-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/site/hero.jpg" alt="" className="absolute inset-0 size-full object-cover opacity-25" />
            <div className="relative">
            <h2 className="text-xs font-bold tracking-[0.18em] text-bfdo-coral uppercase">Mission</h2>
            <p className="mt-4 text-xl leading-relaxed font-semibold md:text-2xl">{MISSION}</p>
            </div>
          </div>
          <div className="rounded-3xl border border-white/80 bg-white/75 shadow-[0_18px_40px_-20px_oklch(0.45_0.08_250/0.3)] backdrop-blur-xl p-8 md:p-10">
            <h2 className="text-xs font-bold tracking-[0.18em] text-brand-deep uppercase">Vision</h2>
            <p className="mt-4 text-xl leading-relaxed font-semibold text-ink md:text-2xl">{VISION}</p>
          </div>
        </div>
      </Section>

      <Section eyebrow="Objectives" title="What we set out to do" className="bg-white">
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROGRAMS.map((p, i) => (
            <li key={p.slug}>
              <PhotoCard
                href={`/programs#${p.slug}`}
                image={`/images/site/${p.slug}.jpg`}
                eyebrow={`0${i + 1}`}
                title={p.name}
                text={p.summary}
                className="min-h-72"
              />
            </li>
          ))}
        </ol>
      </Section>

      <Section eyebrow="Core values" title="What guides us">
        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.title} className="rounded-2xl bg-white p-6 shadow-sm shadow-ink/5">
              <dt className="font-bold text-ink">{v.title}</dt>
              <dd className="mt-2 leading-relaxed text-ink/70">{v.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section className="pt-0 md:pt-0">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-white/80 bg-white/75 shadow-[0_18px_40px_-20px_oklch(0.45_0.08_250/0.3)] backdrop-blur-xl p-8 md:p-10">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold text-ink">Want to know more about how we work?</h2>
            <p className="mt-2 text-ink/70">Get in touch with our team, or find out how you can take part.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="rounded-full bg-ink px-6 py-3 font-bold text-white hover:bg-ink/90">
              Contact us
            </Link>
            <Link href="/get-involved" className="inline-flex items-center gap-1 rounded-full px-4 py-3 font-bold text-brand-deep hover:bg-brand/10">
              Get involved <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
