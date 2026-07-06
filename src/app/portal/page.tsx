import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";

import { Logo } from "@/components/logo";
import { LoginForm } from "@/components/portal/auth-forms";

export const metadata: Metadata = {
  title: "Employee Portal Login",
  description:
    "Sign in to schedule assessments, upload movement videos, access programs, and track your progress.",
};

export default function PortalPage() {
  return (
    <section className="bg-muted/30">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col justify-center px-4 py-16 sm:px-6">
        {/* Login card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex flex-col items-center text-center">
            <Logo />
            <h1 className="mt-6 text-2xl font-bold">Employee Portal</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Sign in to access your assessments and progress.
            </p>
          </div>

          <LoginForm />

          <p className="mt-6 text-center text-sm text-muted-foreground">
            First time here?{" "}
            <Link href="/portal/register" className="font-medium text-primary hover:underline">
              Create your account
            </Link>
          </p>
        </div>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="size-3.5" />
          Your session is private and your videos are only visible to your care team.
        </p>
      </div>
    </section>
  );
}
