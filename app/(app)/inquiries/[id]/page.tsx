import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { requireUser } from "@/lib/auth/current-user";
import { CAN_MANAGE_INQUIRIES } from "@/lib/permissions/roles";
import { getInquiry } from "@/features/inquiries/queries";
import { INQUIRY_STATUS_LABELS, INQUIRY_TYPE_SHORT, inquiryStatusVariant } from "@/features/inquiries/labels";
import { InquiryUpdateForm } from "@/features/inquiries/components/inquiry-update-form";
import { listSupervisorOptions } from "@/features/team/queries";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Inquiry — BFDO Management System" };

export default async function InquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!CAN_MANAGE_INQUIRIES.has(user.role)) notFound();

  const { id } = await params;
  const [inquiry, members] = await Promise.all([getInquiry(id), listSupervisorOptions()]);
  if (!inquiry) notFound();

  return (
    <div className="max-w-4xl space-y-4">
      <div>
        <Link href="/inquiries" className="text-sm text-muted-foreground hover:underline">
          ← All inquiries
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{inquiry.fullName}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Badge variant={inquiryStatusVariant(inquiry.status)}>{INQUIRY_STATUS_LABELS[inquiry.status]}</Badge>
          <span>{INQUIRY_TYPE_SHORT[inquiry.type]}</span>
          <span>· received {format(inquiry.submittedAt, "MMM d, yyyy p")}</span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Message</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{inquiry.message}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-muted-foreground">Email</dt>
                <dd>
                  <a href={`mailto:${inquiry.email}`} className="break-all hover:underline">
                    {inquiry.email}
                  </a>
                </dd>
              </div>
              {inquiry.phone ? (
                <div>
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd>{inquiry.phone}</dd>
                </div>
              ) : null}
              {inquiry.organization ? (
                <div>
                  <dt className="text-muted-foreground">Organisation</dt>
                  <dd>{inquiry.organization}</dd>
                </div>
              ) : null}
              {inquiry.programArea ? (
                <div>
                  <dt className="text-muted-foreground">Program interest</dt>
                  <dd>{inquiry.programArea}</dd>
                </div>
              ) : null}
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Follow-up</CardTitle>
        </CardHeader>
        <CardContent>
          <InquiryUpdateForm key={`${inquiry.status}:${inquiry.assignedToId}:${inquiry.updatedAt.toISOString()}`} inquiry={inquiry} members={members} />
        </CardContent>
      </Card>
    </div>
  );
}
