/**
 * Constants and types shared between server code and client components.
 * Keep this module free of Node imports — it's bundled for the browser.
 */

export type AssessmentStatus =
  | "scheduled"
  | "video_submitted"
  | "under_review"
  | "completed"

export const ASSESSMENT_TYPES = [
  "Movement Screen",
  "Ergonomic Review",
  "Return-to-Work Evaluation",
  "Injury Follow-up",
] as const

export const STATUS_LABELS: Record<AssessmentStatus, string> = {
  scheduled: "Scheduled",
  video_submitted: "Video submitted",
  under_review: "Under review",
  completed: "Completed",
}
