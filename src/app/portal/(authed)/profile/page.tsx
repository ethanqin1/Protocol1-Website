import type { Metadata } from "next";

import { requireUser } from "@/lib/auth";
import {
  PortalCard,
  PortalPageHeader,
} from "@/components/portal/portal-shell";
import { PasswordForm, ProfileForm } from "@/components/portal/profile-forms";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireUser();

  return (
    <div className="mx-auto max-w-xl">
      <PortalPageHeader
        title="Your profile"
        description={`Signed in as ${user.email}`}
      />
      <div className="space-y-6">
        <PortalCard>
          <h2 className="mb-4 font-semibold">Personal details</h2>
          <ProfileForm
            defaults={{
              name: user.name,
              jobTitle: user.job_title,
              department: user.department,
              phone: user.phone,
            }}
          />
        </PortalCard>
        <PortalCard>
          <h2 className="mb-4 font-semibold">Password</h2>
          <PasswordForm />
        </PortalCard>
      </div>
    </div>
  );
}
