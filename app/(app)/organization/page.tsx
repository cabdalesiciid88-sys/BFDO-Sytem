import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/current-user";
import { CAN_MANAGE_USERS } from "@/lib/permissions/roles";
import { listDepartmentsWithCounts, listPositionsWithCounts } from "@/features/organization/queries";
import { deleteDepartment, setPositionActive } from "@/features/organization/actions";
import { DepartmentForm, PositionForm } from "@/features/organization/components/structure-forms";
import { PageHeader } from "@/components/app-shell/page-header";
import { ConfirmActionButton } from "@/components/confirm-action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Organization structure — BFDO Management System" };

export default async function OrganizationPage({
  searchParams,
}: {
  searchParams: Promise<{ editDepartment?: string; editPosition?: string }>;
}) {
  const user = await requireUser();
  if (!CAN_MANAGE_USERS.has(user.role)) notFound();

  const params = await searchParams;
  const [departments, positions] = await Promise.all([listDepartmentsWithCounts(), listPositionsWithCounts()]);
  const departmentOptions = departments.map((d) => ({ id: d.id, name: d.name }));

  return (
    <div className="space-y-4">
      <PageHeader
        title="Organization structure"
        description="Departments and positions used across member profiles. Renaming here updates everywhere; member history keeps the old names."
      />

      <Card>
        <CardHeader>
          <CardTitle>Departments</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <DepartmentForm />
          {departments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No departments yet. Add your first one above, for example &quot;Education&quot;.</p>
          ) : (
            <ul className="divide-y rounded-lg border">
              {departments.map((d) => (
                <li key={d.id} className="space-y-3 p-3">
                  {params.editDepartment === d.id ? (
                    <>
                      <DepartmentForm key={d.id + d.name} department={d} />
                      <Button size="sm" variant="ghost" nativeButton={false} render={<Link href="/organization" />}>
                        Done
                      </Button>
                    </>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-medium">{d.name}</p>
                        <p className="text-xs text-muted-foreground">
                          <Link href={`/team?departmentId=${d.id}`} className="hover:underline">
                            {d._count.users} member{d._count.users === 1 ? "" : "s"}
                          </Link>
                          {" · "}
                          {d._count.positions} position{d._count.positions === 1 ? "" : "s"}
                          {d.description ? ` · ${d.description}` : ""}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" nativeButton={false} render={<Link href={`/organization?editDepartment=${d.id}`} />}>
                          Rename
                        </Button>
                        {d._count.users === 0 && d._count.positions === 0 ? (
                          <ConfirmActionButton
                            action={deleteDepartment.bind(null, d.id)}
                            label="Delete"
                            title={`Delete ${d.name}?`}
                            description="This department has no members or positions, so nothing else is affected."
                          />
                        ) : null}
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Positions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <PositionForm departments={departmentOptions} />
          {positions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No positions yet. Add one above, for example &quot;Education Project Assistant&quot;.</p>
          ) : (
            <ul className="divide-y rounded-lg border">
              {positions.map((p) => (
                <li key={p.id} className="space-y-3 p-3">
                  {params.editPosition === p.id ? (
                    <>
                      <PositionForm key={p.id + p.title} departments={departmentOptions} position={p} />
                      <Button size="sm" variant="ghost" nativeButton={false} render={<Link href="/organization" />}>
                        Done
                      </Button>
                    </>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="flex items-center gap-2 font-medium">
                          {p.title}
                          {!p.isActive ? <Badge variant="outline">Retired</Badge> : null}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {p.department?.name ?? "Organization-wide"} · {p._count.users} member
                          {p._count.users === 1 ? "" : "s"}
                          {p.description ? ` · ${p.description}` : ""}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" nativeButton={false} render={<Link href={`/organization?editPosition=${p.id}`} />}>
                          Edit
                        </Button>
                        {p.isActive ? (
                          <ConfirmActionButton
                            action={setPositionActive.bind(null, p.id, false)}
                            label="Retire"
                            variant="outline"
                            title={`Retire ${p.title}?`}
                            description="It will no longer be offered when registering or editing members. Members who already hold it keep it."
                          />
                        ) : (
                          <form action={setPositionActive.bind(null, p.id, true)}>
                            <Button size="sm" variant="outline" type="submit">
                              Restore
                            </Button>
                          </form>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
