import { LegalPage } from "@/components/public/legal-page";

export const metadata = { title: "Cookie Policy | BFDO" };

export default function CookiesPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Cookie policy"
      intro="This website uses as few cookies as possible, and none for advertising or tracking."
      updated="10 December 2026"
      sections={[
        {
          id: "what-are-cookies",
          title: "What cookies are",
          body: <p>Cookies are small files a website stores in your browser so it can remember something between visits.</p>,
        },
        {
          id: "cookies-we-use",
          title: "The cookie we use",
          body: (
            <>
              <p>
                <strong>bfdo_session</strong> is set only when a BFDO staff member or volunteer signs in. It keeps you signed in
                for up to 30 days, or until you sign out. It is essential for the staff workspace to work and is not used for
                anything else.
              </p>
              <p>Visitors who only read the public website do not receive this cookie.</p>
            </>
          ),
        },
        {
          id: "no-tracking",
          title: "No tracking or advertising",
          body: <p>We do not use analytics, advertising or social media tracking cookies, so there is nothing to opt out of.</p>,
        },
        {
          id: "control",
          title: "Controlling cookies",
          body: (
            <p>
              You can delete or block cookies in your browser settings. If you block the session cookie, you will not be able to
              sign in to the staff workspace.
            </p>
          ),
        },
      ]}
    />
  );
}
