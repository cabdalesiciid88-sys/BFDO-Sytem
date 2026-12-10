import { Search } from "lucide-react";
import { requireUser } from "@/lib/auth/current-user";
import { AppSidebar } from "@/components/app-shell/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // Every route under this layout is protected: requireUser() redirects to
  // /login if there's no valid session, and validateSessionToken() (called
  // internally) already excludes deactivated accounts.
  const user = await requireUser();

  return (
    <SidebarProvider defaultOpen>
      <AppSidebar user={user} />
      <SidebarInset className="bg-transparent">
        <header className="flex h-20 shrink-0 items-center gap-3 px-4 md:px-6">
          <SidebarTrigger className="size-10 rounded-full bg-white shadow-sm ring-1 ring-border" />
          <form action="/projects" method="get" role="search" className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
            <input
              name="search"
              type="search"
              placeholder="Search projects…"
              aria-label="Search projects"
              className="h-12 w-full rounded-full border border-border bg-white pr-4 pl-12 text-[15px] shadow-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/15"
            />
          </form>
          <span className="ml-auto hidden rounded-full bg-white px-4 py-2 font-mono text-sm font-semibold text-accent-foreground shadow-sm ring-1 ring-border sm:inline-flex">
            {user.bfdoId}
          </span>
        </header>
        <main className="flex-1 px-4 pb-8 md:px-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
