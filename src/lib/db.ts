import { DatabaseSync } from "node:sqlite"
import fs from "node:fs"
import path from "node:path"

/**
 * Prototype data layer for the Phase 2 employee assessment portal.
 *
 * Uses Node's built-in SQLite driver so the prototype has zero external
 * services — the database lives at data/portal.db (gitignored). Swapping in
 * Postgres later only requires replacing this module; see docs/architecture.md.
 */

export const dataDir = path.join(process.cwd(), "data")
export const uploadsDir = path.join(dataDir, "uploads")

const schema = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'employee',
  job_title TEXT NOT NULL DEFAULT '',
  department TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS assessments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  type TEXT NOT NULL,
  scheduled_for TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled',
  notes TEXT NOT NULL DEFAULT '',
  score INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS videos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  assessment_id INTEGER NOT NULL REFERENCES assessments(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  stored_name TEXT NOT NULL,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS recommendations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  assessment_id INTEGER NOT NULL REFERENCES assessments(id),
  author_id INTEGER NOT NULL REFERENCES users(id),
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS api_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  token_hash TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL DEFAULT 'mobile',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_used_at TEXT
);

CREATE TABLE IF NOT EXISTS demo_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT NOT NULL,
  employees TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`

function createDb(): DatabaseSync {
  fs.mkdirSync(uploadsDir, { recursive: true })
  const db = new DatabaseSync(path.join(dataDir, "portal.db"))
  db.exec("PRAGMA journal_mode = WAL")
  db.exec("PRAGMA foreign_keys = ON")
  db.exec(schema)
  return db
}

// Reuse one connection across dev-server hot reloads.
const globalForDb = globalThis as unknown as { __portalDb?: DatabaseSync }

export function getDb(): DatabaseSync {
  return (globalForDb.__portalDb ??= createDb())
}

// ---------------------------------------------------------------------------
// Row types
// ---------------------------------------------------------------------------

import {
  ASSESSMENT_TYPES,
  STATUS_LABELS,
  type AssessmentStatus,
} from "@/lib/portal-constants"

export { ASSESSMENT_TYPES, STATUS_LABELS, type AssessmentStatus }

export type Role = "employee" | "admin"

export interface User {
  id: number
  email: string
  password_hash: string
  name: string
  role: Role
  job_title: string
  department: string
  phone: string
  created_at: string
}

export interface Assessment {
  id: number
  user_id: number
  type: string
  scheduled_for: string
  status: AssessmentStatus
  notes: string
  score: number | null
  created_at: string
}

export interface Video {
  id: number
  assessment_id: number
  user_id: number
  stored_name: string
  original_name: string
  mime_type: string
  size_bytes: number
  created_at: string
}

export interface Recommendation {
  id: number
  assessment_id: number
  author_id: number
  body: string
  created_at: string
}

export interface DemoRequest {
  id: number
  first_name: string
  last_name: string
  email: string
  company: string
  employees: string
  message: string
  status: "new" | "contacted"
  created_at: string
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

export function getUserByEmail(email: string): User | undefined {
  return getDb()
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email.trim().toLowerCase()) as User | undefined
}

export function getUserById(id: number): User | undefined {
  return getDb().prepare("SELECT * FROM users WHERE id = ?").get(id) as
    | User
    | undefined
}

export function createUser(input: {
  email: string
  passwordHash: string
  name: string
  role?: Role
}): User {
  const result = getDb()
    .prepare(
      "INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)"
    )
    .run(
      input.email.trim().toLowerCase(),
      input.passwordHash,
      input.name.trim(),
      input.role ?? "employee"
    )
  return getUserById(Number(result.lastInsertRowid))!
}

export function updateUserProfile(
  id: number,
  input: { name: string; jobTitle: string; department: string; phone: string }
): void {
  getDb()
    .prepare(
      "UPDATE users SET name = ?, job_title = ?, department = ?, phone = ? WHERE id = ?"
    )
    .run(input.name, input.jobTitle, input.department, input.phone, id)
}

export function updateUserPassword(id: number, passwordHash: string): void {
  getDb()
    .prepare("UPDATE users SET password_hash = ? WHERE id = ?")
    .run(passwordHash, id)
}

export function listEmployees(): User[] {
  return getDb()
    .prepare("SELECT * FROM users WHERE role = 'employee' ORDER BY name")
    .all() as unknown as User[]
}

// ---------------------------------------------------------------------------
// Assessments
// ---------------------------------------------------------------------------

export function createAssessment(input: {
  userId: number
  type: string
  scheduledFor: string
  notes: string
}): Assessment {
  const result = getDb()
    .prepare(
      "INSERT INTO assessments (user_id, type, scheduled_for, notes) VALUES (?, ?, ?, ?)"
    )
    .run(input.userId, input.type, input.scheduledFor, input.notes)
  return getAssessmentById(Number(result.lastInsertRowid))!
}

export function getAssessmentById(id: number): Assessment | undefined {
  return getDb().prepare("SELECT * FROM assessments WHERE id = ?").get(id) as
    | Assessment
    | undefined
}

export function listAssessmentsForUser(userId: number): Assessment[] {
  return getDb()
    .prepare(
      "SELECT * FROM assessments WHERE user_id = ? ORDER BY scheduled_for DESC, id DESC"
    )
    .all(userId) as unknown as Assessment[]
}

export type AssessmentWithEmployee = Assessment & {
  employee_name: string
  employee_email: string
  video_count: number
}

export function listAllAssessments(): AssessmentWithEmployee[] {
  return getDb()
    .prepare(
      `SELECT a.*, u.name AS employee_name, u.email AS employee_email,
              (SELECT COUNT(*) FROM videos v WHERE v.assessment_id = a.id) AS video_count
       FROM assessments a JOIN users u ON u.id = a.user_id
       ORDER BY a.scheduled_for DESC, a.id DESC`
    )
    .all() as unknown as AssessmentWithEmployee[]
}

export function updateAssessmentStatus(
  id: number,
  status: AssessmentStatus,
  score?: number | null
): void {
  if (score === undefined) {
    getDb()
      .prepare("UPDATE assessments SET status = ? WHERE id = ?")
      .run(status, id)
  } else {
    getDb()
      .prepare("UPDATE assessments SET status = ?, score = ? WHERE id = ?")
      .run(status, score, id)
  }
}

export function deleteAssessment(id: number): void {
  const db = getDb()
  db.prepare("DELETE FROM recommendations WHERE assessment_id = ?").run(id)
  db.prepare("DELETE FROM videos WHERE assessment_id = ?").run(id)
  db.prepare("DELETE FROM assessments WHERE id = ?").run(id)
}

// ---------------------------------------------------------------------------
// Videos
// ---------------------------------------------------------------------------

export function createVideo(input: {
  assessmentId: number
  userId: number
  storedName: string
  originalName: string
  mimeType: string
  sizeBytes: number
}): Video {
  const result = getDb()
    .prepare(
      `INSERT INTO videos (assessment_id, user_id, stored_name, original_name, mime_type, size_bytes)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.assessmentId,
      input.userId,
      input.storedName,
      input.originalName,
      input.mimeType,
      input.sizeBytes
    )
  return getVideoById(Number(result.lastInsertRowid))!
}

