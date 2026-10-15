"use server"

import { revalidatePath } from "next/cache"

import { requireAdmin } from "@/lib/auth"
import {
  createRecommendation,
  getAssessmentById,
  updateAssessmentStatus,
  updateDemoRequestStatus,
  type AssessmentStatus,
} from "@/lib/db"
import type { ActionState } from "@/lib/actions"

const STATUSES: AssessmentStatus[] = [
  "scheduled",
  "video_submitted",
  "under_review",
  "completed",
]

export async function setAssessmentStatus(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = Number(formData.get("assessmentId"))
  const status = formData.get("status")
  if (!getAssessmentById(id)) throw new Error("Assessment not found.")
  if (typeof status !== "string" || !STATUSES.includes(status as AssessmentStatus))
    throw new Error("Invalid status.")

  updateAssessmentStatus(id, status as AssessmentStatus)
  revalidatePath("/admin", "layout")
  revalidatePath("/portal", "layout")
}

export async function submitReview(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const admin = await requireAdmin()
  const id = Number(formData.get("assessmentId"))
  const body = formData.get("body")
  const scoreRaw = formData.get("score")
  const complete = formData.get("complete") === "on"

  if (!getAssessmentById(id)) return { error: "Assessment not found." }
  if (typeof body !== "string" || !body.trim())
    return { error: "Please write a recommendation before submitting." }

  let score: number | null = null
  if (typeof scoreRaw === "string" && scoreRaw !== "") {
    score = Number(scoreRaw)
    if (!Number.isInteger(score) || score < 0 || score > 100)
      return { error: "Score must be a whole number from 0 to 100." }
  }

  createRecommendation({ assessmentId: id, authorId: admin.id, body: body.trim() })
  updateAssessmentStatus(id, complete ? "completed" : "under_review", score)

  revalidatePath("/admin", "layout")
  revalidatePath("/portal", "layout")
  return {
    success: complete
      ? "Recommendation sent and assessment marked completed."
      : "Recommendation sent — assessment remains under review.",
  }
}

export async function markLeadContacted(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = Number(formData.get("leadId"))
  const contacted = formData.get("contacted") === "true"
  updateDemoRequestStatus(id, contacted ? "contacted" : "new")
  revalidatePath("/admin/leads")
}
