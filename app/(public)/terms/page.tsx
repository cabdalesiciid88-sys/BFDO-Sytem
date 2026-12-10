import { LegalPage } from "@/components/public/legal-page";

export const metadata = { title: "Terms of Use | BFDO" };

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of use"
      intro="The rules for using the Bright Future Development Organisation website and staff workspace."
      updated="10 December 2026"
      sections={[
        {
          id: "using-the-site",
          title: "Using this website",
          body: (
            <p>
              By using this website you agree to these terms. If you do not agree, please do not use the site. The website is
              provided to share information about BFDO and to let people contact us or offer to get involved.
            </p>
          ),
        },
        {
          id: "content",
          title: "Our content",
          body: (
            <>
              <p>
                Text, photos, logos and documents on this website belong to BFDO or are used with permission. You may share links
                to our pages. Please do not copy, change or reuse our photos or logo without our written permission.
              </p>
              <p>
                We work to keep information accurate and up to date, but it is provided for general information and may change.
              </p>
            </>
          ),
        },
        {
          id: "submissions",
          title: "Messages and applications you send",
          body: (
            <p>
              Please send only truthful information and nothing offensive, harmful or unlawful. Sending a volunteer or partnership
              request is an expression of interest; it does not create an agreement or guarantee a place.
            </p>
          ),
        },
        {
          id: "accounts",
          title: "Staff and member accounts",
          body: (
            <ul>
              <li>Accounts are created by BFDO administrators for staff, volunteers and other members.</li>
              <li>Keep your password private and do not share your account.</li>
              <li>Use internal information only for BFDO work, and keep personal and confidential information confidential.</li>
              <li>BFDO may suspend or close accounts that are misused or no longer needed.</li>
            </ul>
          ),
        },
        {
          id: "acceptable-use",
          title: "Acceptable use",
          body: (
            <p>
              Do not try to access areas or information you are not authorised to see, interfere with the website, or use it to
              send spam or harmful material.
            </p>
          ),
        },
        {
          id: "links",
          title: "Links to other websites",
          body: <p>We are not responsible for the content of other websites that we link to.</p>,
        },
        {
          id: "changes",
          title: "Changes to these terms",
          body: <p>We may update these terms. The date at the top shows when they last changed.</p>,
        },
      ]}
    />
  );
}
