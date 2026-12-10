import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import {
  ArrowRight,
  CalendarDays,
  CheckSquare,
  ChevronRight,
  ClipboardList,
  FolderKanban,
  Gavel,
  Play,
} from "lucide-react";
import { requireUser } from "@/lib/auth/current-user";
import { getDashboardMetrics, getMyNextTasks, getTeamPreview } from "@/features/dashboard/queries";
import { listActivities } from "@/features/activities/queries";
import { ROLE_LABELS } from "@/lib/members/labels";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ProgressRing } from "@/components/dashboard/progress-ring";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Dashboard — BFDO Management System",
};

const PROJECT_STATUSES = [
  { key: "ACTIVE", label: "Active", dot: "bg-bfdo-green" },
  { key: "PLANNED", label: "Planned", dot: "bg-bfdo-blue" },
  { key: "ON_HOLD", label: "On hold", dot: "bg-bfdo-coral" },
  { key: "COMPLETED", label: "Completed", dot: "bg-bfdo-magenta" },
  { key: "ARCHIVED", label: "Archived", dot: "bg-bfdo-navy/40" },
] as const;

const PRIORITY_LABEL: Record<string, string> = { LOW: "Low", MEDIUM: "Medium", HIGH: "High", URGENT: "Urgent" };

function initials(fullName: string) {
  return fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

const card = "rounded-3xl bg-card shadow-[0_10px_40px_-20px_oklch(0.27_0.06_255/0.3)] ring-1 ring-border/70";

export default async function DashboardPage() {
  const user = await requireUser();
  const [metrics, myTasks, team, activities] = await Promise.all([
    getDashboardMetrics(user),
    getMyNextTasks(user.id),
    getTeamPreview(),
    listActivities(user, { take: 4 }),
  ]);

  const totalTasks = Object.values(metrics.tasksByStatus).reduce((a, b) => a + b, 0);
  const completedTasks = metrics.tasksByStatus.COMPLETED ?? 0;
  const resolvedDecisions = metrics.totalDecisionCount - metrics.openDecisionCount;
  const totalProjects = Object.values(metrics.projectsByStatus).reduce((a, b) => a + b, 0);
  const firstName = user.fullName.split(" ")[0] ?? user.fullName;
  const nextTask = myTasks[0];

  const tiles = [
    {
      label: "My tasks",
      sub: `${metrics.myOpenTaskCount} open`,
      href: "/tasks?onlyMine=1",
      icon: ClipboardList,
      bubble: "bg-bfdo-blue/10 text-bfdo-blue",
    },
    {
      label: "Overdue",
      sub: `${metrics.overdueTaskCount} tasks`,
      href: "/tasks?overdue=1",
      icon: CheckSquare,
      bubble: "bg-bfdo-coral/10 text-bfdo-coral-deep",
    },
    {
      label: "Activities",
      sub: `${metrics.activityCount} recorded`,
      href: "/activities",
      icon: FolderKanban,
      bubble: "bg-bfdo-green/15 text-[oklch(0.5_0.14_132)]",
    },
    {
      label: "Meetings",
      sub: `${metrics.upcomingMeetings.length} upcoming`,
      href: "/meetings",
      icon: CalendarDays,
      bubble: "bg-bfdo-magenta/10 text-bfdo-magenta",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      {/* ── Main column ─────────────────────────────────────────── */}
      <div className="min-w-0 space-y-6">
        {/* Greeting banner */}
        <section className="relative overflow-hidden rounded-3xl bg-white p-7 shadow-[0_10px_40px_-20px_oklch(0.27_0.06_255/0.35)] ring-1 ring-border/70 sm:p-9">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/site/hero.jpg" alt="" className="absolute inset-0 size-full object-cover object-[60%_40%]" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-white/10 md:via-white/75" />
          <span className="absolute top-5 right-5 z-10 hidden items-center gap-2 rounded-full bg-white/85 px-3.5 py-1.5 text-sm font-medium shadow-sm backdrop-blur sm:inline-flex">
            <span className="font-mono font-semibold text-primary">{user.bfdoId}</span>
            <span className="text-muted-foreground">· {ROLE_LABELS[user.role]}</span>
          </span>
          <div className="relative z-10 max-w-[19rem]">
            <h1 className="text-3xl leading-tight font-semibold tracking-tight text-foreground">
              Welcome back,
              <br />
              <span className="text-bfdo-coral-deep">{firstName}</span>
            </h1>
            <p className="mt-3 text-[15px] text-foreground/80">
              {metrics.myOpenTaskCount > 0
                ? `You have ${metrics.myOpenTaskCount} open task${metrics.myOpenTaskCount === 1 ? "" : "s"}. Let's build brighter futures today.`
                : "You're all caught up. Let's build brighter futures today."}
            </p>
            <Link
              href="/tasks?onlyMine=1"
              className="mt-6 inline-flex h-12 items-center gap-3 rounded-full bg-primary px-7 text-[15px] font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90"
            >
              Open my tasks
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        {/* Continue where you left off */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Continue where you left off</h2>
            <Link href="/tasks?onlyMine=1" className="text-sm font-medium text-primary hover:underline">
              See all
            </Link>
          </div>
          {nextTask ? (
            <div className={cn(card, "flex flex-col gap-5 p-5 sm:flex-row sm:items-center")}>
              <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-bfdo-blue/10 text-bfdo-blue">
                <ClipboardList className="size-7" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{nextTask.title}</p>
                <p className="text-sm text-muted-foreground">
                  {nextTask.project?.title ?? "No project"} · {PRIORITY_LABEL[nextTask.priority] ?? nextTask.priority} priority
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: nextTask.status === "IN_PROGRESS" ? "50%" : nextTask.status === "BLOCKED" ? "25%" : "8%" }}
                    />
                  </div>
                  <span className="w-28 text-right text-sm text-muted-foreground">
                    {nextTask.dueDate ? `Due ${format(nextTask.dueDate, "MMM d")}` : "No deadline"}
                  </span>
                </div>
              </div>
              <Link
                href={`/tasks/${nextTask.id}`}
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-7 font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
              >
                <Play className="size-4" />
                Open
              </Link>
            </div>
          ) : (
            <div className={cn(card, "p-6 text-sm text-muted-foreground")}>
              No tasks assigned to you right now. New assignments will appear here.
            </div>
          )}
        </section>

        {/* Quick access tiles */}
        <section>
          <h2 className="mb-3 text-lg font-semibold">Your workspace</h2>
          <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
            {tiles.map((t) => (
              <Link
                key={t.label}
                href={t.href}
                className={cn(card, "group flex items-center gap-3 rounded-2xl p-3.5 transition hover:-translate-y-0.5 hover:shadow-md")}
              >
                <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", t.bubble)}>
                  <t.icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{t.label}</span>
                  <span className="block truncate text-xs text-muted-foreground">{t.sub}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </section>

        {/* Projects by status */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Projects</h2>
            <Link href="/projects" className="text-sm font-medium text-primary hover:underline">
              See all
            </Link>
          </div>
          {totalProjects === 0 ? (
            <div className={cn(card, "p-6 text-sm text-muted-foreground")}>No projects yet.</div>
          ) : (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {PROJECT_STATUSES.map((s) => (
                <Link
                  key={s.key}
                  href={`/projects?status=${s.key}`}
                  className={cn(card, "flex min-w-36 items-center gap-3 rounded-2xl px-4 py-3 transition hover:-translate-y-0.5")}
                >
                  <span className={cn("size-3 rounded-full", s.dot)} />
                  <span>
                    <span className="block text-sm font-semibold">{s.label}</span>
                    <span className="block text-xs text-muted-foreground">
                      {metrics.projectsByStatus[s.key] ?? 0} project{(metrics.projectsByStatus[s.key] ?? 0) === 1 ? "" : "s"}
                    </span>
                  </span>
                </Link>
              ))}
              <Link
                href="/projects"
                aria-label="All projects"
                className={cn(card, "flex size-14 shrink-0 items-center justify-center self-center rounded-full")}
              >
                <ChevronRight className="size-5" />
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* ── Right rail ──────────────────────────────────────────── */}
      <aside className="space-y-5">
        <section className={cn(card, "p-5")}>
          <h2 className="font-semibold">Task progress</h2>
          <div className="mt-4 flex items-center gap-4">
            <ProgressRing value={completedTasks} total={totalTasks} caption="completed" />
            <div className="space-y-1 text-sm">
              <p className="font-semibold">
                {totalTasks === 0 ? "No tasks yet" : completedTasks === totalTasks ? "All done!" : "Keep going!"}
              </p>
              <p className="text-muted-foreground">{metrics.tasksByStatus.IN_PROGRESS ?? 0} in progress</p>
              <p className="text-muted-foreground">{metrics.tasksByStatus.TODO ?? 0} to do</p>
              <p className="text-muted-foreground">{metrics.tasksByStatus.BLOCKED ?? 0} blocked</p>
            </div>
          </div>
        </section>

        <section className={cn(card, "p-5")}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Team</h2>
            <Link href="/team" className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground hover:bg-accent">
              Members
            </Link>
          </div>
          {team.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No teammates yet.</p>
          ) : (
            <ul className="mt-3 space-y-1">
              {team.map((m, i) => (
                <li
                  key={m.id}
                  className={cn("flex items-center gap-3 rounded-xl px-2 py-2", m.id === user.id && "bg-accent")}
                >
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                      "text-muted-foreground",
                    )}
                  >
                    {i + 1}
                  </span>
                  <Avatar className="size-8">
                    <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
                      {initials(m.fullName)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{m.id === user.id ? "You" : m.fullName}</span>
                    <span className="block truncate text-xs text-muted-foreground">{ROLE_LABELS[m.role as keyof typeof ROLE_LABELS] ?? m.role}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={cn(card, "p-5")}>
          <h2 className="font-semibold">Recent activity</h2>
          {activities.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No activity recorded yet.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {activities.map((a) => (
                <li key={a.id} className="text-sm">
                  <Link href={`/activities/${a.id}`} className="font-medium hover:underline">
                    {a.title}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(a.activityDate, { addSuffix: true })}
                    {a.responsible ? ` · ${a.responsible.fullName}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={cn(card, "p-5")}>
          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-full bg-bfdo-magenta/10 text-bfdo-magenta">
              <Gavel className="size-6" />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">Decisions resolved</p>
              <p className="font-semibold">Keep decisions moving</p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${metrics.totalDecisionCount ? (resolvedDecisions / metrics.totalDecisionCount) * 100 : 0}%` }}
              />
            </div>
            <span className="text-sm font-medium text-muted-foreground">
              {resolvedDecisions} / {metrics.totalDecisionCount}
            </span>
          </div>
          <Link href="/decisions" className="mt-3 inline-block text-sm font-medium text-primary hover:underline">
            View decisions
          </Link>
        </section>
      </aside>
    </div>
  );
}
