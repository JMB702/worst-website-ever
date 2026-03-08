/**
 * Fuzzy string matching for grouping similar survey text responses.
 * Uses Damerau-Levenshtein distance (handles transpositions) — no AI, just math.
 */

/** Compute Damerau-Levenshtein distance between two strings. */
function damerauLevenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,       // deletion
        dp[i][j - 1] + 1,       // insertion
        dp[i - 1][j - 1] + cost // substitution
      );

      // Transposition (e.g., "none" ↔ "noen")
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
      }
    }
  }

  return dp[m][n];
}

/**
 * Normalize a text response for comparison.
 * Lowercase, trim, collapse whitespace, strip trailing punctuation.
 */
function normalize(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.!?,;:]+$/, '');
}

/**
 * Compute a dynamic distance threshold based on string length.
 * Short answers need exact-ish matches; longer ones get more slack.
 */
function getThreshold(len) {
  if (len <= 2) return 0;       // "no", "ok" — must be exact
  if (len <= 5) return 1;       // "none", "seven" — 1 typo/transposition ok
  if (len <= 10) return 2;      // Medium answers
  return 3;                     // Longer answers
}

/**
 * Group similar text responses together.
 * Returns top N groups sorted by count, with the most common spelling as canonical.
 *
 * @param {string[]} answers - Raw text answers
 * @param {number} topN - How many groups to return
 * @returns {{ answer: string, count: number }[]}
 */
export function groupTextResponses(answers, topN = 5) {
  if (answers.length === 0) return [];

  // Count exact normalized forms
  const normCounts = new Map();
  for (const raw of answers) {
    const norm = normalize(raw);
    if (norm.length === 0) continue;
    if (!normCounts.has(norm)) {
      normCounts.set(norm, { raw: raw.trim(), count: 0 });
    }
    normCounts.get(norm).count++;
    // Keep the most common raw form (prefer the one we saw first — it's fine)
  }

  // Build sorted list of unique normalized answers
  const entries = [...normCounts.entries()]
    .sort((a, b) => b[1].count - a[1].count);

  // Greedy clustering: start with the most popular, absorb similar ones
  const clusters = [];
  const absorbed = new Set();

  for (const [norm, data] of entries) {
    if (absorbed.has(norm)) continue;

    const cluster = { canonical: data.raw, count: data.count };
    absorbed.add(norm);

    const threshold = getThreshold(norm.length);

    // Try to absorb less popular similar answers
    for (const [otherNorm, otherData] of entries) {
      if (absorbed.has(otherNorm)) continue;

      // Quick length check to skip obviously different strings
      if (Math.abs(norm.length - otherNorm.length) > threshold) continue;

      const dist = damerauLevenshtein(norm, otherNorm);
      if (dist <= threshold) {
        cluster.count += otherData.count;
        absorbed.add(otherNorm);
      }
    }

    clusters.push(cluster);
  }

  // Sort by count, return top N
  clusters.sort((a, b) => b.count - a.count);
  return clusters.slice(0, topN).map(c => ({ answer: c.canonical, count: c.count }));
}
