import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus, ClipboardList, TrendingUp, Video } from "lucide-react";

import { requireUser } from "@/lib/auth";
import {
  listAssessmentsForUser,
  listRecentRecommendationsForUser,
} from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  PortalCard,
  PortalPageHeader,
} from "@/components/portal/portal-shell";
import { StatusBadge } from "@/components/portal/status-badge";

export const metadata: Metadata = { title: "Dashboard" };

const quickActions = [
  {
    icon: CalendarPlus,
    title: "Schedule an assessment",
    body: "Book a movement screen or follow-up.",
    href: "/portal/assessments/new",
  },
  {
    icon: Video,
    title: "Upload a video",
    body: "Submit movement videos for review.",
    href: "/portal/assessments",
  },
  {
    icon: TrendingUp,
    title: "Track your progress",
    body: "See scores and recommendations over time.",
    href: "/portal/progress",
  },
];

export default async function DashboardPage() {
  const user = await requireUser();
  const assessments = listAssessmentsForUser(user.id);
  const upcoming = assessments.filter((a) => a.status !== "completed");
  const recommendations = listRecentRecommendationsForUser(user.id, 3);
  const firstName = user.name.split(" ")[0];

  return (
    <>
      <PortalPageHeader
        title={`Welcome back, ${firstName}`}
        description="Here's where your assessments and recommendations stand."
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

      {/* Quick actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        {quickActions.map(({ icon: Icon, title, body, href }) => (
          <Link
            key={title}
            href={href}
            className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/40"
          >
            <div className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
              <Icon className="size-5" />
            </div>
            <h2 className="mt-3 font-semibold group-hover:text-primary">{title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{body}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Open assessments */}
        <PortalCard>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Open assessments</h2>
            <Link
              href="/portal/assessments"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <ClipboardList className="size-4" />
              Nothing scheduled — book your next assessment to get started.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {upcoming.slice(0, 4).map((a) => (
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

        {/* Latest recommendations */}
        <PortalCard>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Latest recommendations</h2>
            <Link
              href="/portal/progress"
              className="text-sm font-medium text-primary hover:underline"
            >
              View progress
            </Link>
          </div>
          {recommendations.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Recommendations from your care team will appear here after your
              first assessment is reviewed.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {recommendations.map((r) => (
                <li key={r.id} className="rounded-lg bg-muted/50 p-3">
                  <p className="text-sm">{r.body}</p>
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
