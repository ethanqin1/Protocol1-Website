import type { Metadata } from "next";
import Link from "next/link";
import { TrendingUp } from "lucide-react";

import { requireUser } from "@/lib/auth";
import {
  listAssessmentsForUser,
  listRecentRecommendationsForUser,
} from "@/lib/db";
import { formatDate, formatDateTime } from "@/lib/format";
import {
  PortalCard,
  PortalPageHeader,
} from "@/components/portal/portal-shell";
import { StatusBadge } from "@/components/portal/status-badge";

export const metadata: Metadata = { title: "Progress" };

export default async function ProgressPage() {
  const user = await requireUser();
  const assessments = listAssessmentsForUser(user.id);
  const scored = assessments
    .filter((a) => a.status === "completed" && a.score !== null)
    .sort((a, b) => a.scheduled_for.localeCompare(b.scheduled_for));
  const completed = assessments.filter((a) => a.status === "completed");
  const recommendations = listRecentRecommendationsForUser(user.id, 10);

  return (
    <>
      <PortalPageHeader
        title="Your progress"
        description="Movement quality scores and recommendations from your completed assessments."
      />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {/* Score history */}
          <PortalCard>
            <h2 className="flex items-center gap-2 font-semibold">
              <TrendingUp className="size-4 text-primary" />
              Movement quality over time
            </h2>
            {scored.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Scores appear here after your care team completes a review.{" "}
                <Link href="/portal/assessments/new" className="font-medium text-primary hover:underline">
                  Schedule an assessment
                </Link>{" "}
                to get your baseline.
              </p>
            ) : (
              <div className="mt-6 space-y-4">
                {scored.map((a) => (
                  <div key={a.id}>
                    <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                      <span className="truncate font-medium">
                        {a.type}
                        <span className="ml-2 font-normal text-muted-foreground">
                          {formatDate(a.scheduled_for)}
                        </span>
                      </span>
                      <span className="font-semibold text-primary">
                        {a.score}/100
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${a.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </PortalCard>

          {/* Completed assessments */}
          <PortalCard>
            <h2 className="font-semibold">Completed assessments</h2>
            {completed.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No completed assessments yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {completed.map((a) => (
                  <li key={a.id}>
                    <Link
                      href={`/portal/assessments/${a.id}`}
                      className="flex items-center justify-between gap-3 py-3 hover:text-primary"
                    >
                      <div>
                        <p className="text-sm font-medium">{a.type}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDateTime(a.scheduled_for)}
                        </p>
                      </div>
                      <StatusBadge status={a.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </PortalCard>
        </div>

        {/* Recommendation history */}
        <PortalCard className="h-fit">
          <h2 className="font-semibold">Recommendation history</h2>
          {recommendations.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Your care team&apos;s recommendations will collect here.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {recommendations.map((r) => (
                <li key={r.id} className="rounded-lg bg-muted/50 p-3">
                  <p className="text-sm whitespace-pre-line">{r.body}</p>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {r.author_name} · {r.assessment_type} ·{" "}
                    {formatDateTime(r.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </PortalCard>
      </div>
    </>
  );
}
