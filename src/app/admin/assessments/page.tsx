import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { requireAdmin } from "@/lib/auth";
import { listAllAssessments } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import {
  PortalCard,
  PortalPageHeader,
} from "@/components/portal/portal-shell";
import { StatusBadge } from "@/components/portal/status-badge";

export const metadata: Metadata = { title: "All assessments" };

export default async function AdminAssessmentsPage() {
  await requireAdmin();
  const assessments = listAllAssessments();

  return (
    <>
      <PortalPageHeader
        title="Assessments"
        description="Every scheduled, submitted, and completed assessment across the workforce."
      />

      {assessments.length === 0 ? (
        <PortalCard>
          <p className="text-sm text-muted-foreground">
            No assessments yet — they&apos;ll appear as employees schedule them.
          </p>
        </PortalCard>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <ul className="divide-y divide-border">
            {assessments.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/admin/assessments/${a.id}`}
                  className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-muted/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      {a.employee_name}
                      <span className="ml-2 text-sm font-normal text-muted-foreground">
                        {a.employee_email}
                      </span>
                    </p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {a.type} · {formatDateTime(a.scheduled_for)} ·{" "}
                      {a.video_count} {a.video_count === 1 ? "video" : "videos"}
                      {a.score !== null && ` · score ${a.score}/100`}
                    </p>
                  </div>
                  <StatusBadge status={a.status} />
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
