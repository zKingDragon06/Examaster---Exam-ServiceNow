/**
 * Seed script: loads JSON question files into the SQLite database.
 * Usage:
 *   node src/db/seed.js                          # loads default sample
 *   node src/db/seed.js path/to/questions.json   # loads custom file
 */

import { getDb } from "./database.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DEFAULT_JSON = path.resolve(
  __dirname,
  "../../../parser/sample_questions.json"
);

function seedFromJson(jsonPath) {
  const raw = fs.readFileSync(jsonPath, "utf-8");
  const questions = JSON.parse(raw);

  if (!questions.length) {
    console.error("JSON file is empty.");
    process.exit(1);
  }

  const db = getDb();

  // Group by exam code
  const byExam = {};
  for (const q of questions) {
    const code = q.exam || "CSA";
    if (!byExam[code]) byExam[code] = [];
    byExam[code].push(q);
  }

  db.exec("BEGIN");
  try {
    for (const [code, qs] of Object.entries(byExam)) {
      const examNames = {
        CSA: "Certified System Administrator",
        CIS_ITSM: "CIS IT Service Management",
        CIS_HR: "CIS HR Service Delivery",
        CAD: "Certified Application Developer",
      };

      let exam = db.prepare("SELECT id FROM exams WHERE code = ?").get(code);
      if (!exam) {
        const result = db
          .prepare(
            `INSERT INTO exams (code, name, description, time_limit, pass_score)
             VALUES (?, ?, ?, 90, 70)`
          )
          .run(
            code,
            examNames[code] || code,
            `ServiceNow ${code} Certification Exam`
          );
        exam = { id: result.lastInsertRowid };
        console.log(`  Created exam: ${code} (id=${exam.id})`);
      }

      let inserted = 0;
      for (const q of qs) {
        const qResult = db
          .prepare(
            `INSERT INTO questions (exam_id, question_number, question_text, explanation)
             VALUES (?, ?, ?, ?)`
          )
          .run(exam.id, q.questionNumber ?? null, q.question, q.explanation ?? null);

        const qId = qResult.lastInsertRowid;

        for (const opt of q.options) {
          db.prepare(
            `INSERT INTO options (question_id, letter, option_text, is_correct)
             VALUES (?, ?, ?, ?)`
          ).run(qId, opt.letter, opt.text, opt.correct ? 1 : 0);
        }
        inserted++;
      }
      console.log(`  Seeded ${inserted} questions for exam ${code}.`);
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
  console.log("\n✅ Database seeded successfully!");
}

// CLI entry point
const jsonPath = process.argv[2] || DEFAULT_JSON;
if (!fs.existsSync(jsonPath)) {
  console.error(`File not found: ${jsonPath}`);
  process.exit(1);
}

console.log(`Seeding from: ${jsonPath}\n`);
seedFromJson(jsonPath);
