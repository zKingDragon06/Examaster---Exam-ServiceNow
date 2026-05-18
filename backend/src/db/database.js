import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "../../data/simulator.db");

// Ensure data directory exists
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

let _db = null;

export function getDb() {
  if (_db) return _db;

  _db = new DatabaseSync(DB_PATH);

  // Enable WAL mode and foreign keys via exec
  _db.exec("PRAGMA journal_mode = WAL");
  _db.exec("PRAGMA foreign_keys = ON");

  initSchema(_db);
  return _db;
}

function initSchema(db) {
  db.exec(`
    -- ── Exams ────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS exams (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      code        TEXT NOT NULL UNIQUE,
      name        TEXT NOT NULL,
      description TEXT,
      time_limit  INTEGER DEFAULT 90,
      pass_score  INTEGER DEFAULT 70,
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- ── Questions ────────────────────────────────────
    CREATE TABLE IF NOT EXISTS questions (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      exam_id         INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
      question_number INTEGER,
      question_text   TEXT NOT NULL,
      explanation     TEXT,
      created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- ── Options ──────────────────────────────────────
    CREATE TABLE IF NOT EXISTS options (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      letter      TEXT NOT NULL,
      option_text TEXT NOT NULL,
      is_correct  INTEGER NOT NULL DEFAULT 0
    );

    -- ── Attempts ─────────────────────────────────────
    CREATE TABLE IF NOT EXISTS attempts (
      id            TEXT PRIMARY KEY,
      exam_id       INTEGER NOT NULL REFERENCES exams(id),
      started_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
      finished_at   DATETIME,
      time_spent    INTEGER,
      total_q       INTEGER,
      correct_q     INTEGER,
      score_pct     REAL,
      passed        INTEGER DEFAULT 0
    );

    -- ── Attempt Answers ───────────────────────────────
    CREATE TABLE IF NOT EXISTS attempt_answers (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      attempt_id      TEXT NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
      question_id     INTEGER NOT NULL,
      selected_letter TEXT,
      is_correct      INTEGER DEFAULT 0,
      flagged         INTEGER DEFAULT 0
    );

    -- ── Indexes ───────────────────────────────────────
    CREATE INDEX IF NOT EXISTS idx_questions_exam ON questions(exam_id);
    CREATE INDEX IF NOT EXISTS idx_options_question ON options(question_id);
    CREATE INDEX IF NOT EXISTS idx_answers_attempt ON attempt_answers(attempt_id);
  `);
}


