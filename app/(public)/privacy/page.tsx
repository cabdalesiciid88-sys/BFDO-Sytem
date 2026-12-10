import { LegalPage } from "@/components/public/legal-page";

export const metadata = { title: "Privacy Policy | BFDO" };

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy policy"
      intro="How Bright Future Development Organisation (BFDO) collects, uses and protects personal information."
      updated="10 December 2026"
      sections={[
        {
          id: "who-we-are",
          title: "Who we are",
          body: (
            <p>
              This website is run by Bright Future Development Organisation (&ldquo;BFDO&rdquo;, &ldquo;we&rdquo;). BFDO is
              responsible for the personal information described in this policy.
            </p>
          ),
        },
        {
          id: "what-we-collect",
          title: "What we collect",
          body: (
            <>
              <p>
                <strong>When you contact us or offer to get involved</strong> through our forms, we collect what you type: your
                name, email address, and optionally your phone number, organisation, program interest and your message.
              </p>
              <p>
                To protect the forms from abuse we also keep a one-way scrambled code (a hash) of your internet address. It
                cannot be turned back into the address and is used only to limit repeated submissions.
              </p>
              <p>
                <strong>Staff and volunteer accounts</strong> hold the details needed for BFDO&apos;s work, such as name,
                contact details, role, department, assignments and, where needed, an emergency contact.
              </p>
              <p>We do not use advertising or tracking tools, and we do not sell personal information.</p>
            </>
          ),
        },
        {
          id: "how-we-use",
          title: "How we use it",
          body: (
            <ul>
              <li>To reply to your message and follow up on volunteer, partnership or collaboration requests.</li>
              <li>To organise BFDO&apos;s programs, projects and volunteers.</li>
              <li>To keep the website and our systems secure.</li>
            </ul>
          ),
        },
        {
          id: "who-sees-it",
          title: "Who can see it",
          body: (
            <p>
              Only authorised BFDO staff and coordinators can see form submissions and member records, and each person sees only
              what their role requires. We share information outside BFDO only when you ask us to, when it is needed to deliver
              a program you take part in, or when the law requires it.
            </p>
          ),
        },
        {
          id: "how-long",
          title: "How long we keep it",
          body: (
            <p>
              We keep messages and records only as long as needed for the purpose they were collected for, and then delete or
              anonymise them. Former members&apos; accounts are archived and closed rather than kept active.
            </p>
          ),
        },
        {
          id: "your-rights",
          title: "Your choices and rights",
          body: (
            <p>
              You can ask us what information we hold about you, ask us to correct it, or ask us to delete it. Use our contact
              form and we will respond as soon as we can.
            </p>
          ),
        },
        {
          id: "security",
          title: "Security",
          body: (
            <p>
              The website uses encrypted connections (HTTPS). Passwords are stored only in scrambled form, and internal records
              and photos are private unless BFDO approves them for publication.
            </p>
          ),
        },
        {
          id: "changes",
          title: "Changes to this policy",
          body: <p>We may update this policy. The date at the top shows when it last changed.</p>,
        },
      ]}
    />
  );
}
