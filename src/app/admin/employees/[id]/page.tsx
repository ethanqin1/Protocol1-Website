import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight } from "lucide-react";

import { requireAdmin } from "@/lib/auth";
import { getUserById, listAssessmentsForUser } from "@/lib/db";
import { formatDate, formatDateTime } from "@/lib/format";
import {
  PortalCard,
  PortalPageHeader,
} from "@/components/portal/portal-shell";
import { StatusBadge } from "@/components/portal/status-badge";

export const metadata: Metadata = { title: "Employee record" };

export default async function AdminEmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const employee = getUserById(Number(id));
  if (!employee || employee.role !== "employee") notFound();

  const assessments = listAssessmentsForUser(employee.id);

  return (
    <>
      <Link
        href="/admin/employees"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        All employees
      </Link>

      <PortalPageHeader
        title={employee.name}
        description={`Enrolled ${formatDate(employee.created_at)}`}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <PortalCard className="h-fit">
          <h2 className="font-semibold">Record</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="mt-0.5">{employee.email}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Job title</dt>
              <dd className="mt-0.5">{employee.job_title || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Department</dt>
              <dd className="mt-0.5">{employee.department || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Phone</dt>
              <dd className="mt-0.5">{employee.phone || "—"}</dd>
            </div>
          </dl>
        </PortalCard>

        <PortalCard>
          <h2 className="font-semibold">Assessment history</h2>
          {assessments.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              No assessments scheduled yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {assessments.map((a) => (
                <li key={a.id}>
                  <Link
                    href={`/admin/assessments/${a.id}`}
                    className="flex items-center gap-3 py-3 hover:text-primary"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{a.type}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDateTime(a.scheduled_for)}
                        {a.score !== null && ` · score ${a.score}/100`}
                      </p>
                    </div>
                    <StatusBadge status={a.status} />
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </PortalCard>
      </div>
    </>
  );
}
