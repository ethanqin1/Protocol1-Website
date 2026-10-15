import { requireUser } from "@/lib/auth";
import { PortalShell } from "@/components/portal/portal-shell";

const portalNav = [
  { title: "Dashboard", href: "/portal/dashboard" },
  { title: "Assessments", href: "/portal/assessments" },
  { title: "Progress", href: "/portal/progress" },
  { title: "Profile", href: "/portal/profile" },
];

export default async function PortalAuthedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  return (
    <PortalShell user={user} nav={portalNav} label="Employee Portal">
      {children}
    </PortalShell>
  );
}
