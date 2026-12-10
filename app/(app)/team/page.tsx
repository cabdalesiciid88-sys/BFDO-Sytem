import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/current-user";
import { listDepartments, listUsers } from "@/features/team/queries";
import { CAN_MANAGE_USERS } from "@/lib/permissions/roles";
import {
  MEMBER_CATEGORY_LABELS,
  MEMBER_CATEGORY_VALUES,
  ROLE_LABELS,
  USER_STATUS_LABELS,
  statusBadgeVariant,
} from "@/lib/members/labels";
import { PageHeader } from "@/components/app-shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { MemberCategory, Role, UserStatus } from "@prisma/client";

export const metadata = { title: "Members — BFDO Management System" };

const nativeSelectClassName =
  "h-8 min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

type SearchParams = {
  search?: string;
  role?: string;
  status?: string;
  category?: string;
  departmentId?: string;
  page?: string;
};

export default async function MembersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requireUser();
  if (!CAN_MANAGE_USERS.has(user.role)) notFound();

  const params = await searchParams;
  const [{ users, total, page, pageCount }, departments] = await Promise.all([
    listUsers({
      search: params.search,
      role: (params.role || undefined) as Role | undefined,
      status: (params.status || undefined) as UserStatus | undefined,
      category: (params.category || undefined) as MemberCategory | undefined,
      departmentId: params.departmentId || undefined,
      page: Number(params.page) || 1,
    }),
    listDepartments(),
  ]);

  function pageHref(p: number) {
    const q = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value && key !== "page") q.set(key, value);
    }
    q.set("page", String(p));
    return `/team?${q.toString()}`;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Members"
        description={`${total} member${total === 1 ? "" : "s"}${params.status ? "" : " (archived members hidden)"}`}
        actions={
          <Button nativeButton={false} render={<Link href="/team/new" />}>
            Register member
          </Button>
        }
      />

      <form method="get" className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="w-full sm:w-auto sm:min-w-56 sm:flex-1">
          <Input name="search" placeholder="Search name, email or BFDO ID…" defaultValue={params.search ?? ""} />
        </div>
        <select name="category" defaultValue={params.category ?? ""} className={nativeSelectClassName + " w-full sm:w-48 sm:shrink-0"}>
          <option value="">All categories</option>
          {MEMBER_CATEGORY_VALUES.map((value) => (
            <option key={value} value={value}>
              {MEMBER_CATEGORY_LABELS[value]}
            </option>
          ))}
        </select>
        {departments.length > 0 ? (
          <select name="departmentId" defaultValue={params.departmentId ?? ""} className={nativeSelectClassName + " w-full sm:w-48 sm:shrink-0"}>
            <option value="">All departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        ) : null}
        <select name="role" defaultValue={params.role ?? ""} className={nativeSelectClassName + " w-full sm:w-48 sm:shrink-0"}>
          <option value="">All system roles</option>
          {Object.entries(ROLE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={params.status ?? ""} className={nativeSelectClassName + " w-full sm:w-40 sm:shrink-0"}>
          <option value="">Current members</option>
          {Object.entries(USER_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <Button type="submit" variant="outline">
          Filter
        </Button>
      </form>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>BFDO ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Category</TableHead>
              <TableHead className="hidden lg:table-cell">Position</TableHead>
              <TableHead className="hidden md:table-cell">Department</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  No members match these filters.
                </TableCell>
              </TableRow>
            ) : (
              users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-mono text-xs">{u.bfdoId}</TableCell>
                  <TableCell>
                    <Link href={`/team/${u.id}`} className="font-medium hover:underline">
                      {u.fullName}
                    </Link>
                    <div className="text-xs text-muted-foreground">{u.email}</div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {u.category ? MEMBER_CATEGORY_LABELS[u.category] : <span className="text-muted-foreground">Not set</span>}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">{u.position?.title ?? "—"}</TableCell>
                  <TableCell className="hidden md:table-cell">{u.department?.name ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={statusBadgeVariant(u.status)}>{USER_STATUS_LABELS[u.status]}</Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {pageCount > 1 ? (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Page {page} of {pageCount}
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Button size="sm" variant="outline" nativeButton={false} render={<Link href={pageHref(page - 1)} />}>
                Previous
              </Button>
            ) : null}
            {page < pageCount ? (
              <Button size="sm" variant="outline" nativeButton={false} render={<Link href={pageHref(page + 1)} />}>
                Next
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
