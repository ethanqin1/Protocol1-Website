import type { Metadata } from "next";
import { CalendarCheck, Mail, Phone } from "lucide-react";

import { ContactForm } from "@/components/contact-form";
import { PageHero, Section } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Request a Demo",
  description:
    "Request a demo, contact sales, or schedule a discovery call with Afferent Influence.",
};

const contactOptions = [
  {
    icon: CalendarCheck,
    title: "Schedule a discovery call",
    body: "Talk through your injury and cost goals with our team.",
  },
  {
    icon: Mail,
    title: "Email sales",
    body: "sales@afferentinfluence.com",
  },
  {
    icon: Phone,
    title: "Call us",
    body: "(000) 000-0000",
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Request a demo"
        description="See how Afferent Influence can reduce injuries and lower workers' compensation costs for your organization."
      />

      <Section className="grid gap-12 py-20 sm:py-24 lg:grid-cols-[1.4fr_1fr]">
        {/* Demo request form — submissions land in the admin Leads view */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold">Tell us about your team</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            We&apos;ll follow up within one business day.
          </p>
          <ContactForm />
        </div>

        {/* Other ways to reach us */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Other ways to connect</h2>
          {contactOptions.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm"
            >
              <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-5" />
              </div>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
