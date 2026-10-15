import {
  ASSESSMENT_TYPES,
  createAssessment,
  listAssessmentsForUser,
  listRecommendationsForAssessment,
  listVideosForAssessment,
  type Assessment,
} from "@/lib/db"
import { apiError, getBearerUser } from "@/lib/api-auth"

function serializeAssessment(a: Assessment) {
  return {
    id: a.id,
    type: a.type,
    scheduledFor: a.scheduled_for,
    status: a.status,
    notes: a.notes,
    score: a.score,
    createdAt: a.created_at,
    videoCount: listVideosForAssessment(a.id).length,
    recommendations: listRecommendationsForAssessment(a.id).map((r) => ({
      id: r.id,
      body: r.body,
      author: r.author_name,
      createdAt: r.created_at,
    })),
  }
}

/**
 * GET /api/v1/assessments — the authenticated employee's assessments,
 * including review status, scores, and recommendations. This is the data the
 * mobile app would surface in its readiness/progress views.
 */
export async function GET(request: Request) {
  const user = getBearerUser(request)
  if (!user) return apiError(401, "A valid bearer token is required.")

  return Response.json({
    assessments: listAssessmentsForUser(user.id).map(serializeAssessment),
  })
}

/**
 * POST /api/v1/assessments — schedule an assessment from the mobile app.
 * Body: { "type": string, "scheduledFor": "YYYY-MM-DDTHH:MM", "notes"?: string }
 */
export async function POST(request: Request) {
  const user = getBearerUser(request)
  if (!user) return apiError(401, "A valid bearer token is required.")

  let body: { type?: unknown; scheduledFor?: unknown; notes?: unknown }
  try {
    body = await request.json()
  } catch {
    return apiError(400, "Request body must be JSON.")
  }

  const { type, scheduledFor, notes } = body
  if (
    typeof type !== "string" ||
    !(ASSESSMENT_TYPES as readonly string[]).includes(type)
  ) {
    return apiError(
      400,
      `type must be one of: ${ASSESSMENT_TYPES.join(", ")}.`
    )
  }
  if (typeof scheduledFor !== "string" || !scheduledFor) {
    return apiError(400, "scheduledFor is required (YYYY-MM-DDTHH:MM).")
  }

  const assessment = createAssessment({
    userId: user.id,
    type,
    scheduledFor,
    notes: typeof notes === "string" ? notes : "",
  })
  return Response.json(
    { assessment: serializeAssessment(assessment) },
    { status: 201 }
  )
}
