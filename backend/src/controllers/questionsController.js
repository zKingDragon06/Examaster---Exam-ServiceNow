import { getDb } from "../db/database.js";

// ── GET /api/exams ──────────────────────────────────────────────────────────
export function listExams(req, res) {
  const db = getDb();
  const exams = db
    .prepare(
      `SELECT e.*, COUNT(q.id) as question_count
       FROM exams e
       LEFT JOIN questions q ON q.exam_id = e.id
       GROUP BY e.id
       ORDER BY e.code`
    )
    .all();
  res.json({ exams });
}

// ── GET /api/questions?exam=CSA&shuffle=true&limit=60 ──────────────────────
export function listQuestions(req, res) {
  const db = getDb();
  const { exam, shuffle, limit } = req.query;

  let examFilter = "";
  const params = [];

  if (exam) {
    const examRow = db.prepare("SELECT id FROM exams WHERE code = ?").get(exam);
    if (!examRow) {
      return res.status(404).json({ error: `Exam '${exam}' not found.` });
    }
    examFilter = "WHERE q.exam_id = ?";
    params.push(examRow.id);
  }

  const questions = db
    .prepare(
      `SELECT q.id, q.question_number, q.question_text, e.code as exam_code
       FROM questions q
       JOIN exams e ON e.id = q.exam_id
       ${examFilter}
       ORDER BY q.id`
    )
    .all(...params);

  // Attach options (without revealing which is correct in list view)
  const result = questions.map((q) => {
    const options = db
      .prepare(
        `SELECT id, letter, option_text as text
         FROM options WHERE question_id = ? ORDER BY letter`
      )
      .all(q.id);
    return { ...q, options };
  });

  // Shuffle
  let final = shuffle === "true" ? shuffleArray(result) : result;

  // Limit
  if (limit) final = final.slice(0, parseInt(limit, 10));

  res.json({ questions: final, total: final.length });
}

// ── GET /api/questions/:id ─────────────────────────────────────────────────
export function getQuestion(req, res) {
  const db = getDb();
  const q = db
    .prepare(
      `SELECT q.*, e.code as exam_code
       FROM questions q
       JOIN exams e ON e.id = q.exam_id
       WHERE q.id = ?`
    )
    .get(req.params.id);

  if (!q) return res.status(404).json({ error: "Question not found." });

  const options = db
    .prepare(
      `SELECT id, letter, option_text as text, is_correct
       FROM options WHERE question_id = ? ORDER BY letter`
    )
    .all(q.id);

  res.json({ ...q, options });
}

// ── POST /api/import ───────────────────────────────────────────────────────
export function importQuestions(req, res) {
  const db = getDb();
  const { questions } = req.body;

  if (!Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({ error: "No questions provided." });
  }

  let imported = 0;

  db.exec("BEGIN");
  try {
    for (const q of questions) {
      const code = q.exam || "CSA";

      let exam = db.prepare("SELECT id FROM exams WHERE code = ?").get(code);
      if (!exam) {
        const r = db
          .prepare("INSERT INTO exams (code, name, time_limit, pass_score) VALUES (?, ?, 90, 70)")
          .run(code, `ServiceNow ${code}`);
        exam = { id: r.lastInsertRowid };
      }

      const qr = db
        .prepare("INSERT INTO questions (exam_id, question_number, question_text, explanation) VALUES (?, ?, ?, ?)")
        .run(exam.id, q.questionNumber ?? null, q.question, q.explanation ?? null);

      for (const opt of q.options || []) {
        db.prepare(
          "INSERT INTO options (question_id, letter, option_text, is_correct) VALUES (?, ?, ?, ?)"
        ).run(qr.lastInsertRowid, opt.letter, opt.text, opt.correct ? 1 : 0);
      }
      imported++;
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }

  res.json({ message: `Imported ${imported} questions.`, imported });
}

// ── Helpers ────────────────────────────────────────────────────────────────
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
