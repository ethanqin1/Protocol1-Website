"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"
import type { PortalNavItem } from "@/components/portal/portal-shell"

export function PortalNavLinks({ nav }: { nav: PortalNavItem[] }) {
  const pathname = usePathname()
  return (
    <>
      {nav.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/portal/dashboard" &&
            item.href !== "/admin" &&
            pathname.startsWith(`${item.href}/`))
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-primary",
              active && "bg-muted text-primary"
            )}
          >
            {item.title}
          </Link>
        )
      })}
    </>
  )
}
