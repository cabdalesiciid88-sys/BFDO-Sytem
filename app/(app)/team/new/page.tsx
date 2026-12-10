import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/current-user";
import { listDepartments, listPositionOptions, listSupervisorOptions } from "@/features/team/queries";
import { UserForm } from "@/features/team/components/user-form";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/app-shell/page-header";
import { CAN_MANAGE_USERS } from "@/lib/permissions/roles";

export const metadata = { title: "Register member — BFDO Management System" };

export default async function NewMemberPage() {
  const user = await requireUser();
  if (!CAN_MANAGE_USERS.has(user.role)) notFound();

  const [departments, positions, supervisors] = await Promise.all([
    listDepartments(),
    listPositionOptions(),
    listSupervisorOptions(),
  ]);

  return (
    <div className="max-w-3xl space-y-4">
      <PageHeader
        title="Register member"
        description="Staff, volunteers, interns, consultants and temporary workers all get one permanent BFDO ID."
      />
      <Card>
        <CardContent className="pt-6">
          <UserForm mode="create" departments={departments} positions={positions} supervisors={supervisors} />
        </CardContent>
      </Card>
    </div>
  );
}
