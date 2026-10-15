import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { requireAdmin } from "@/lib/auth";
import { listAllAssessments, listEmployees } from "@/lib/db";
import { formatDate } from "@/lib/format";
import {
  PortalCard,
  PortalPageHeader,
} from "@/components/portal/portal-shell";

export const metadata: Metadata = { title: "Employees" };

export default async function AdminEmployeesPage() {
  await requireAdmin();
  const employees = listEmployees();
  const assessments = listAllAssessments();
  const countsByUser = new Map<number, number>();
  for (const a of assessments) {
    countsByUser.set(a.user_id, (countsByUser.get(a.user_id) ?? 0) + 1);
  }

  return (
    <>
      <PortalPageHeader
        title="Employees"
        description="Everyone enrolled in the assessment program."
      />

      {employees.length === 0 ? (
        <PortalCard>
          <p className="text-sm text-muted-foreground">
            No employees have registered yet.
          </p>
        </PortalCard>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <ul className="divide-y divide-border">
            {employees.map((e) => (
              <li key={e.id}>
                <Link
                  href={`/admin/employees/${e.id}`}
                  className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-muted/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{e.name}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {e.email}
                      {e.job_title && ` · ${e.job_title}`}
                      {e.department && ` · ${e.department}`}
                    </p>
                  </div>
                  <div className="text-right text-sm text-muted-foreground">
                    <p>
                      {countsByUser.get(e.id) ?? 0}{" "}
                      {(countsByUser.get(e.id) ?? 0) === 1
                        ? "assessment"
                        : "assessments"}
                    </p>
                    <p className="text-xs">joined {formatDate(e.created_at)}</p>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
