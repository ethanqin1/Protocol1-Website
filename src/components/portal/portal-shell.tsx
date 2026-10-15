import type { ReactNode } from "react"
import { LogOut } from "lucide-react"

import { logout } from "@/lib/actions"
import type { User } from "@/lib/db"
import { PortalNavLinks } from "@/components/portal/portal-nav-links"

export interface PortalNavItem {
  title: string
  href: string
}

/**
 * Shared chrome for the authenticated employee portal and admin area:
 * a sub-navigation bar with the signed-in user's name and a sign-out button.
 */
export function PortalShell({
  user,
  nav,
  label,
  children,
}: {
  user: User
  nav: PortalNavItem[]
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-muted/30">
      <div className="border-b border-border bg-background">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <span className="text-sm font-semibold uppercase tracking-wide text-[var(--accent-orange)]">
            {label}
          </span>
          <nav className="order-last flex w-full items-center gap-1 overflow-x-auto sm:order-none sm:w-auto sm:flex-1">
            <PortalNavLinks nav={nav} />
          </nav>
          <div className="ml-auto flex items-center gap-3 sm:ml-0">
            <span className="hidden text-sm text-muted-foreground md:inline">
              {user.name}
            </span>
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <LogOut className="size-4" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </div>
    </div>
  )
}

/** Consistent page heading inside the portal shell. */
export function PortalPageHeader({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {action}
    </div>
  )
}

/** Card wrapper matching the marketing site's card styling. */
export function PortalCard({
  children,
  className = "",
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`rounded-2xl border border-border bg-card p-6 shadow-sm ${className}`}>
      {children}
    </div>
  )
}
