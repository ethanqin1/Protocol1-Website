import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { dataDir, getUserById, type User } from "@/lib/db"

/**
 * Cookie-session auth for the employee portal prototype.
 *
 * Sessions are stateless: an HMAC-signed `uid.expiry` pair. Passwords are
 * scrypt-hashed with a per-user salt. Every Server Action and protected page
 * re-verifies the session — proxy.ts only does an optimistic redirect.
 */

export const SESSION_COOKIE = "cr_session"
const SESSION_DAYS = 14

// ---------------------------------------------------------------------------
// Passwords
// ---------------------------------------------------------------------------

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex")
  const hash = scryptSync(password, salt, 64).toString("hex")
  return `${salt}:${hash}`
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":")
  if (!salt || !hash) return false
  const candidate = scryptSync(password, salt, 64)
  return timingSafeEqual(candidate, Buffer.from(hash, "hex"))
}

// ---------------------------------------------------------------------------
// Session tokens
// ---------------------------------------------------------------------------

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET
  // Dev fallback: generate once and persist so sessions survive restarts.
  const secretPath = path.join(dataDir, "session-secret")
  try {
    return fs.readFileSync(secretPath, "utf8")
  } catch {
    const secret = randomBytes(32).toString("hex")
    fs.mkdirSync(dataDir, { recursive: true })
    fs.writeFileSync(secretPath, secret, { mode: 0o600 })
    return secret
  }
}

function sign(payload: string): string {
  return createHmac("sha256", getSessionSecret()).update(payload).digest("hex")
}

export function createSessionToken(userId: number): string {
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
  const payload = `${userId}.${expires}`
  return `${payload}.${sign(payload)}`
}

export function verifySessionToken(token: string): number | null {
  const [uid, expires, signature] = token.split(".")
  if (!uid || !expires || !signature) return null
  const expected = sign(`${uid}.${expires}`)
  const a = Buffer.from(signature)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  if (Number(expires) < Date.now()) return null
  return Number(uid)
}

// ---------------------------------------------------------------------------
// Request helpers
// ---------------------------------------------------------------------------

export async function setSessionCookie(userId: number): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, createSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
    path: "/",
  })
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
}

/** Current signed-in user, or null. Safe to call from any server context. */
export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  const userId = verifySessionToken(token)
  if (userId === null) return null
  return getUserById(userId) ?? null
}

/** Redirects to the portal login when not signed in. */
export async function requireUser(): Promise<User> {
  const user = await getCurrentUser()
  if (!user) redirect("/portal")
  return user
}

/** Redirects non-admins away from admin pages. */
export async function requireAdmin(): Promise<User> {
  const user = await getCurrentUser()
  if (!user) redirect("/portal")
  if (user.role !== "admin") redirect("/portal/dashboard")
  return user
}
