import type { Metadata } from "next";
import { CheckCircle2, Undo2 } from "lucide-react";

import { markLeadContacted } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { listDemoRequests } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  PortalCard,
  PortalPageHeader,
} from "@/components/portal/portal-shell";

export const metadata: Metadata = { title: "Demo requests" };

export default async function AdminLeadsPage() {
  await requireAdmin();
  const leads = listDemoRequests();

  return (
    <>
      <PortalPageHeader
        title="Demo requests"
        description="Leads submitted through the marketing site's Request a Demo form."
      />

      {leads.length === 0 ? (
        <PortalCard>
          <p className="text-sm text-muted-foreground">
            No demo requests yet — submissions from the contact page will
            appear here.
          </p>
        </PortalCard>
      ) : (
        <div className="space-y-4">
          {leads.map((lead) => (
            <PortalCard key={lead.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    {lead.first_name} {lead.last_name}
                    <span className="ml-2 text-sm font-normal text-muted-foreground">
                      {lead.company}
                      {lead.employees && ` · ${lead.employees} employees`}
                    </span>
                  </p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    <a
                      href={`mailto:${lead.email}`}
                      className="text-primary hover:underline"
                    >
                      {lead.email}
                    </a>{" "}
                    · {formatDateTime(lead.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {lead.status === "contacted" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="size-3.5" />
                      Contacted
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-[var(--accent-orange)]/10 px-2.5 py-0.5 text-xs font-medium text-[var(--accent-orange)]">
                      New
                    </span>
                  )}
                  <form action={markLeadContacted}>
                    <input type="hidden" name="leadId" value={lead.id} />
                    <input
                      type="hidden"
                      name="contacted"
                      value={lead.status === "contacted" ? "false" : "true"}
                    />
                    <button
                      type="submit"
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                    >
                      {lead.status === "contacted" ? (
                        <>
                          <Undo2 data-icon="inline-start" />
                          Mark new
                        </>
                      ) : (
                        <>
                          <CheckCircle2 data-icon="inline-start" />
                          Mark contacted
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
              {lead.message && (
                <p className="mt-3 rounded-lg bg-muted/50 p-3 text-sm whitespace-pre-line">
                  {lead.message}
                </p>
              )}
            </PortalCard>
          ))}
        </div>
      )}
    </>
  );
}
