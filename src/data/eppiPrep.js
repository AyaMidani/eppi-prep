// ─── src/data/eppiPrep.js ───
// EPPI-Prep question set — source: EPPI-Prep_draft_v2 (27 November 2026).
// Question and option text is copied verbatim from the Word file.
//
// Each question is scored 10 / 8 / 6 / 2.
//   EI-Prep  = 2 × (Q1 + … + Q5)    max 100   (green half, right)
//   PPI-Prep = 2 × (Q6 + … + Q10)   max 100   (purple half, left)
//   Base     = (EI-Prep + PPI-Prep) / 2
//   Final    = Base + 2 per bonus, capped at 100

export const QUESTIONS = [
  { id: 'q1', n: 1, part: 'ei', name: 'Toxicity of extractant', short: 'Extractant toxicity',
    question: 'What is the total number of GHS hazard pictograms of the solvents/reagents used in the extraction?',
    note: 'Pictograms are summed over all solvents and reagents used.',
    options: [
      { score: 10, label: 'Water or solvent with no GHS hazard pictogram' },
      { score: 8,  label: 'Total of ≤2 pictograms' },
      { score: 6,  label: 'Total of 3–6 pictograms' },
      { score: 2,  label: 'Total of >6 pictograms' }
    ] },
  { id: 'q2', n: 2, part: 'ei', name: 'Amount of extractant', short: 'Extractant amount',
    question: 'What volume or mass of extractant is used per extraction?',
    options: [
      { score: 10, label: '≤0.1 mL or g' },
      { score: 8,  label: '>0.1–1 mL or g' },
      { score: 6,  label: '>1–10 mL or g' },
      { score: 2,  label: '>10 mL or g' }
    ] },
  { id: 'q3', n: 3, part: 'ei', name: 'Adsorbent amount', short: 'Adsorbent amount',
    question: 'What is the amount of adsorbent used per extraction?',
    options: [
      { score: 10, label: 'No adsorbent' },
      { score: 8,  label: '<10 mg' },
      { score: 6,  label: '10–200 mg' },
      { score: 2,  label: '>200 mg' }
    ] },
  { id: 'q4', n: 4, part: 'ei', name: 'Energy', short: 'Energy',
    question: 'Which technique is used for dispersion or mixing?',
    note: 'If several techniques are used, the most energy-demanding step is scored.',
    options: [
      { score: 10, label: 'No external energy (passive extraction, manual shaking, dispersion by a disperser solvent)' },
      { score: 8,  label: 'Vortex or magnetic stirring' },
      { score: 6,  label: 'Ultrasound, mechanical shaker, peristaltic pump, or centrifugation' },
      { score: 2,  label: 'Heating or microwave assistance' }
    ] },
  { id: 'q5', n: 5, part: 'ei', name: 'Waste', short: 'Waste',
    question: 'What is the total amount of waste generated per extraction (solvents, reagents and sorbents; the sample volume is not counted)?',
    options: [
      { score: 10, label: '≤10 mL or g' },
      { score: 8,  label: '>10–50 mL or g' },
      { score: 6,  label: '>50–100 mL or g' },
      { score: 2,  label: '>100 mL or g' }
    ] },
  { id: 'q6', n: 6, part: 'ppi', name: 'Sample amount', short: 'Sample amount',
    question: 'What volume or mass of sample is processed per extraction?',
    options: [
      { score: 10, label: '≤5 mL or g' },
      { score: 8,  label: '>5–50 mL or g' },
      { score: 6,  label: '>50–100 mL or g' },
      { score: 2,  label: '>100 mL or g' }
    ] },
  { id: 'q7', n: 7, part: 'ppi', name: 'Extraction mode and integration', short: 'Mode & integration',
    question: 'How is the extraction procedure integrated with the original sample system?',
    options: [
      { score: 10, label: 'Fully integrated in situ extraction' },
      { score: 8,  label: 'Partially integrated in situ extraction' },
      { score: 6,  label: 'Ex situ extraction with direct sample transfer' },
      { score: 2,  label: 'Ex situ extraction involving additional sample handling or transfer steps' }
    ] },
  { id: 'q8', n: 8, part: 'ppi', name: 'Automation', short: 'Automation',
    question: 'What is the degree of automation of sample preparation?',
    options: [
      { score: 10, label: 'Fully automated (no manual steps)' },
      { score: 8,  label: 'Semi-automated, 1–2 manual steps' },
      { score: 6,  label: 'Semi-automated, >2 manual steps' },
      { score: 2,  label: 'Fully manual' }
    ] },
  { id: 'q9', n: 9, part: 'ppi', name: 'Sample throughput', short: 'Throughput',
    question: 'What is the number of samples processed per hour?',
    options: [
      { score: 10, label: '≥20 samples per hour' },
      { score: 8,  label: '10–<20 samples per hour' },
      { score: 6,  label: '5–<10 samples per hour' },
      { score: 2,  label: '<5 samples per hour' }
    ] },
  { id: 'q10', n: 10, part: 'ppi', name: 'Extraction efficiency', short: 'Extraction efficiency',
    question: 'What is the reported extraction efficiency or recovery (%)?',
    note: 'The user first selects the matrix type; the matching ranges then apply. Complex matrix = tissue and other biological samples; simple matrix = pharmaceutical samples (dosage forms). Ranges are expressed as deviation from 100% so that over-recovery is also penalised.',
    matrix: {
      complex: { label: 'Complex matrix', desc: 'tissue and other biological samples', options: [
        { score: 10, label: 'Complex matrix: 90–110%' },
        { score: 8,  label: 'Complex matrix: 80–<90% or >110–120%' },
        { score: 6,  label: 'Complex matrix: 70–<80% or >120–130%' },
        { score: 2,  label: 'Complex matrix: <70% or >130%' }
      ] },
      simple: { label: 'Simple matrix', desc: 'pharmaceutical samples (dosage forms)', options: [
        { score: 10, label: 'Simple matrix: 95–105%' },
        { score: 8,  label: 'Simple matrix: 90–<95% or >105–110%' },
        { score: 6,  label: 'Simple matrix: 80–<90% or >110–120%' },
        { score: 2,  label: 'Simple matrix: <80% or >120%' }
      ] }
    } }
];

