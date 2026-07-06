/**
 * Seeds the portal database with a demo admin, a demo employee, and sample
 * assessment data so the end-to-end workflow can be demonstrated immediately.
 *
 *   npm run seed
 *
 * Demo credentials (prototype only — change before any real deployment):
 *   Admin:    admin@afferentinfluence.com / admin-demo-2026
 *   Employee: employee@example.com       / employee-demo-2026
 */
import { DatabaseSync } from "node:sqlite";
import { randomBytes, scryptSync } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), "data");
fs.mkdirSync(path.join(dataDir, "uploads"), { recursive: true });

const db = new DatabaseSync(path.join(dataDir, "portal.db"));
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

// Keep in sync with src/lib/db.ts
db.exec(`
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
`);

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

function upsertUser({ email, password, name, role, jobTitle = "", department = "" }) {
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    console.log(`✓ ${role} already exists: ${email}`);
    return existing.id;
  }
  const { lastInsertRowid } = db
    .prepare(
      "INSERT INTO users (email, password_hash, name, role, job_title, department) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .run(email, hashPassword(password), name, role, jobTitle, department);
  console.log(`+ created ${role}: ${email} / ${password}`);
  return Number(lastInsertRowid);
}

const adminId = upsertUser({
  email: "admin@afferentinfluence.com",
  password: "admin-demo-2026",
  name: "Bill Bolster",
  role: "admin",
});

const employeeId = upsertUser({
  email: "employee@example.com",
  password: "employee-demo-2026",
  name: "Jordan Miles",
  role: "employee",
  jobTitle: "Warehouse Associate",
  department: "Fulfillment",
});

// Sample assessments (only when the employee has none yet).
const count = db
  .prepare("SELECT COUNT(*) AS n FROM assessments WHERE user_id = ?")
  .get(employeeId).n;

if (count === 0) {
  const insert = db.prepare(
    "INSERT INTO assessments (user_id, type, scheduled_for, status, notes, score) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const completed = insert.run(
    employeeId,
    "Movement Screen",
    "2026-06-15T10:00",
    "completed",
    "Occasional lower-back tightness after long shifts.",
    68
  );
  db.prepare(
    "INSERT INTO recommendations (assessment_id, author_id, body) VALUES (?, ?, ?)"
  ).run(
    Number(completed.lastInsertRowid),
    adminId,
    "Hip hinge shows early lumbar flexion under load. Start the daily hip-mobility block and switch to staggered-stance lifting for totes above 30 lbs. Re-assess in 4 weeks."
  );
  insert.run(
    employeeId,
    "Injury Follow-up",
    "2026-07-20T14:30",
    "scheduled",
    "Follow-up on June movement screen.",
    null
  );
  console.log("+ created sample assessments and a recommendation");
} else {
  console.log("✓ sample assessments already present");
}

console.log("\nSeed complete. Demo credentials:");
console.log("  Admin:    admin@afferentinfluence.com / admin-demo-2026");
console.log("  Employee: employee@example.com / employee-demo-2026");
