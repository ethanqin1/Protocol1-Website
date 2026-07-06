import { verifyPassword } from "@/lib/auth"
import { getUserByEmail } from "@/lib/db"
import { apiError, issueApiToken, serializeUser } from "@/lib/api-auth"

/**
 * POST /api/v1/auth/token
 *
 * Exchanges portal credentials for a long-lived API token, demonstrating the
 * shared-account strategy between the website and the mobile apps: one
 * account, one credential set, two clients.
 *
 * Body: { "email": string, "password": string, "device"?: string }
 * → 200 { token, user } | 400 | 401
 */
export async function POST(request: Request) {
  let body: { email?: unknown; password?: unknown; device?: unknown }
  try {
    body = await request.json()
  } catch {
    return apiError(400, "Request body must be JSON.")
  }

  const { email, password, device } = body
  if (typeof email !== "string" || typeof password !== "string") {
    return apiError(400, "email and password are required.")
  }

  const user = getUserByEmail(email)
  if (!user || !verifyPassword(password, user.password_hash)) {
    return apiError(401, "Incorrect email or password.")
  }

  const token = issueApiToken(
    user.id,
    typeof device === "string" && device ? device : "mobile"
  )
  return Response.json({ token, user: serializeUser(user) }, { status: 201 })
}
