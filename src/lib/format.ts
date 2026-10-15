/** Display helpers shared by the portal and admin UIs. */

const dateTimeFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
})

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
})

// datetime-local values ("2026-07-10T14:30") are local time; SQLite
// datetime('now') values ("2026-07-10 14:30:00") are UTC.
function parse(value: string): Date {
  return new Date(value.includes("T") ? value : `${value.replace(" ", "T")}Z`)
}

/** "2026-07-10T14:30" → "Jul 10, 2026, 2:30 PM" */
export function formatDateTime(value: string): string {
  const date = parse(value)
  return Number.isNaN(date.getTime()) ? value : dateTimeFormat.format(date)
}

export function formatDate(value: string): string {
  const date = parse(value)
  return Number.isNaN(date.getTime()) ? value : dateFormat.format(date)
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}
