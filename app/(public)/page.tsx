import Link from "next/link";
import { ArrowRight, ChevronDown, Handshake, HeartHandshake, Lightbulb } from "lucide-react";
import { MISSION, PROGRAMS, SITE, VALUES, VISION } from "@/content/site";
import { ProgramIcon } from "@/components/public/program-icon";
import { PROGRAM_COLOR_CLASSES } from "@/components/public/program-style";
import { isPublicGalleryEnabled, listPublicGalleryItems } from "@/features/gallery/queries";

export const metadata = {
  title: `${SITE.name} (BFDO)`,
  description: SITE.intro,
};

// Shows the latest approved gallery photos, which change at runtime.
export const dynamic = "force-dynamic";

async function latestPhotos() {
  try {
    if (!(await isPublicGalleryEnabled())) return [];
    const items = await listPublicGalleryItems();
    return items.filter((i) => i.category === "PHOTO").slice(0, 8);
  } catch {
    return [];
  }
}

const WAYS_TO_HELP = [
  {
    icon: HeartHandshake,
    title: "Volunteer",
    text: "Give your time and skills to programs in education, health and youth development.",
    href: "/get-involved?type=VOLUNTEER#apply",
    color: "bg-bfdo-coral/10 text-bfdo-coral-deep",
  },
  {
    icon: Handshake,
    title: "Partner with us",
    text: "Schools, NGOs, institutions and companies: let's work together for greater impact.",
    href: "/get-involved?type=PARTNERSHIP#apply",
    color: "bg-bfdo-blue/10 text-bfdo-blue",
  },
  {
    icon: Lightbulb,
    title: "Collaborate",
    text: "Have an idea, research or a program proposal? We'd like to hear it.",
    href: "/get-involved?type=COLLABORATION#apply",
    color: "bg-bfdo-magenta/10 text-bfdo-magenta",
  },
];

const card = "rounded-3xl border border-ink/10 bg-white shadow-[0_12px_32px_-20px_oklch(0.27_0.06_255/0.3)]";

const field =
  "h-11 w-full appearance-none rounded-xl border border-ink/10 bg-white pr-9 pl-3.5 text-sm text-ink outline-none focus-visible:ring-4 focus-visible:ring-bfdo-blue/20";