// Bonus indicators: each "yes" adds +2 to the final score only and shows
// its symbol on the pictogram. `slice` is the question the symbol sits in;
// `inline` bonuses are asked inside that question (Energy / Extractant amount),
// the cost bonus has its own tab.
export const BONUSES = [
  { id: 'roomTemp', name: 'Room temperature', symbol: '★', slice: 'q4', inline: true,
    question: 'Can the extraction be performed at room temperature (no heating or cooling at any step)?' },
  { id: 'reusability', name: 'Reusability', symbol: '♻', slice: 'q2', inline: true,
    question: 'Can the extractant or extraction phase be reused for more than 3 cycles?' },
  { id: 'cost', name: 'Cost', symbol: '$', slice: null,
    question: 'Is the total cost of the extraction less than 10 $ per sample?' }
];

// EPPI palette, per question score.
export const GREEN_BY_SCORE  = { 10: '#2E7D32', 8: '#4CAF50', 6: '#FFB300', 2: '#C62828' };
export const PURPLE_BY_SCORE = { 10: '#77008f', 8: '#77008f', 6: '#7C3AED', 2: '#C084FC' };

export function optionsFor(q, matrix) {
  if (!q.matrix) return q.options;
  return matrix && q.matrix[matrix] ? q.matrix[matrix].options : [];
}

/** File name for exports: the method name the user typed, or a dated default. */
export function exportName(prep, suffix) {
  const n = (prep.name || '').trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ');
  return n ? n : `EPPI-Prep_${suffix}_${new Date().toISOString().slice(0, 10)}`;
}

export function emptyPrepState() {
  const answers = {};
  QUESTIONS.forEach(q => { answers[q.id] = null; });   // option index, or null
  return {
    name: '',                                          // method / sample name, used for exported files
    answers,
    matrix: null,                                      // 'complex' | 'simple' (Q10)
    bonus: { roomTemp: null, reusability: null, cost: null }, // true | false | null
    view: 'block'                                      // PPI-Prep drawn as 'block' or 'slices'
  };
}
