import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarClock, MessageSquareText } from "lucide-react";

import { cancelAssessment } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import {
  getAssessmentById,
  listRecommendationsForAssessment,
  listVideosForAssessment,
} from "@/lib/db";
import { formatBytes, formatDateTime } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  PortalCard,
  PortalPageHeader,
} from "@/components/portal/portal-shell";
import { StatusBadge } from "@/components/portal/status-badge";
import { UploadForm } from "@/components/portal/assessment-forms";

export const metadata: Metadata = { title: "Assessment details" };

export default async function AssessmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const assessment = getAssessmentById(Number(id));
  if (!assessment || assessment.user_id !== user.id) notFound();

  const videos = listVideosForAssessment(assessment.id);
  const recommendations = listRecommendationsForAssessment(assessment.id);

  return (
    <>
      <Link
        href="/portal/assessments"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        All assessments
      </Link>

      <PortalPageHeader
        title={assessment.type}
        description={`Scheduled for ${formatDateTime(assessment.scheduled_for)}`}
        action={<StatusBadge status={assessment.status} />}
      />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {/* Videos */}
          <PortalCard>
            <h2 className="font-semibold">Movement videos</h2>
            {videos.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No videos uploaded yet. Your care team can start the review as
                soon as your first video is in.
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

            {assessment.status !== "completed" && (
              <div className="mt-6 border-t border-border pt-6">
                <h3 className="mb-3 text-sm font-semibold">Upload a video</h3>
                <UploadForm assessmentId={assessment.id} />
              </div>
            )}
          </PortalCard>

          {/* Recommendations */}
          <PortalCard>
            <h2 className="flex items-center gap-2 font-semibold">
              <MessageSquareText className="size-4 text-primary" />
              Recommendations from your care team
            </h2>
            {recommendations.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Feedback will appear here once your videos have been reviewed.
              </p>
            ) : (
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
            )}
          </PortalCard>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <PortalCard>
            <h2 className="flex items-center gap-2 font-semibold">
              <CalendarClock className="size-4 text-primary" />
              Details
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Scheduled for</dt>
                <dd className="mt-0.5 font-medium">
                  {formatDateTime(assessment.scheduled_for)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Requested</dt>
                <dd className="mt-0.5 font-medium">
                  {formatDateTime(assessment.created_at)}
                </dd>
              </div>
              {assessment.score !== null && (
                <div>
                  <dt className="text-muted-foreground">Movement quality score</dt>
                  <dd className="mt-0.5 text-lg font-bold text-primary">
                    {assessment.score}/100
                  </dd>
                </div>
              )}
              {assessment.notes && (
                <div>
                  <dt className="text-muted-foreground">Your notes</dt>
                  <dd className="mt-0.5 whitespace-pre-line">{assessment.notes}</dd>
                </div>
              )}
            </dl>
          </PortalCard>

          {assessment.status === "scheduled" && (
            <PortalCard>
              <h2 className="font-semibold">Need to reschedule?</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Cancel this assessment and book a new time that works for you.
              </p>
              <form action={cancelAssessment} className="mt-4">
                <input type="hidden" name="assessmentId" value={assessment.id} />
                <button
                  type="submit"
                  className={cn(buttonVariants({ variant: "destructive" }))}
                >
                  Cancel assessment
                </button>
              </form>
            </PortalCard>
          )}
        </div>
      </div>
    </>
  );
}
