import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus, ChevronRight, Video } from "lucide-react";

import { requireUser } from "@/lib/auth";
import { listAssessmentsForUser, listVideosForAssessment } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  PortalCard,
  PortalPageHeader,
} from "@/components/portal/portal-shell";
import { StatusBadge } from "@/components/portal/status-badge";

export const metadata: Metadata = { title: "Assessments" };

export default async function AssessmentsPage() {
  const user = await requireUser();
  const assessments = listAssessmentsForUser(user.id);

  return (
    <>
      <PortalPageHeader
        title="Your assessments"
        description="Schedule assessments, upload movement videos, and follow their review status."
        action={
          <Link
            href="/portal/assessments/new"
            className={cn(buttonVariants({ size: "lg" }))}
          >
            <CalendarPlus data-icon="inline-start" />
            Schedule Assessment
          </Link>
        }
      />

      {assessments.length === 0 ? (
        <PortalCard className="text-center">
          <p className="text-sm text-muted-foreground">
            You haven&apos;t scheduled any assessments yet.
          </p>
          <Link
            href="/portal/assessments/new"
            className={cn(buttonVariants({ size: "lg" }), "mt-4")}
          >
            Schedule your first assessment
          </Link>
        </PortalCard>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <ul className="divide-y divide-border">
            {assessments.map((a) => {
              const videoCount = listVideosForAssessment(a.id).length;
              return (
                <li key={a.id}>
                  <Link
                    href={`/portal/assessments/${a.id}`}
                    className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-muted/50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{a.type}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                        <span>{formatDateTime(a.scheduled_for)}</span>
                        <span className="inline-flex items-center gap-1">
                          <Video className="size-3.5" />
                          {videoCount} {videoCount === 1 ? "video" : "videos"}
                        </span>
                      </p>
                    </div>
                    <StatusBadge status={a.status} />
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}
