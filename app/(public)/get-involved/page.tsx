import { Handshake, HeartHandshake, Lightbulb } from "lucide-react";
import { PROGRAMS } from "@/content/site";
import { PageHero, Section } from "@/components/public/section";
import { InquiryForm } from "@/features/public-site/components/inquiry-form";

export const metadata = {
  title: "Get Involved | BFDO",
  description: "Volunteer, partner or collaborate with Bright Future Development Organisation.",
};

const WAYS = [
  {
    id: "volunteer",
    image: "/images/site/get-involved.jpg",
    icon: HeartHandshake,
    title: "Become a volunteer",
    color: "bg-brand/10 text-brand-deep",
    text: "Volunteers support our programs in education, health, youth and community development. Tell us about yourself and the areas you're interested in, and our coordinator will contact you about next steps.",
    points: ["Share your skills and time", "Learn alongside our team", "Make a difference locally"],
  },
  {
    id: "partner",
    image: "/images/site/leadership-development.jpg",
    icon: Handshake,
    title: "Partner with BFDO",
    color: "bg-brand-deep/10 text-brand-deep",
    text: "We welcome partnerships with schools, NGOs, educational institutions, community organisations, government bodies and companies that share our goals.",
    points: ["Joint programs and projects", "Shared expertise and resources", "Wider reach in communities"],
  },
  {
    id: "collaborate",
    image: "/images/site/education.jpg",
    icon: Lightbulb,
    title: "Collaborate with us",
    color: "bg-brand-deep/10 text-brand-deep",
    text: "Researchers, professionals and community groups with an idea or program proposal: we'd like to explore it with you.",
    points: ["Research and evaluation", "Program proposals", "Knowledge sharing"],
  },
];

const TYPES = ["VOLUNTEER", "PARTNERSHIP", "COLLABORATION"] as const;

export default async function GetInvolvedPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; program?: string }>;
}) {
  const params = await searchParams;
  const type = TYPES.find((t) => t === params.type) ?? "VOLUNTEER";
  const program = PROGRAMS.find((p) => p.name === params.program)?.name ?? "";
  return (
    <>
      <PageHero
        image="/images/site/get-involved.jpg"
        eyebrow="Get involved"
        title="Help build brighter futures"
        intro="Volunteer, partner or collaborate: choose the way that suits you and send us a short message. Every submission is reviewed by our team."
      />
      <Section>
        <div className="grid gap-5 md:grid-cols-3">
          {WAYS.map(({ icon: Icon, ...w }) => (
            <article key={w.id} id={w.id} className="scroll-mt-28 overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-[0_18px_40px_-20px_oklch(0.27_0.06_255/0.3)]">
              <div className="relative h-44">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={w.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
              </div>
              <div className="p-7">
              <span className={`mb-5 flex size-12 items-center justify-center rounded-2xl ${w.color}`}>
                <Icon className="size-6" />
              </span>
              <h2 className="text-xl font-bold text-ink">{w.title}</h2>
              <p className="mt-2 leading-relaxed text-ink/70">{w.text}</p>
              <ul className="mt-4 space-y-1.5 text-sm text-ink/80">
                {w.points.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-ink/40" />
                    {p}
                  </li>
                ))}
              </ul>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section id="apply" className="bg-white" eyebrow="Send us a message" title="Tell us how you'd like to take part">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-4 text-ink/75">
            <p>Choose the option that fits, and tell us a little about yourself or your organisation.</p>
            <p>
              Volunteers: this is a first expression of interest, not a full application. If there&apos;s a good fit, a
              coordinator will contact you and guide you through the next steps.
            </p>
          </div>
          <div className="rounded-3xl border border-ink/10 bg-brand-mist p-6 md:p-8">
            <InquiryForm
              defaultType={type}
              defaultProgram={program}
              allowedTypes={[...TYPES]}
              programOptions={PROGRAMS.map((p) => p.name)}
              submitLabel="Send"
            />
          </div>
        </div>
      </Section>
    </>
  );
}
