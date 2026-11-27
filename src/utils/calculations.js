// ─── src/utils/calculations.js ───
// EPPI-Prep scoring.
import { QUESTIONS, BONUSES, optionsFor } from '../data/eppiPrep.js';

/** Score (10/8/6/2) of one question, or null if not answered yet. */
export function questionScore(prep, q) {
  const idx = prep.answers[q.id];
  if (idx === null || idx === undefined) return null;
  const opt = optionsFor(q, prep.matrix)[idx];
  return opt ? opt.score : null;
}

/**
 * Returns { eiIndex, practicality, base, bonus, total, items, complete }.
 *  eiIndex      = EI-Prep  = 2 × (Q1..Q5)
 *  practicality = PPI-Prep = 2 × (Q6..Q10)
 *  base         = (EI-Prep + PPI-Prep) / 2
 *  total        = base + 2 per bonus answered "yes", capped at 100
 * Unanswered questions count 0 until they are answered.
 */
export function calculatePrepScores(prep) {
  const items = QUESTIONS.map(q => {
    const s = questionScore(prep, q);
    return { id: q.id, n: q.n, part: q.part, name: q.name, short: q.short, score: s };
  });
  const sum = part => items.filter(i => i.part === part).reduce((a, i) => a + (i.score || 0), 0);
  const eiIndex = 2 * sum('ei');
  const practicality = 2 * sum('ppi');
  const base = (eiIndex + practicality) / 2;
  const bonusCount = BONUSES.filter(b => prep.bonus[b.id] === true).length;
  const bonus = 2 * bonusCount;
  return {
    eiIndex,
    practicality,
    base,
    bonus,
    total: Math.min(100, base + bonus),
    items,
    eiComplete:  items.filter(i => i.part === 'ei').every(i => i.score !== null),
    ppiComplete: items.filter(i => i.part === 'ppi').every(i => i.score !== null),
    complete: items.every(i => i.score !== null)
  };
}
