import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { requireUser } from "@/lib/auth/current-user";
import { getUserDetail } from "@/features/team/queries";
import {
  archiveTeamMember,
  deactivateTeamMember,
  reactivateTeamMember,
} from "@/features/team/actions";
import { ResetPasswordForm } from "@/features/team/components/reset-password-form";
import { CAN_MANAGE_USERS } from "@/lib/permissions/roles";
import {
  MEMBER_CATEGORY_LABELS,
  MEMBER_CHANGE_LABELS,
  ROLE_LABELS,
  USER_STATUS_LABELS,
  statusBadgeVariant,
} from "@/lib/members/labels";
import { ConfirmActionButton } from "@/components/confirm-action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children ?? "—"}</dd>
    </>
  );
}

function TextBlock({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <div className="space-y-1">
      <h3 className="text-sm font-medium">{label}</h3>
      <p className="whitespace-pre-wrap text-sm text-muted-foreground">{value}</p>
    </div>
  );
}

export default async function MemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const currentUser = await requireUser();
  if (!CAN_MANAGE_USERS.has(currentUser.role)) notFound();

  const { id } = await params;
  const member = await getUserDetail(id);
  if (!member) notFound();

  const isSelf = member.id === currentUser.id;
  const profile = member.profile;
  const hasSkills =
    profile?.skills || profile?.qualifications || profile?.areasOfInterest || profile?.responsibilities;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-sm font-semibold text-primary">{member.bfdoId}</p>
          <h1 className="text-2xl font-semibold tracking-tight">{member.fullName}</h1>
          <p className="text-sm text-muted-foreground">{member.email}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge variant={statusBadgeVariant(member.status)}>{USER_STATUS_LABELS[member.status]}</Badge>
            {member.category ? <Badge variant="secondary">{MEMBER_CATEGORY_LABELS[member.category]}</Badge> : null}
            {member.position ? <span className="text-sm text-muted-foreground">{member.position.title}</span> : null}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" nativeButton={false} render={<Link href={`/team/${member.id}/edit`} />}>
            Edit
          </Button>
          {!isSelf && member.status === "ACTIVE" ? (
            <ConfirmActionButton
              action={deactivateTeamMember.bind(null, member.id)}
              label="Suspend"
              title={`Suspend ${member.fullName}?`}
              description="They will be signed out everywhere and can't sign in until reactivated. Nothing is deleted."
            />
          ) : null}
          {!isSelf && (member.status === "DEACTIVATED" || member.status === "ARCHIVED" || member.status === "INVITED") ? (
            <ConfirmActionButton
              action={reactivateTeamMember.bind(null, member.id)}
              label="Reactivate"
              variant="outline"
              title={`Reactivate ${member.fullName}?`}
              description="They will be able to sign in again with their existing password."
            />
          ) : null}
          {!isSelf && member.status !== "ARCHIVED" ? (
            <ConfirmActionButton
              action={archiveTeamMember.bind(null, member.id)}
              label="Archive"
              title={`Archive ${member.fullName} as a former member?`}
              description={`They will be signed out and can't sign in. Their BFDO ID (${member.bfdoId}), profile and full history are kept permanently, and they can be reactivated later.`}
            />
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[minmax(8rem,auto)_1fr] gap-x-4 gap-y-2 text-sm">
              <Detail label="Department">{member.department?.name}</Detail>
              <Detail label="Position">{member.position?.title}</Detail>
              <Detail label="Supervisor">
                {member.supervisor ? (
                  <Link href={`/team/${member.supervisor.id}`} className="hover:underline">
                    {member.supervisor.fullName}
                  </Link>
                ) : null}
              </Detail>
              <Detail label="System role">{ROLE_LABELS[member.role]}</Detail>
              <Detail label="Phone">{member.phone}</Detail>
              <Detail label="Location">{member.location}</Detail>
              <Detail label="Joined BFDO">{member.joinedAt ? format(member.joinedAt, "MMM d, yyyy") : null}</Detail>
              <Detail label="Account created">{format(member.createdAt, "MMM d, yyyy")}</Detail>
              <Detail label="Last sign-in">
                {member.lastLoginAt ? format(member.lastLoginAt, "MMM d, yyyy p") : "Never"}
              </Detail>
              {member.archivedAt ? <Detail label="Archived">{format(member.archivedAt, "MMM d, yyyy")}</Detail> : null}
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Emergency contact</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            {profile?.emergencyContactName ? (
              <div className="space-y-1">
                <p className="font-medium">{profile.emergencyContactName}</p>
                {profile.emergencyContactRelationship ? (
                  <p className="text-muted-foreground">{profile.emergencyContactRelationship}</p>
                ) : null}
                {profile.emergencyContactPhone ? <p>{profile.emergencyContactPhone}</p> : null}
              </div>
            ) : (
              <p className="text-muted-foreground">Not recorded.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Skills and responsibilities</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {hasSkills ? (
              <>
                <TextBlock label="Skills" value={profile?.skills} />
                <TextBlock label="Qualifications" value={profile?.qualifications} />
                <TextBlock label="Areas of interest" value={profile?.areasOfInterest} />
                <TextBlock label="Assigned responsibilities" value={profile?.responsibilities} />
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Nothing recorded yet. Use Edit to add skills and responsibilities.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Projects</CardTitle>
          </CardHeader>
          <CardContent>
            {member.projectMemberships.length === 0 ? (
              <p className="text-sm text-muted-foreground">Not assigned to any project yet. Add members from a project&apos;s page.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {member.projectMemberships.map(({ project, roleInProject }) => (
                  <li key={project.id} className="flex items-center justify-between gap-2">
                    <Link href={`/projects/${project.id}`} className="hover:underline">
                      {project.title} <span className="text-muted-foreground">({project.referenceCode})</span>
                    </Link>
                    <span className="text-xs text-muted-foreground">{roleInProject.toLowerCase()}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {member.supervisees.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Supervises</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-wrap gap-2 text-sm">
              {member.supervisees.map((s) => (
                <li key={s.id}>
                  <Link href={`/team/${s.id}`} className="rounded-md border px-2 py-1 hover:bg-muted">
                    {s.fullName} <span className="font-mono text-xs text-muted-foreground">{s.bfdoId}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
        </CardHeader>
        <CardContent>
          {member.memberHistory.length === 0 ? (
            <p className="text-sm text-muted-foreground">No changes recorded yet.</p>
          ) : (
            <ol className="space-y-3 border-l pl-4 text-sm">
              {member.memberHistory.map((h) => (
                <li key={h.id}>
                  <p>
                    <span className="font-medium">{MEMBER_CHANGE_LABELS[h.changeType]}</span>
                    {h.changeType === "JOINED" ? (
                      <> as {h.toValue}</>
                    ) : (
                      <>
                        : {h.fromValue ?? "none"} → {h.toValue ?? "none"}
                      </>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {format(h.effectiveAt, "MMM d, yyyy p")}
                    {h.changedBy ? ` · by ${h.changedBy.fullName}` : ""}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>

      {profile?.adminNotes ? (
        <Card>
          <CardHeader>
            <CardTitle>Administrator notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">{profile.adminNotes}</p>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Reset password</CardTitle>
        </CardHeader>
        <CardContent>
          <ResetPasswordForm userId={member.id} />
        </CardContent>
      </Card>
    </div>
  );
}