export default async function HomePage() {
  const photos = await latestPhotos();
  const heroPhoto = photos[0];

  return (
    <>
      {/* ── Hero: photo card, the menu floats over its top edge ─────── */}
      <section className="-mt-[4.75rem] px-3 sm:-mt-20 sm:px-6">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-ink shadow-[0_30px_60px_-30px_oklch(0.27_0.06_255/0.5)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroPhoto ? `/api/public/media/${heroPhoto.id}/thumbnail` : "/images/site/hero.jpg"}
            alt="BFDO volunteers in the community"
            className="absolute inset-0 size-full object-cover object-[60%_40%]"
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/70 to-white/0 md:w-3/4" />

          <div className="relative px-6 pt-32 pb-8 sm:px-10 md:pt-40 md:pb-10">
            <div className="max-w-xl">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-ink/80 shadow-sm">
                <span className="size-2 rounded-full bg-bfdo-green" />
                {SITE.name}
              </p>
              <h1 className="text-4xl leading-tight font-semibold tracking-tight text-ink sm:text-5xl">
                Building <span className="text-bfdo-coral-deep">brighter futures</span>, together
              </h1>
              <p className="mt-4 max-w-md text-lg text-ink/75">
                Education, health and leadership for every young person and community.
              </p>
            </div>

            {/* Finder bar */}
            <form
              action="/get-involved"
              method="get"
              className="mt-10 grid gap-4 rounded-3xl border border-white/80 bg-white/85 p-5 shadow-lg shadow-ink/10 backdrop-blur-md sm:grid-cols-[1fr_1fr_auto] sm:items-end md:mt-14"
            >
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">Program area</span>
                <span className="relative block">
                  <select name="program" className={field} defaultValue="">
                    <option value="">Any program</option>
                    {PROGRAMS.map((p) => (
                      <option key={p.slug} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink/50" />
                </span>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">I&apos;d like to</span>
                <span className="relative block">
                  <select name="type" className={field} defaultValue="VOLUNTEER">
                    <option value="VOLUNTEER">Volunteer</option>
                    <option value="PARTNERSHIP">Partner with BFDO</option>
                    <option value="COLLABORATION">Collaborate on an idea</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink/50" />
                </span>
              </label>
              <button
                type="submit"
                className="h-11 rounded-full bg-bfdo-coral-deep px-8 text-sm font-semibold text-white shadow-sm transition hover:bg-bfdo-coral-deep/90"
              >
                Get started
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ── Our programs ─────────────────────────────────────────── */}
      <section className="px-5 pt-20 pb-16 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-semibold tracking-tight text-ink">Our programs</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-ink/70">
            Six connected areas of work, because learning, health and leadership grow together.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
            {PROGRAMS.map((p) => (
              <Link
                key={p.slug}
                href={`/programs#${p.slug}`}
                className={`${card} group flex flex-col items-center gap-3 px-4 py-8 text-center transition hover:-translate-y-0.5 hover:shadow-lg`}
              >
                <ProgramIcon slug={p.slug} />
                <span className="font-semibold text-ink">{p.name}</span>
                <span className="hidden text-sm text-ink/65 sm:block">{p.summary}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── What we do (photo cards) ─────────────────────────────── */}
      <section className="bg-brand-soft/60 px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-semibold tracking-tight text-ink">Our work in the community</h2>
          <div className="-mx-5 mt-10 flex snap-x gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:-mx-8 sm:px-8">
            {PROGRAMS.map((p, i) => {
              const photo = photos[i + 1];
              const c = PROGRAM_COLOR_CLASSES[p.color];
              return (
                <Link
                  key={p.slug}
                  href={`/programs#${p.slug}`}
                  className={`${card} w-[17.5rem] shrink-0 snap-start overflow-hidden transition hover:-translate-y-0.5 sm:w-80`}
                >
                  <div className="relative aspect-[4/3] bg-brand-soft">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo ? `/api/public/media/${photo.id}/thumbnail` : `/images/site/${p.slug}.jpg`}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 size-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <span className={`text-xs font-semibold uppercase ${c.text}`}>{p.name}</span>
                    <p className="mt-1 line-clamp-2 text-sm text-ink/70">{p.summary}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Mission & vision ─────────────────────────────────────── */}
      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-6xl items-stretch gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="relative min-h-72 overflow-hidden rounded-3xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/site/team.jpg" alt="The BFDO team" loading="lazy" className="absolute inset-0 size-full object-cover" />
          </div>
          <div className="grid gap-6">
            <div className="rounded-3xl bg-ink p-8 text-white">
              <p className="text-xs font-semibold tracking-[0.16em] text-bfdo-coral uppercase">Our mission</p>
              <p className="mt-3 text-lg leading-relaxed text-pretty">{MISSION}</p>
            </div>
            <div className={`${card} p-8`}>
              <p className="text-xs font-semibold tracking-[0.16em] text-bfdo-blue uppercase">Our vision</p>
              <p className="mt-3 text-lg leading-relaxed text-pretty text-ink">{VISION}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Values ───────────────────────────────────────────────── */}
      <section className="px-5 pb-16 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-semibold tracking-tight text-ink">Our values</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {VALUES.map((v, i) => (
              <div key={v.title} className={`${card} p-6`}>
                <span className="text-sm font-semibold text-bfdo-coral-deep tabular-nums">0{i + 1}</span>
                <h3 className="mt-1 font-semibold text-ink">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Get involved ─────────────────────────────────────────── */}
      <section className="bg-brand-soft/60 px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/site/get-involved.jpg" alt="BFDO volunteers" loading="lazy" className="absolute inset-0 size-full object-cover" />
          </div>
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-ink">Get involved</h2>
            <p className="mt-3 text-ink/70">
              Whether you have an afternoon a week, the resources of an institution, or an idea worth testing.
            </p>
            <div className="mt-6 space-y-3">
              {WAYS_TO_HELP.map(({ icon: Icon, ...w }) => (
                <Link key={w.title} href={w.href} className={`${card} group flex items-center gap-4 p-4 transition hover:shadow-lg`}>
                  <span className={`flex size-12 shrink-0 items-center justify-center rounded-full ${w.color}`}>
                    <Icon className="size-6" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{w.title}</span>
                    <span className="block text-sm text-ink/70">{w.text}</span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-ink/40 transition group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Contact band ─────────────────────────────────────────── */}
      <section className="px-5 pt-16 sm:px-8">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-bfdo-coral-deep px-8 py-12 text-white md:px-14">
          <div aria-hidden className="absolute -top-20 -right-10 size-72 rounded-full bg-white/10" />
          <div aria-hidden className="absolute -bottom-24 right-40 size-56 rounded-full bg-bfdo-magenta/40" />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="text-3xl font-semibold tracking-tight text-balance">Let&apos;s talk about what we can do together.</h2>
              <p className="mt-3 text-white/85">Questions, ideas or partnership proposals: our team reads every message.</p>
            </div>
            <Link href="/contact" className="rounded-full bg-white px-7 py-3 font-semibold text-bfdo-coral-deep shadow-sm hover:bg-white/90">
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
