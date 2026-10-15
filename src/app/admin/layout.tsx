import { requireAdmin } from "@/lib/auth";
import { PortalShell } from "@/components/portal/portal-shell";

const adminNav = [
  { title: "Overview", href: "/admin" },
  { title: "Assessments", href: "/admin/assessments" },
  { title: "Employees", href: "/admin/employees" },
  { title: "Leads", href: "/admin/leads" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();
  return (
    <PortalShell user={user} nav={adminNav} label="Admin">
      {children}
    </PortalShell>
  );
}
