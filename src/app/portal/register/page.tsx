import type { Metadata } from "next";
import Link from "next/link";

import { Logo } from "@/components/logo";
import { RegisterForm } from "@/components/portal/auth-forms";

export const metadata: Metadata = {
  title: "Create your account",
  description:
    "Create your employee portal account to schedule assessments, upload movement videos, and track your progress.",
};

export default function RegisterPage() {
  return (
    <section className="bg-muted/30">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col justify-center px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex flex-col items-center text-center">
            <Logo />
            <h1 className="mt-6 text-2xl font-bold">Create your account</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Enrolled through your employer? Set up your portal access here.
            </p>
          </div>

          <RegisterForm />

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/portal" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
