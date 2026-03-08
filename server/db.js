import Database from 'better-sqlite3';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, '..', 'data', 'survey.db');

// Ensure data directory exists
import { mkdirSync } from 'fs';
mkdirSync(join(__dirname, '..', 'data'), { recursive: true });

const db = new Database(dbPath);

// Enable WAL mode for better concurrent read/write
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS survey_responses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    question_text TEXT NOT NULL,
    answer TEXT NOT NULL,
    question_type TEXT NOT NULL CHECK(question_type IN ('radio', 'text', 'checkbox')),
    question_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS question_options (
    question_text TEXT NOT NULL,
    option_text TEXT NOT NULL,
    option_order INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (question_text, option_text)
  );

  CREATE INDEX IF NOT EXISTS idx_question_text ON survey_responses(question_text);
  CREATE INDEX IF NOT EXISTS idx_question_type ON survey_responses(question_type);
`);

// Prepared statements
const insertResponse = db.prepare(`
  INSERT INTO survey_responses (session_id, question_text, answer, question_type, question_order)
  VALUES (?, ?, ?, ?, ?)
`);

const insertOption = db.prepare(`
  INSERT OR IGNORE INTO question_options (question_text, option_text, option_order)
  VALUES (?, ?, ?)
`);

const insertMany = db.transaction((responses) => {
  for (const r of responses) {
    insertResponse.run(r.sessionId, r.question, r.answer, r.type, r.order ?? 0);
    // Store all options for radio questions so we can show unchosen ones too
    if (r.type === 'radio' && r.options) {
      r.options.forEach((opt, i) => insertOption.run(r.question, opt, i));
    }
  }
});

const getRadioResults = db.prepare(`
  SELECT question_text, answer, COUNT(*) as count
  FROM survey_responses
  WHERE question_type = 'radio'
  GROUP BY question_text, answer
  ORDER BY question_text, count DESC
`);

const getTextAnswers = db.prepare(`
  SELECT question_text, answer
  FROM survey_responses
  WHERE question_type = 'text'
  ORDER BY question_text
`);

const getAllOptions = db.prepare(`
  SELECT question_text, option_text, option_order
  FROM question_options
  ORDER BY question_text, option_order
`);

const getQuestionOrder = db.prepare(`
  SELECT question_text, AVG(question_order) as avg_order
  FROM survey_responses
  GROUP BY question_text
`);

const getTotalSessions = db.prepare(`
  SELECT COUNT(DISTINCT session_id) as count FROM survey_responses
`);

export { db, insertMany, getRadioResults, getTextAnswers, getAllOptions, getQuestionOrder, getTotalSessions };
