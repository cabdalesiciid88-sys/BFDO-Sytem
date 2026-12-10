import Link from "next/link";
import { Mail, MessageSquare } from "lucide-react";
import { PROGRAMS } from "@/content/site";
import { PageHero, Section } from "@/components/public/section";
import { InquiryForm } from "@/features/public-site/components/inquiry-form";
import { getPublicContact } from "@/features/public-site/queries";

export const metadata = { title: "Contact Us | BFDO" };

export default async function ContactPage() {
  const contact = await getPublicContact();

  return (
    <>
      <PageHero
        image="/images/site/about.jpg"
        eyebrow="Contact us"
        title="We'd love to hear from you"
        intro="Send us a message and the right person on our team will get back to you."
      />
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <aside className="space-y-4">
            <div className="rounded-3xl bg-ink p-7 text-white">
              <MessageSquare className="mb-4 size-7 text-brand" />
              <h2 className="text-lg font-bold">Use the form</h2>
              <p className="mt-2 text-white/75">The fastest way to reach us. Messages go straight to our team.</p>
            </div>
            {contact.email ? (
              <div className="rounded-3xl border border-white/80 bg-white/75 shadow-[0_18px_40px_-20px_oklch(0.45_0.08_250/0.3)] backdrop-blur-xl p-7">
                <Mail className="mb-4 size-7 text-brand-deep" />
                <h2 className="text-lg font-bold text-ink">Email</h2>
                <a href={`mailto:${contact.email}`} className="mt-2 block break-all text-brand-deep hover:underline">
                  {contact.email}
                </a>
              </div>
            ) : null}
            <p className="px-2 text-sm text-ink/60">
              Want to volunteer or partner with us? Use the{" "}
              <Link href="/get-involved" className="font-semibold text-brand-deep hover:underline">
                Get involved
              </Link>{" "}
              page.
            </p>
          </aside>
          <div className="rounded-3xl border border-white/80 bg-white/75 shadow-[0_18px_40px_-20px_oklch(0.45_0.08_250/0.3)] backdrop-blur-xl p-6 md:p-8">
            <InquiryForm allowedTypes={["GENERAL", "PROGRAM", "PARTNERSHIP"]} programOptions={PROGRAMS.map((p) => p.name)} />
          </div>
        </div>
      </Section>
    </>
  );
}
