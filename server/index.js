import express from 'express';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { insertMany, getRadioResults, getTextAnswers, getAllOptions, getQuestionOrder, getTotalSessions } from './db.js';
import { groupTextResponses } from './fuzzy.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// ---- API Routes ----

// Submit survey responses (no personal info — just question/answer pairs)
app.post('/api/responses', (req, res) => {
  const { responses, sessionId } = req.body;

  if (!responses || !Array.isArray(responses) || responses.length === 0) {
    return res.status(400).json({ error: 'No responses provided' });
  }

  if (!sessionId || typeof sessionId !== 'string') {
    return res.status(400).json({ error: 'Missing sessionId' });
  }

  // Validate and sanitize
  const valid = responses
    .filter(r => r.question && r.answer && r.type)
    .map(r => ({
      sessionId,
      question: String(r.question).slice(0, 500),
      answer: String(r.answer).slice(0, 1000),
      type: ['radio', 'text', 'checkbox'].includes(r.type) ? r.type : 'text',
      order: typeof r.order === 'number' ? r.order : 0,
      options: Array.isArray(r.options) ? r.options.map(o => String(o).slice(0, 500)) : null,
    }));

  if (valid.length === 0) {
    return res.status(400).json({ error: 'No valid responses' });
  }

  try {
    insertMany(valid);
    res.json({ ok: true, saved: valid.length });
  } catch (err) {
    console.error('DB insert error:', err);
    res.status(500).json({ error: 'Failed to save responses' });
  }
});

// Get aggregated survey results
app.get('/api/results', (req, res) => {
  try {
    const totalSessions = getTotalSessions.get().count;

    // Radio/multiple-choice results
    const radioRows = getRadioResults.all();
    const allOptionsRows = getAllOptions.all();

    // Build a map of all known options per question (in original order)
    const knownOptions = new Map();
    for (const row of allOptionsRows) {
      if (!knownOptions.has(row.question_text)) {
        knownOptions.set(row.question_text, []);
      }
      knownOptions.get(row.question_text).push(row.option_text);
    }

    // Build response counts per question+answer
    const radioQuestions = new Map();
    for (const row of radioRows) {
      if (!radioQuestions.has(row.question_text)) {
        radioQuestions.set(row.question_text, { text: row.question_text, type: 'radio', options: [], totalResponses: 0, _counts: new Map() });
      }
      const q = radioQuestions.get(row.question_text);
      q._counts.set(row.answer, row.count);
      q.totalResponses += row.count;
    }

    // Merge: include all known options (even with 0 count), in original order
    for (const [qText, q] of radioQuestions) {
      const optionOrder = knownOptions.get(qText) || [];
      const seen = new Set();

      // First: add options in their original order
      for (const opt of optionOrder) {
        q.options.push({ answer: opt, count: q._counts.get(opt) || 0 });
        seen.add(opt);
      }

      // Then: add any answers not in the known options (shouldn't happen, but just in case)
      for (const [answer, count] of q._counts) {
        if (!seen.has(answer)) {
          q.options.push({ answer, count });
        }
      }

      delete q._counts;
    }

    // Text/free-form results with fuzzy grouping
    const textRows = getTextAnswers.all();
    const textQuestions = new Map();

    for (const row of textRows) {
      if (!textQuestions.has(row.question_text)) {
        textQuestions.set(row.question_text, []);
      }
      textQuestions.get(row.question_text).push(row.answer);
    }

    const textResults = [];
    for (const [text, answers] of textQuestions) {
      textResults.push({
        text,
        type: 'text',
        topAnswers: groupTextResponses(answers, 5),
        totalResponses: answers.length,
      });
    }

    // Build ordering map from average question position across all sessions
    const orderRows = getQuestionOrder.all();
    const orderMap = new Map();
    for (const row of orderRows) {
      orderMap.set(row.question_text, row.avg_order);
    }

    // Merge and sort by survey order (same order users saw them)
    const questions = [
      ...[...radioQuestions.values()],
      ...textResults,
    ].sort((a, b) => (orderMap.get(a.text) ?? 999) - (orderMap.get(b.text) ?? 999));

    res.json({ totalSessions, questions });
  } catch (err) {
    console.error('Results query error:', err);
    res.status(500).json({ error: 'Failed to get results' });
  }
});

// ---- Static file serving (production) ----
if (process.env.NODE_ENV === 'production') {
  const distPath = join(__dirname, '..', 'dist');
  app.use(express.static(distPath));

  // SPA fallback for each page
  for (const page of ['form', 'survey', 'congratulations', 'results']) {
    app.get(`/${page}`, (req, res) => {
      res.sendFile(join(distPath, page, 'index.html'));
    });
    app.get(`/${page}/`, (req, res) => {
      res.sendFile(join(distPath, page, 'index.html'));
    });
  }

  app.get('/', (req, res) => {
    res.sendFile(join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
