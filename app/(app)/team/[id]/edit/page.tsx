import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/current-user";
import {
  getUserDetail,
  listDepartments,
  listPositionOptions,
  listSupervisorOptions,
} from "@/features/team/queries";
import { UserForm } from "@/features/team/components/user-form";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/app-shell/page-header";
import { CAN_MANAGE_USERS } from "@/lib/permissions/roles";

export const metadata = { title: "Edit member — BFDO Management System" };

export default async function EditMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const currentUser = await requireUser();
  if (!CAN_MANAGE_USERS.has(currentUser.role)) notFound();

  const { id } = await params;
  const [member, departments, positions, supervisors] = await Promise.all([
    getUserDetail(id),
    listDepartments(),
    listPositionOptions(),
    listSupervisorOptions(),
  ]);
  if (!member) notFound();

  return (
    <div className="max-w-3xl space-y-4">
      <PageHeader title={`Edit ${member.fullName}`} description={`BFDO ID ${member.bfdoId} never changes.`} />
      <Card>
        <CardContent className="pt-6">
          <UserForm
            mode="edit"
            targetUser={member}
            departments={departments}
            positions={positions}
            supervisors={supervisors}
          />
        </CardContent>
      </Card>
    </div>
  );
}
