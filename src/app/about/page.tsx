import type { Metadata } from "next";
import { Compass, HeartHandshake, ShieldCheck, TrendingUp } from "lucide-react";

import {
  CtaBand,
  ImagePlaceholder,
  PageHero,
  Section,
  SectionHeading,
} from "@/components/page-shell";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Afferent Influence is evolving from a marketing site into a workforce readiness and movement assessment platform.",
};

const values = [
  {
    icon: ShieldCheck,
    title: "Dr. Bolster",
    body: "This is Dr. Bolster's description, etc. etc. etc. etc. etc. etc. etc. etc.",
  },
  {
    icon: HeartHandshake,
    title: "Other",
    body: "(description)",
  },
  {
    icon: TrendingUp,
    title: "Other",
    body: "(description)",
  },
  {
    icon: Compass,
    title: "Other",
    body: "(description)",
  },
];

export default function AboutPage() {
  return (
    <>

      {/* Mission */}
      <Section className="grid items-center gap-12 py-20 sm:py-12 lg:grid-cols-2">
        <div>
          <p className="mb-3 text-md font-extrabold uppercase tracking-wide text-[#2B63F5]">
            Our Mission
          </p>
          <h2 className="font-heading text-3xl font-extrabold sm:text-4xl">
            Make injury prevention the default, not the afterthought
          </h2>
          <p className="mt-3 text-muted-foreground">
            We combine movement assessment with personalized prevention so employers can cut injuries and costs — and employees can keep doing the work they're proud of, safely.
          </p>
        </div>
        <ImagePlaceholder label="Team / mission photo" className="aspect-[4/3] w-full" />
      </Section>

      {/* Values */}
      <section className="border-y border-border bg-muted/30">
        <Section className="py-20 sm:py-24">
          <h3 className="font-heading text-3xl font-extrabold sm:text-4xl">
            Meet the team
          </h3>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div>
                  <img
                    src="/Protocol_One_Logo.png" 
                    alt="Protocol One Logo" 
                  />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </Section>
      </section>

      {/* Team */}
      <Section className="py-20 sm:py-24">
        <h4 className="font-heading text-3xl font-extrabold sm:text-4xl">
            Meet the team
        </h4>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="text-center">
              <ImagePlaceholder label="Headshot" className="mx-auto aspect-square w-full rounded-full" />
              <p className="mt-4 font-semibold">Other</p>
              <p className="text-sm text-muted-foreground">subtitle</p>
            </div>
          ))}
        </div>
      </Section>

      <CtaBand description="Want to learn more about our approach? Let's talk." />
    </>
  );
}
