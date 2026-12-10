import { LegalPage } from "@/components/public/legal-page";

export const metadata = { title: "Safeguarding & Photo Consent | BFDO" };

export default function SafeguardingPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Safeguarding and photo consent"
      intro="How BFDO protects children, young people and vulnerable adults, including in the photos we share."
      updated="10 December 2026"
      sections={[
        {
          id: "commitment",
          title: "Our commitment",
          body: (
            <p>
              Everyone BFDO works with has the right to be safe and treated with dignity. We do not tolerate abuse, exploitation
              or harassment of any kind, by staff, volunteers, partners or anyone acting for BFDO.
            </p>
          ),
        },
        {
          id: "expectations",
          title: "What we expect from staff and volunteers",
          body: (
            <ul>
              <li>Treat every person with respect, and never use a position of trust for personal gain.</li>
              <li>Avoid being alone with a child where others cannot see, wherever possible.</li>
              <li>Keep personal information about the people we serve private.</li>
              <li>Report any concern about someone&apos;s safety to a BFDO coordinator straight away.</li>
            </ul>
          ),
        },
        {
          id: "photos",
          title: "Photos and consent",
          body: (
            <>
              <p>
                We only publish photos of people who have agreed, and for children we ask a parent or guardian. Photos taken
                during our work stay private by default and are published only after a BFDO reviewer approves them.
              </p>
              <p>
                We avoid publishing children&apos;s full names, schools or exact locations, and we never publish images that could
                embarrass or endanger the people in them.
              </p>
              <p>
                If you appear in a photo on this website and would like it removed, contact us and we will take it down.
              </p>
            </>
          ),
        },
        {
          id: "report",
          title: "Raising a concern",
          body: (
            <p>
              If you are worried about the safety of anyone involved in BFDO&apos;s work, please tell us through the contact form
              or speak to a BFDO coordinator. Concerns are handled confidentially and taken seriously. If someone is in immediate
              danger, contact the local emergency services first.
            </p>
          ),
        },
      ]}
    />
  );
}
