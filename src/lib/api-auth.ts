import { createHash, randomBytes } from "node:crypto"

import { createApiToken, getUserByApiTokenHash, type User } from "@/lib/db"

/**
 * Bearer-token auth for the Phase 3 mobile integration proof-of-concept
 * (/api/v1). Tokens are opaque random strings; only their SHA-256 hash is
 * stored, so a database leak doesn't leak usable credentials.
 */

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

/** Issues a new API token for a user and returns the plaintext once. */
export function issueApiToken(userId: number, label: string): string {
  const token = `cr_${randomBytes(32).toString("hex")}`
  createApiToken({ userId, tokenHash: hashToken(token), label })
  return token
}

/** Resolves the user for a request's Authorization: Bearer header. */
export function getBearerUser(request: Request): User | null {
  const header = request.headers.get("authorization")
  if (!header?.startsWith("Bearer ")) return null
  const token = header.slice("Bearer ".length).trim()
  if (!token) return null
  return getUserByApiTokenHash(hashToken(token)) ?? null
}

export function apiError(status: number, message: string): Response {
  return Response.json({ error: message }, { status })
}

/** Public shape of a user for API responses (never expose password_hash). */
export function serializeUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    jobTitle: user.job_title,
    department: user.department,
    phone: user.phone,
    createdAt: user.created_at,
  }
}
