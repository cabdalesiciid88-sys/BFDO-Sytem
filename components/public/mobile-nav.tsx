"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ChevronRight,
  FolderKanban,
  HeartHandshake,
  Home,
  ImageIcon,
  Info,
  LayoutGrid,
  LogIn,
  Mail,
  Menu,
  Newspaper,
  type LucideIcon,
} from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  "/": Home,
  "/about": Info,
  "/programs": LayoutGrid,
  "/impact": FolderKanban,
  "/news": Newspaper,
  "/gallery": ImageIcon,
  "/publications": BookOpen,
  "/contact": Mail,
};

/** Slide-in menu for phones and tablets (the desktop menu is hidden below lg). */
export function MobileNav({ items, signedIn = false }: { items: { label: string; href: string }[]; signedIn?: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const all = [{ label: "Home", href: "/" }, ...items];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className="inline-flex size-11 items-center justify-center rounded-full bg-ink text-white shadow-sm transition active:scale-95 lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="right" className="flex w-[85vw] max-w-sm flex-col gap-0 bg-white p-0">
        <div className="flex items-center gap-3 border-b border-ink/10 px-5 py-4">
          <Image unoptimized src="/brand/bfdo-mark.png" alt="" width={40} height={40} className="size-10 object-contain" />
          <SheetTitle className="leading-tight">
            <span className="block text-base font-bold text-bfdo-coral-deep">Bright Future</span>
            <span className="block text-xs font-semibold text-ink/70">Development Organisation</span>
          </SheetTitle>
        </div>

        <nav aria-label="Mobile" className="flex-1 overflow-y-auto overscroll-contain px-3 py-4">
          <ul className="space-y-1">
            {all.map((item, i) => {
              const Icon = ICONS[item.href] ?? ChevronRight;
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <li
                  key={item.href}
                  className="animate-in fade-in slide-in-from-right-4 fill-mode-both"
                  style={{ animationDelay: `${60 + i * 35}ms`, animationDuration: "300ms" }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-3 py-3 text-base font-bold transition active:scale-[0.98]",
                      active ? "bg-bfdo-blue/10 text-bfdo-blue" : "text-ink hover:bg-brand-mist",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-9 items-center justify-center rounded-full",
                        active ? "bg-bfdo-blue text-white" : "bg-brand-soft text-ink/70",
                      )}
                    >
                      <Icon className="size-[18px]" />
                    </span>
                    <span className="flex-1">{item.label}</span>
                    <ChevronRight className="size-4 text-ink/30" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="space-y-2 border-t border-ink/10 p-4">
          <Link
            href="/get-involved"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-2 rounded-full bg-bfdo-coral-deep px-4 py-3 font-bold text-white shadow-sm transition active:scale-[0.98]"
          >
            <HeartHandshake className="size-5" />
            Get involved
          </Link>
          <Link
            href={signedIn ? "/dashboard" : "/login"}
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold text-ink ring-1 ring-ink/15 transition active:scale-[0.98]"
          >
            <LogIn className="size-4" />
            {signedIn ? "Go to dashboard" : "Staff sign in"}
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