export function getVideoById(id: number): Video | undefined {
  return getDb().prepare("SELECT * FROM videos WHERE id = ?").get(id) as
    | Video
    | undefined
}

export function listVideosForAssessment(assessmentId: number): Video[] {
  return getDb()
    .prepare("SELECT * FROM videos WHERE assessment_id = ? ORDER BY id")
    .all(assessmentId) as unknown as Video[]
}

// ---------------------------------------------------------------------------
// Recommendations
// ---------------------------------------------------------------------------

export function createRecommendation(input: {
  assessmentId: number
  authorId: number
  body: string
}): void {
  getDb()
    .prepare(
      "INSERT INTO recommendations (assessment_id, author_id, body) VALUES (?, ?, ?)"
    )
    .run(input.assessmentId, input.authorId, input.body)
}

export type RecommendationWithAuthor = Recommendation & { author_name: string }

export function listRecommendationsForAssessment(
  assessmentId: number
): RecommendationWithAuthor[] {
  return getDb()
    .prepare(
      `SELECT r.*, u.name AS author_name
       FROM recommendations r JOIN users u ON u.id = r.author_id
       WHERE r.assessment_id = ? ORDER BY r.id`
    )
    .all(assessmentId) as unknown as RecommendationWithAuthor[]
}

export type RecommendationForUser = RecommendationWithAuthor & {
  assessment_type: string
}

export function listRecentRecommendationsForUser(
  userId: number,
  limit = 5
): RecommendationForUser[] {
  return getDb()
    .prepare(
      `SELECT r.*, u.name AS author_name, a.type AS assessment_type
       FROM recommendations r
       JOIN users u ON u.id = r.author_id
       JOIN assessments a ON a.id = r.assessment_id
       WHERE a.user_id = ? ORDER BY r.id DESC LIMIT ?`
    )
    .all(userId, limit) as unknown as RecommendationForUser[]
}

// ---------------------------------------------------------------------------
// API tokens (Phase 3 mobile integration proof-of-concept)
// ---------------------------------------------------------------------------

export function createApiToken(input: {
  userId: number
  tokenHash: string
  label: string
}): void {
  getDb()
    .prepare(
      "INSERT INTO api_tokens (user_id, token_hash, label) VALUES (?, ?, ?)"
    )
    .run(input.userId, input.tokenHash, input.label)
}

export function getUserByApiTokenHash(tokenHash: string): User | undefined {
  const db = getDb()
  const row = db
    .prepare("SELECT id, user_id FROM api_tokens WHERE token_hash = ?")
    .get(tokenHash) as { id: number; user_id: number } | undefined
  if (!row) return undefined
  db.prepare(
    "UPDATE api_tokens SET last_used_at = datetime('now') WHERE id = ?"
  ).run(row.id)
  return getUserById(row.user_id)
}

// ---------------------------------------------------------------------------
// Demo requests (marketing site leads)
// ---------------------------------------------------------------------------

export function createDemoRequest(input: {
  firstName: string
  lastName: string
  email: string
  company: string
  employees: string
  message: string
}): void {
  getDb()
    .prepare(
      `INSERT INTO demo_requests (first_name, last_name, email, company, employees, message)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.firstName,
      input.lastName,
      input.email,
      input.company,
      input.employees,
      input.message
    )
}

export function listDemoRequests(): DemoRequest[] {
  return getDb()
    .prepare("SELECT * FROM demo_requests ORDER BY id DESC")
    .all() as unknown as DemoRequest[]
}

export function updateDemoRequestStatus(
  id: number,
  status: "new" | "contacted"
): void {
  getDb()
    .prepare("UPDATE demo_requests SET status = ? WHERE id = ?")
    .run(status, id)
}
