import Image from "next/image";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getPublicContact } from "@/features/public-site/queries";
import { MobileNav } from "@/components/public/mobile-nav";
import { LEGAL_PAGES } from "@/components/public/legal-page";
import { PROGRAMS, PUBLIC_NAV, SITE } from "@/content/site";

// Public website shell. No auth required anywhere under this route group;
// only public-safe queries (features/public-site, features/gallery) may be
// used here. The signed-in check only swaps "Staff sign in" for a
// dashboard link.
// Always render per request: the header/footer read the session cookie and
// contact details. This also stops `next build` from trying to prerender
// public pages, which would query the database at build time.
export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  // A database outage must not take the public website down: fall back to
  // the signed-out header/footer if the session lookup fails.
  const [user, contact] = await Promise.all([getCurrentUser().catch(() => null), getPublicContact()]);
  const year = new Date().getFullYear();

  return (
    <div className="min-h-svh bg-brand-soft p-0 font-medium text-ink sm:p-5 lg:p-8">
     {/* The whole site sits in one rounded glass frame, like the reference design. */}
     <div className="mx-auto flex min-h-[calc(100svh-2.5rem)] max-w-[84rem] flex-col overflow-clip bg-white shadow-[0_40px_80px_-40px_oklch(0.4_0.08_250/0.5)] ring-1 ring-white sm:rounded-[2.5rem]">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-white px-3 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      {/* Floating glass pill navigation */}
      <header className="sticky top-3 z-40 px-3 sm:top-4 sm:px-6">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 rounded-full border border-white/70 bg-white/75 pr-2 pl-4 shadow-[0_8px_30px_-12px_oklch(0.45_0.08_250/0.35)] backdrop-blur-xl sm:pl-5">
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label={`${SITE.name}, home`}>
            <Image unoptimized src="/brand/bfdo-mark.png" alt="" width={40} height={40} className="size-9 object-contain" />
            <span className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-bfdo-coral-deep">Bright Future</span>
              <span className="block text-[11px] font-semibold text-ink/70">Development Organisation</span>
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
            <Link href="/" className="rounded-full px-3 py-2 text-sm font-semibold text-ink/80 transition-colors hover:text-brand-deep">
              Home
            </Link>
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-2 text-sm font-semibold text-ink/80 transition-colors hover:text-brand-deep"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/get-involved"
              className="hidden rounded-full bg-bfdo-coral-deep hover:bg-bfdo-coral-deep/90 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-bfdo-coral-deep/25 transition hover:brightness-105 sm:inline-flex"
            >
              Get Involved
            </Link>
            <MobileNav items={PUBLIC_NAV} signedIn={Boolean(user)} />
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="mt-16 bg-ink text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-full bg-white">
                <Image unoptimized src="/brand/bfdo-mark.png" alt="" width={40} height={40} className="size-9 object-contain" />
              </span>
              <span className="text-lg font-bold leading-tight">{SITE.name}</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">{SITE.tagline}</p>
          </div>
          <div>
            <h2 className="mb-3 text-sm font-bold">Programs</h2>
            <ul className="space-y-2 text-sm text-white/70">
              {PROGRAMS.map((p) => (
                <li key={p.slug}>
                  <Link href={`/programs#${p.slug}`} className="hover:text-white">
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-3 text-sm font-bold">Organisation</h2>
            <ul className="space-y-2 text-sm text-white/70">
              {PUBLIC_NAV.filter((n) => n.href !== "/contact").map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="hover:text-white">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-3 text-sm font-bold">Get in touch</h2>
            <ul className="space-y-2 text-sm text-white/70">
              <li>
                <Link href="/contact" className="hover:text-white">
                  Contact form
                </Link>
              </li>
              {contact.email ? (
                <li>
                  <a href={`mailto:${contact.email}`} className="hover:text-white">
                    {contact.email}
                  </a>
                </li>
              ) : null}
              <li>
                <Link href="/get-involved" className="hover:text-white">
                  Volunteer or partner with us
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-xs text-white/55 sm:px-8">
            <p>
              © {year} {SITE.name}
            </p>
            <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
              {LEGAL_PAGES.map((p) => (
                <Link key={p.href} href={p.href} className="hover:text-white">
                  {p.label}
                </Link>
              ))}
            </nav>
            <Link href={user ? "/dashboard" : "/login"} className="hover:text-white">
              {user ? "Go to staff dashboard" : "Staff and member sign in"}
            </Link>
          </div>
        </div>
      </footer>
     </div>
    </div>
  );
}
