import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, UserRound } from "lucide-react";

import { setAssessmentStatus } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import {
  getAssessmentById,
  getUserById,
  listRecommendationsForAssessment,
  listVideosForAssessment,
  STATUS_LABELS,
  type AssessmentStatus,
} from "@/lib/db";
import { formatBytes, formatDateTime } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import {
  PortalCard,
  PortalPageHeader,
} from "@/components/portal/portal-shell";
import { StatusBadge } from "@/components/portal/status-badge";
import { ReviewForm } from "@/components/portal/review-form";

export const metadata: Metadata = { title: "Review assessment" };

export default async function AdminAssessmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const assessment = getAssessmentById(Number(id));
  if (!assessment) notFound();

  const employee = getUserById(assessment.user_id);
  const videos = listVideosForAssessment(assessment.id);
  const recommendations = listRecommendationsForAssessment(assessment.id);

  return (
    <>
      <Link
        href="/admin/assessments"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        All assessments
      </Link>

      <PortalPageHeader
        title={`${assessment.type} — ${employee?.name ?? "Unknown employee"}`}
        description={`Scheduled for ${formatDateTime(assessment.scheduled_for)}`}
        action={<StatusBadge status={assessment.status} />}
      />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {/* Videos to review */}
          <PortalCard>
            <h2 className="font-semibold">Submitted videos</h2>
            {videos.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                The employee hasn&apos;t uploaded any videos yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {videos.map((v) => (
                  <li key={v.id} className="rounded-xl border border-border p-3">
                    <video
                      controls
                      preload="metadata"
                      className="aspect-video w-full rounded-lg bg-charcoal"
                      src={`/api/videos/${v.id}`}
                    />
                    <p className="mt-2 text-xs text-muted-foreground">
                      {v.original_name} · {formatBytes(v.size_bytes)} · uploaded{" "}
                      {formatDateTime(v.created_at)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </PortalCard>

          {/* Review */}
          <PortalCard>
            <h2 className="mb-4 font-semibold">Provide recommendation</h2>
            <ReviewForm assessmentId={assessment.id} />
          </PortalCard>

          {/* Past recommendations */}
          {recommendations.length > 0 && (
            <PortalCard>
              <h2 className="font-semibold">Sent recommendations</h2>
              <ul className="mt-4 space-y-4">
                {recommendations.map((r) => (
                  <li key={r.id} className="rounded-lg bg-muted/50 p-4">
                    <p className="text-sm whitespace-pre-line">{r.body}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {r.author_name} · {formatDateTime(r.created_at)}
                    </p>
                  </li>
                ))}
              </ul>
            </PortalCard>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <PortalCard>
            <h2 className="flex items-center gap-2 font-semibold">
              <UserRound className="size-4 text-primary" />
              Employee
            </h2>
            {employee && (
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Name</dt>
                  <dd className="mt-0.5 font-medium">
                    <Link
                      href={`/admin/employees/${employee.id}`}
                      className="hover:text-primary hover:underline"
                    >
                      {employee.name}
                    </Link>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Email</dt>
                  <dd className="mt-0.5">{employee.email}</dd>
                </div>
                {employee.job_title && (
                  <div>
                    <dt className="text-muted-foreground">Job title</dt>
                    <dd className="mt-0.5">{employee.job_title}</dd>
                  </div>
                )}
                {employee.department && (
                  <div>
                    <dt className="text-muted-foreground">Department</dt>
                    <dd className="mt-0.5">{employee.department}</dd>
                  </div>
                )}
                {assessment.notes && (
                  <div>
                    <dt className="text-muted-foreground">Employee notes</dt>
                    <dd className="mt-0.5 whitespace-pre-line">{assessment.notes}</dd>
                  </div>
                )}
                {assessment.score !== null && (
                  <div>
                    <dt className="text-muted-foreground">Movement quality score</dt>
                    <dd className="mt-0.5 text-lg font-bold text-primary">
                      {assessment.score}/100
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </PortalCard>

          <PortalCard>
            <h2 className="font-semibold">Update status</h2>
            <form action={setAssessmentStatus} className="mt-4 flex gap-2">
              <input type="hidden" name="assessmentId" value={assessment.id} />
              <select
                name="status"
                defaultValue={assessment.status}
                className={fieldClass}
                aria-label="Assessment status"
              >
                {(Object.keys(STATUS_LABELS) as AssessmentStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}
              >
                Save
              </button>
            </form>
          </PortalCard>
        </div>
      </div>
    </>
  );
}
