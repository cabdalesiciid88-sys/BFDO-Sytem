import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/features/auth/components/login-form";
import { redirectIfAuthenticated } from "@/features/auth/actions";
import { PROGRAMS } from "@/content/site";

export const metadata = {
  title: "Sign in — BFDO Management System",
};

export default async function LoginPage() {
  await redirectIfAuthenticated();

  return (
    <main className="grid min-h-svh bg-background lg:grid-cols-[1.1fr_1fr]">
      {/* ── Photo side (desktop) ───────────────────────────────── */}
      <section className="relative hidden overflow-hidden lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/site/hero.jpg" alt="" className="absolute inset-0 size-full object-cover" />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-bfdo-navy via-bfdo-navy/60 to-bfdo-navy/45"
        />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link href="/" className="flex w-fit items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-white shadow-sm">
              <Image unoptimized src="/brand/bfdo-mark.png" alt="" width={40} height={40} className="size-9 object-contain" />
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-bold">Bright Future</span>
              <span className="block text-xs text-white/75">Development Organisation</span>
            </span>
          </Link>

          <div className="max-w-md">
            <h1 className="text-4xl leading-tight font-bold tracking-tight text-balance">
              Building <span className="text-bfdo-coral">brighter futures</span>, together.
            </h1>
            <p className="mt-4 text-lg text-white/80">
              The workspace for BFDO staff and volunteers: projects, tasks, activities and the people behind them.
            </p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {PROGRAMS.map((p) => (
                <li key={p.slug} className="rounded-full bg-white/12 px-3 py-1 text-sm text-white/90 ring-1 ring-white/20 backdrop-blur">
                  {p.name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Sign-in side ───────────────────────────────────────── */}
      <section className="relative flex flex-col px-6 py-8 sm:px-10">
        <div aria-hidden className="absolute inset-x-0 top-0 flex h-1.5 lg:hidden">
          <span className="flex-1 bg-bfdo-coral" />
          <span className="flex-1 bg-bfdo-blue" />
          <span className="flex-1 bg-bfdo-magenta" />
          <span className="flex-1 bg-bfdo-green" />
        </div>

        <Link
          href="/"
          className="inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-muted-foreground transition hover:bg-accent hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to website
        </Link>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <Image
            src="/brand/bfdo-logo.png"
            alt="Bright Future Development Organisation"
            width={772}
            height={568}
            priority
            unoptimized
            className="mb-8 h-auto w-36"
          />
          <h2 className="text-3xl font-bold tracking-tight">Welcome back</h2>
          <p className="mt-2 text-muted-foreground">Sign in with the account your administrator created for you.</p>

          <div className="mt-8">
            <LoginForm />
          </div>

          <p className="mt-8 text-sm text-muted-foreground">
            Forgot your password or need an account? Ask your BFDO administrator or coordinator.
          </p>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Bright Future Development Organisation
        </p>
      </section>
    </main>
  );
}
