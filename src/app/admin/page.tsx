import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ClipboardCheck, Inbox, Users, Video } from "lucide-react";

import { requireAdmin } from "@/lib/auth";
import { listAllAssessments, listDemoRequests, listEmployees } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import {
  PortalCard,
  PortalPageHeader,
} from "@/components/portal/portal-shell";
import { StatusBadge } from "@/components/portal/status-badge";

export const metadata: Metadata = { title: "Admin overview" };

export default async function AdminOverviewPage() {
  await requireAdmin();
  const assessments = listAllAssessments();
  const employees = listEmployees();
  const leads = listDemoRequests();

  const queue = assessments.filter(
    (a) => a.status === "video_submitted" || a.status === "under_review"
  );
  const stats = [
    {
      icon: Users,
      label: "Enrolled employees",
      value: employees.length,
      href: "/admin/employees",
    },
    {
      icon: Video,
      label: "Awaiting review",
      value: queue.length,
      href: "/admin/assessments",
    },
    {
      icon: ClipboardCheck,
      label: "Completed assessments",
      value: assessments.filter((a) => a.status === "completed").length,
      href: "/admin/assessments",
    },
    {
      icon: Inbox,
      label: "New demo requests",
      value: leads.filter((l) => l.status === "new").length,
      href: "/admin/leads",
    },
  ];

  return (
    <>
      <PortalPageHeader
        title="Overview"
        description="Assessment activity and lead pipeline at a glance."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ icon: Icon, label, value, href }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/40"
          >
            <div className="flex items-center justify-between">
              <div className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-5" />
              </div>
              <span className="text-3xl font-bold">{value}</span>
            </div>
            <p className="mt-3 text-sm font-medium text-muted-foreground group-hover:text-primary">
              {label}
            </p>
          </Link>
        ))}
      </div>

      <PortalCard className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Review queue</h2>
          <Link
            href="/admin/assessments"
            className="text-sm font-medium text-primary hover:underline"
          >
            All assessments
          </Link>
        </div>
        {queue.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            Nothing waiting for review — new video submissions will land here.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {queue.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/admin/assessments/${a.id}`}
                  className="flex items-center gap-4 py-3 hover:text-primary"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">
                      {a.employee_name}
                      <span className="ml-2 font-normal text-muted-foreground">
                        {a.type}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatDateTime(a.scheduled_for)} · {a.video_count}{" "}
                      {a.video_count === 1 ? "video" : "videos"}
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
    </>
  );
}
