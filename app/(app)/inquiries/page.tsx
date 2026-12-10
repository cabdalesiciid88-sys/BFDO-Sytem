import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import type { InquiryStatus, InquiryType } from "@prisma/client";
import { requireUser } from "@/lib/auth/current-user";
import { CAN_MANAGE_INQUIRIES } from "@/lib/permissions/roles";
import { listInquiries } from "@/features/inquiries/queries";
import {
  INQUIRY_STATUS_LABELS,
  INQUIRY_TYPE_SHORT,
  inquiryStatusVariant,
} from "@/features/inquiries/labels";
import { PageHeader } from "@/components/app-shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const metadata = { title: "Inquiries — BFDO Management System" };

const selectClassName =
  "h-8 min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; type?: string; page?: string }>;
}) {
  const user = await requireUser();
  if (!CAN_MANAGE_INQUIRIES.has(user.role)) notFound();

  const params = await searchParams;
  const { rows, total, newCount, page, pageCount } = await listInquiries({
    status: (params.status || undefined) as InquiryStatus | undefined,
    type: (params.type || undefined) as InquiryType | undefined,
    page: Number(params.page) || 1,
  });

  function pageHref(p: number) {
    const q = new URLSearchParams();
    if (params.status) q.set("status", params.status);
    if (params.type) q.set("type", params.type);
    q.set("page", String(p));
    return `/inquiries?${q.toString()}`;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Inquiries"
        description={`Messages from the public website · ${newCount} new`}
      />

      <form method="get" className="flex flex-wrap items-end gap-3">
        <select name="type" defaultValue={params.type ?? ""} className={selectClassName + " w-full sm:w-48"}>
          <option value="">All types</option>
          {Object.entries(INQUIRY_TYPE_SHORT).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={params.status ?? ""} className={selectClassName + " w-full sm:w-40"}>
          <option value="">All statuses</option>
          {Object.entries(INQUIRY_STATUS_LABELS).map(([value, label]) => (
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
              <TableHead>Received</TableHead>
              <TableHead>From</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="hidden md:table-cell">Assigned to</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                  {total === 0 && !params.status && !params.type
                    ? "No messages yet. Submissions from the website's Contact and Get Involved forms appear here."
                    : "No inquiries match these filters."}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="whitespace-nowrap text-sm">{format(r.submittedAt, "MMM d, yyyy")}</TableCell>
                  <TableCell>
                    <Link href={`/inquiries/${r.id}`} className="font-medium hover:underline">
                      {r.fullName}
                    </Link>
                    <div className="text-xs text-muted-foreground">{r.organization ?? r.email}</div>
                  </TableCell>
                  <TableCell>{INQUIRY_TYPE_SHORT[r.type]}</TableCell>
                  <TableCell className="hidden md:table-cell">{r.assignedTo?.fullName ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={inquiryStatusVariant(r.status)}>{INQUIRY_STATUS_LABELS[r.status]}</Badge>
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
