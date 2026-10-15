"use server"

import { randomBytes } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"

import {
  clearSessionCookie,
  hashPassword,
  requireUser,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth"
import {
  ASSESSMENT_TYPES,
  createAssessment,
  createDemoRequest,
  createUser,
  createVideo,
  deleteAssessment,
  getAssessmentById,
  getUserByEmail,
  updateAssessmentStatus,
  updateUserPassword,
  updateUserProfile,
  uploadsDir,
} from "@/lib/db"

export type ActionState = { error?: string; success?: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function str(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === "string" ? value.trim() : ""
}

// ---------------------------------------------------------------------------
// Account
// ---------------------------------------------------------------------------

export async function register(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const name = str(formData, "name")
  const email = str(formData, "email")
  const password = formData.get("password")

  if (!name) return { error: "Please enter your full name." }
  if (!EMAIL_RE.test(email)) return { error: "Please enter a valid email address." }
  if (typeof password !== "string" || password.length < 8)
    return { error: "Password must be at least 8 characters." }
  if (getUserByEmail(email))
    return { error: "An account with that email already exists. Try signing in." }

  const user = createUser({ email, passwordHash: hashPassword(password), name })
  await setSessionCookie(user.id)
  redirect("/portal/dashboard")
}

export async function login(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const email = str(formData, "email")
  const password = formData.get("password")

  const user = getUserByEmail(email)
  if (
    !user ||
    typeof password !== "string" ||
    !verifyPassword(password, user.password_hash)
  ) {
    return { error: "Incorrect email or password." }
  }

  await setSessionCookie(user.id)
  redirect(user.role === "admin" ? "/admin" : "/portal/dashboard")
}

export async function logout(): Promise<void> {
  await clearSessionCookie()
  redirect("/portal")
}

export async function updateProfile(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser()
  const name = str(formData, "name")
  if (!name) return { error: "Please enter your full name." }

  updateUserProfile(user.id, {
    name,
    jobTitle: str(formData, "jobTitle"),
    department: str(formData, "department"),
    phone: str(formData, "phone"),
  })
  revalidatePath("/portal", "layout")
  return { success: "Profile updated." }
}

export async function changePassword(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser()
  const current = formData.get("currentPassword")
  const next = formData.get("newPassword")

  if (typeof current !== "string" || !verifyPassword(current, user.password_hash))
    return { error: "Your current password is incorrect." }
  if (typeof next !== "string" || next.length < 8)
    return { error: "New password must be at least 8 characters." }

  updateUserPassword(user.id, hashPassword(next))
  return { success: "Password changed." }
}

// ---------------------------------------------------------------------------
// Assessments
// ---------------------------------------------------------------------------

export async function scheduleAssessment(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser()
  const type = str(formData, "type")
  const scheduledFor = str(formData, "scheduledFor")
  const notes = str(formData, "notes")

  if (!(ASSESSMENT_TYPES as readonly string[]).includes(type))
    return { error: "Please choose an assessment type." }
  if (!scheduledFor) return { error: "Please pick a date and time." }

  const assessment = createAssessment({
    userId: user.id,
    type,
    scheduledFor,
    notes,
  })
  revalidatePath("/portal", "layout")
  redirect(`/portal/assessments/${assessment.id}`)
}

export async function cancelAssessment(formData: FormData): Promise<void> {
  const user = await requireUser()
  const id = Number(formData.get("assessmentId"))
  const assessment = getAssessmentById(id)
  if (!assessment || assessment.user_id !== user.id)
    throw new Error("Assessment not found.")
  if (assessment.status !== "scheduled")
    throw new Error("Only scheduled assessments can be cancelled.")

  deleteAssessment(id)
  revalidatePath("/portal", "layout")
  redirect("/portal/assessments")
}

const MAX_VIDEO_BYTES = 200 * 1024 * 1024

export async function uploadVideo(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser()
  const assessmentId = Number(formData.get("assessmentId"))
  const assessment = getAssessmentById(assessmentId)
  if (!assessment || assessment.user_id !== user.id)
    return { error: "Assessment not found." }
  if (assessment.status === "completed")
    return { error: "This assessment is already completed." }

  const file = formData.get("video")
  if (!(file instanceof File) || file.size === 0)
    return { error: "Please choose a video file to upload." }
  if (!file.type.startsWith("video/"))
    return { error: "Only video files can be uploaded." }
  if (file.size > MAX_VIDEO_BYTES)
    return { error: "Videos must be 200MB or smaller." }

  const ext = path.extname(file.name).slice(0, 10) || ".mp4"
  const storedName = `${randomBytes(12).toString("hex")}${ext}`
  fs.mkdirSync(uploadsDir, { recursive: true })
  fs.writeFileSync(
    path.join(uploadsDir, storedName),
    Buffer.from(await file.arrayBuffer())
  )

  createVideo({
    assessmentId,
    userId: user.id,
    storedName,
    originalName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
  })
  if (assessment.status === "scheduled") {
    updateAssessmentStatus(assessmentId, "video_submitted")
  }
  revalidatePath("/portal", "layout")
  return { success: "Video uploaded — it's now queued for review." }
}

// ---------------------------------------------------------------------------
// Marketing site
// ---------------------------------------------------------------------------

export async function submitDemoRequest(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const firstName = str(formData, "firstName")
  const lastName = str(formData, "lastName")
  const email = str(formData, "email")
  const company = str(formData, "company")

  if (!firstName || !lastName) return { error: "Please enter your name." }
  if (!EMAIL_RE.test(email)) return { error: "Please enter a valid work email." }
  if (!company) return { error: "Please enter your company name." }

  createDemoRequest({
    firstName,
    lastName,
    email,
    company,
    employees: str(formData, "employees"),
    message: str(formData, "message"),
  })
  return {
    success:
      "Thanks — your demo request is in. We'll follow up within one business day.",
  }
}
