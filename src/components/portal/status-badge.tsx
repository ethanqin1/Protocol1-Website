import { cn } from "@/lib/utils"
import {
  STATUS_LABELS,
  type AssessmentStatus,
} from "@/lib/portal-constants"

const statusStyles: Record<AssessmentStatus, string> = {
  scheduled: "bg-muted text-muted-foreground",
  video_submitted: "bg-[var(--accent-orange)]/10 text-[var(--accent-orange)]",
  under_review: "bg-primary/10 text-primary",
  completed: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
}

export function StatusBadge({ status }: { status: AssessmentStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        statusStyles[status]
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
