import Image from "next/image";
import Link from "next/link";
import { Globe } from "lucide-react";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from "@/components/ui/sidebar";
import { SidebarNav } from "@/components/app-shell/sidebar-nav";
import { UserMenu } from "@/components/app-shell/user-menu";
import { MAIN_NAV, visibleNavItems } from "@/lib/nav/main-nav";
import type { SessionUser } from "@/lib/auth/session";

export function AppSidebar({ user }: { user: SessionUser }) {
  // Icons are rendered here (server side) into plain elements before being
  // handed to SidebarNav ("use client") — a lucide-react component
  // *function* can't cross the Server->Client boundary, only an
  // already-rendered element can. See sidebar-nav.tsx's RenderedNavItem.
  const mainItems = visibleNavItems(MAIN_NAV, user.role).map((item) => ({
    href: item.href,
    label: item.label,
    icon: <item.icon />,
  }));

  return (
    <Sidebar collapsible="icon" variant="floating">
      <SidebarHeader className="px-3 pt-5 pb-4">
        <Link href="/dashboard" className="flex items-center gap-3 rounded-xl px-1">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-sidebar-border">
            <Image unoptimized src="/brand/bfdo-mark.png" alt="" width={36} height={36} className="size-8 object-contain" />
          </span>
          <span className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <span className="block text-base font-bold tracking-tight text-bfdo-coral-deep">Bright Future</span>
            <span className="block text-[11px] text-muted-foreground">Development Organisation</span>
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="px-1">
        <SidebarNav items={mainItems} />
      </SidebarContent>
      <SidebarFooter className="gap-3 p-3 group-data-[collapsible=icon]:hidden">
        <div className="rounded-2xl bg-gradient-to-br from-accent to-secondary p-4 [@media(max-height:820px)]:hidden">
          <div className="mb-1 flex items-center gap-2 font-semibold text-accent-foreground">
            <span className="flex size-7 items-center justify-center rounded-full bg-white shadow-sm">
              <Globe className="size-4" />
            </span>
            Public website
          </div>
          <p className="mb-3 text-xs leading-relaxed text-muted-foreground">See what visitors see on the BFDO website.</p>
          <Link
            href="/"
            target="_blank"
            className="flex h-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            View website
          </Link>
        </div>
        <UserMenu user={user} />
      </SidebarFooter>
    </Sidebar>
  );
}
