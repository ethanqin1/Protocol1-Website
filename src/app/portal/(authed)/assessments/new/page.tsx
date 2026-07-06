import type { Metadata } from "next";

import { requireUser } from "@/lib/auth";
import {
  PortalCard,
  PortalPageHeader,
} from "@/components/portal/portal-shell";
import { ScheduleForm } from "@/components/portal/assessment-forms";

export const metadata: Metadata = { title: "Schedule an assessment" };

export default async function NewAssessmentPage() {
  await requireUser();

  return (
    <div className="mx-auto max-w-xl">
      <PortalPageHeader
        title="Schedule an assessment"
        description="Pick a type and time — after scheduling you can upload movement videos for your care team to review."
      />
      <PortalCard>
        <ScheduleForm />
      </PortalCard>
    </div>
  );
}
