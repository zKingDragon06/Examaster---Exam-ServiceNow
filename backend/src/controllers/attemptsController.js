import { getDb } from "../db/database.js";
// crypto.randomUUID() is built into Node 19+ — no package needed

// ── POST /api/attempts ─────────────────────────────────────────────────────
// Start a new exam attempt
export function createAttempt(req, res) {
  const db = getDb();
  const { examCode, questionIds } = req.body;

  if (!examCode) return res.status(400).json({ error: "examCode required." });

  const exam = db.prepare("SELECT * FROM exams WHERE code = ?").get(examCode);
  if (!exam) return res.status(404).json({ error: "Exam not found." });

  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO attempts (id, exam_id, total_q)
     VALUES (?, ?, ?)`
  ).run(id, exam.id, questionIds?.length ?? 0);

  res.status(201).json({
    attemptId: id,
    examCode,
    examName: exam.name,
    timeLimit: exam.time_limit,
    passScore: exam.pass_score,
  });
}

// ── POST /api/attempts/:id/submit ─────────────────────────────────────────
// Submit all answers and calculate score
export function submitAttempt(req, res) {
  const db = getDb();
  const { id } = req.params;
  const { answers, timeSpent } = req.body;
  // answers: [{ questionId, selectedLetter, flagged }]

  const attempt = db.prepare("SELECT * FROM attempts WHERE id = ?").get(id);
  if (!attempt) return res.status(404).json({ error: "Attempt not found." });
  if (attempt.finished_at) {
    return res.status(400).json({ error: "Attempt already submitted." });
  }

  let correct = 0;
  const detailed = [];

  db.exec("BEGIN");
  try {
    for (const ans of answers) {
      const correctOpt = db
        .prepare(`SELECT letter FROM options WHERE question_id = ? AND is_correct = 1`)
        .get(ans.questionId);

      const isCorrect =
        correctOpt && ans.selectedLetter === correctOpt.letter ? 1 : 0;
      if (isCorrect) correct++;

      db.prepare(
        `INSERT INTO attempt_answers
         (attempt_id, question_id, selected_letter, is_correct, flagged)
         VALUES (?, ?, ?, ?, ?)`
      ).run(id, ans.questionId, ans.selectedLetter ?? null, isCorrect, ans.flagged ? 1 : 0);

      const question = db
        .prepare("SELECT question_text, explanation FROM questions WHERE id = ?")
        .get(ans.questionId);
      const options = db
        .prepare("SELECT letter, option_text as text, is_correct FROM options WHERE question_id = ? ORDER BY letter")
        .all(ans.questionId);

      detailed.push({
        questionId: ans.questionId,
        questionText: question?.question_text,
        explanation: question?.explanation ?? null,
        selectedLetter: ans.selectedLetter,
        correctLetter: correctOpt?.letter,
        isCorrect: !!isCorrect,
        flagged: !!ans.flagged,
        options,
      });
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }

  const total = answers.length;
  const scorePct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const exam = db.prepare("SELECT * FROM exams WHERE id = ?").get(attempt.exam_id);
  const passed = scorePct >= (exam?.pass_score ?? 70) ? 1 : 0;

  db.prepare(
    `UPDATE attempts SET
       finished_at = CURRENT_TIMESTAMP,
       time_spent = ?,
       total_q = ?,
       correct_q = ?,
       score_pct = ?,
       passed = ?
     WHERE id = ?`
  ).run(timeSpent ?? null, total, correct, scorePct, passed, id);

  res.json({
    attemptId: id,
    total,
    correct,
    scorePct,
    passed: !!passed,
    passScore: exam?.pass_score ?? 70,
    timeSpent,
    detailed,
  });
}

// ── GET /api/attempts/:id ──────────────────────────────────────────────────
export function getAttempt(req, res) {
  const db = getDb();
  const attempt = db
    .prepare(
      `SELECT a.*, e.code as exam_code, e.name as exam_name, e.pass_score
       FROM attempts a JOIN exams e ON e.id = a.exam_id
       WHERE a.id = ?`
    )
    .get(req.params.id);

  if (!attempt) return res.status(404).json({ error: "Not found." });

  const answers = db
    .prepare(
      `SELECT aa.*, q.question_text,
              (SELECT letter FROM options WHERE question_id = q.id AND is_correct = 1) as correct_letter
       FROM attempt_answers aa
       JOIN questions q ON q.id = aa.question_id
       WHERE aa.attempt_id = ?`
    )
    .all(req.params.id);

  res.json({ ...attempt, answers });
}

// ── GET /api/results ──────────────────────────────────────────────────────
// List recent results (history)
export function listResults(req, res) {
  const db = getDb();
  const results = db
    .prepare(
      `SELECT a.id, a.started_at, a.finished_at, a.score_pct, a.passed,
              a.total_q, a.correct_q, a.time_spent,
              e.code as exam_code, e.name as exam_name
       FROM attempts a JOIN exams e ON e.id = a.exam_id
       WHERE a.finished_at IS NOT NULL
       ORDER BY a.finished_at DESC
       LIMIT 50`
    )
    .all();
  res.json({ results });
}
