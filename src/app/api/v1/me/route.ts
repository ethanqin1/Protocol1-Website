import { apiError, getBearerUser, serializeUser } from "@/lib/api-auth"

/**
 * GET /api/v1/me — the authenticated account's profile.
 * Auth: Authorization: Bearer <token>
 */
export async function GET(request: Request) {
  const user = getBearerUser(request)
  if (!user) return apiError(401, "A valid bearer token is required.")
  return Response.json({ user: serializeUser(user) })
}
