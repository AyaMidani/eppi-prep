// ─── src/components/forms/PrepForm.js ───
// One form component for the three EPPI-Prep pages:
//   'ei'    — EI-Prep (Sustainability), Q1–Q5
//   'ppi'   — PPI-Prep (Efficiency and Practicality), Q6–Q10
//   'bonus' — Additional (bonus) indicators
// Built with the same radio cards, score badges, collapsible info card and
// pinned score bar as the parent EPPI forms.

import { translate } from '../../utils/i18n.js';
import { QUESTIONS, BONUSES, optionsFor } from '../../data/eppiPrep.js';
import { getEIColor, getPracticalityColor, createHorizontalProgressBar } from '../../utils/charts.js';

function makeCollapsible(headerEl, contentEl) {
  headerEl.style.cursor = 'pointer';
  contentEl.style.display = 'none';
  headerEl.addEventListener('click', () => {
    contentEl.style.display = contentEl.style.display === 'none' ? '' : 'none';
  });
}

const PAGES = {
  ei: {
    title: 'EI-Prep — Sustainability',
    card: 'prep-card prep-card-ei',
    option: 'prep-option-ei',
    about: 'About EI-Prep',
    info: `<p>EI-Prep covers the environmental burden of the extraction (inputs → energy → waste). It is drawn as the green half (right) of the pictogram.</p>
           <p>Each question is scored 10, 8, 6 or 2. Each question is drawn as a pie slice whose length grows with its score: 10 = dark green; 8 = green; 6 = yellow; 2 = red.</p>`,
    formula: `<p><strong>EI-Prep = 2 × (Q1 + Q2 + Q3 + Q4 + Q5)</strong> &nbsp; [maximum 100]</p>`,
    barLabel: 'EI-Prep Score'
  },
  ppi: {
    title: 'PPI-Prep — Efficiency and Practicality',
    card: 'prep-card prep-card-ppi',
    option: 'prep-option-ppi',
    about: 'About PPI-Prep',
    info: `<p>PPI-Prep covers the practical performance of the extraction (sample → procedure → speed → result). It is drawn as the purple half (left) of the pictogram.</p>
           <p>Each question is scored 10, 8, 6 or 2. Purple shades: 10 and 8 = dark purple; 6 = medium (blue-violet) purple; 2 = light purple.</p>`,
    formula: `<p><strong>PPI-Prep = 2 × (Q6 + Q7 + Q8 + Q9 + Q10)</strong> &nbsp; [maximum 100]</p>
              <p>Base score = (EI-Prep + PPI-Prep) / 2</p>
              <p>Final score = Base score + bonus (each bonus +2), capped at 100</p>`,
    barLabel: 'PPI-Prep Score'
  },
  bonus: {
    title: 'Additional (bonus) indicator',
    card: 'prep-card prep-card-bonus',
    option: 'prep-option-bonus',
    about: 'About the bonus indicators',
    info: `<p>The bonus indicators do not change any slice score. Each “yes” adds +2 to the final score only and shows its symbol on the pictogram.</p>
           <ul>
             <li>Room temperature — Star (★) inside the Energy slice (Q4) — asked with question 4</li>
             <li>Reusability — Recycle sign (♻) inside the Extractant amount slice (Q2) — asked with question 2</li>
             <li>Cost — Dollar sign ($) inside the central score circle (only symbol in the centre)</li>
           </ul>`,
    formula: `<p><strong>Final score = Base score + bonus</strong> (each bonus +2), capped at 100</p>`,
    barLabel: 'Bonus'
  }
};

/**
 * @param page      'ei' | 'ppi' | 'bonus'
 * @param prep      EPPI-Prep state
 * @param scores    calculatePrepScores(prep)
 * @param handlers  { onAnswer(qid, idx), onMatrix(key), onBonus(id, bool) }
 */
export function PrepForm(page, prep, scores, handlers) {
  const cfg = PAGES[page];
  const form = document.createElement('div');
  form.className = `form-section card ${cfg.card}`;
  form.style.position = 'relative';

  const title = document.createElement('h3');
  title.textContent = translate(cfg.title);
  form.appendChild(title);

  // info card (collapsed by default)
  const infoCard = document.createElement('div');
  infoCard.className = 'info-card prep-info-card';
  const infoTitle = document.createElement('div');
  infoTitle.className = 'info-card-title collapsible-title';
  infoTitle.textContent = translate(cfg.about);
  const infoContent = document.createElement('div');
  infoContent.className = 'info-card-content';
  infoContent.innerHTML = cfg.info;
  makeCollapsible(infoTitle, infoContent);
  infoCard.append(infoTitle, infoContent);
  form.appendChild(infoCard);

  if (page === 'bonus') {
    BONUSES.filter(b => !b.inline).forEach(b => form.appendChild(bonusSection(b, prep, handlers, cfg.option)));
  } else if (page === 'ei') {
    // EI-Prep: one compact list — each question shows its title and the chosen
    // answer; its options open on click, and the next question opens after a pick.
    const qs = QUESTIONS.filter(q => q.part === 'ei');
    if (!qs.some(q => q.id === openQ.ei) && openQ.ei !== null) openQ.ei = firstOpen(qs, prep);
    qs.forEach((q, k) => form.appendChild(accordionItem(q, qs, k, prep, handlers, cfg.option)));
  } else {
    QUESTIONS.filter(q => q.part === page).forEach(q => {
      const section = document.createElement('div');
      section.className = 'form-section prep-question';

      if (q.matrix) {
        // Q10: the matrix type is chosen first; the matching ranges then apply.
        section.appendChild(createFormGroup(
          `${q.n}. ${q.name}`, q.question, q.note, `${q.id}_matrix`,
          Object.entries(q.matrix).map(([key, m]) => ({ value: key, label: `${m.label} (${m.desc})`, score: '' })),
          prep.matrix, v => handlers.onMatrix(v), cfg.option, translate('Matrix type')));
        if (prep.matrix) {
          section.appendChild(createFormGroup(
            null, null, null, q.id,
            optionsFor(q, prep.matrix).map((o, i) => ({ value: String(i), label: o.label, score: String(o.score) })),
            prep.answers[q.id] === null ? null : String(prep.answers[q.id]),
            v => handlers.onAnswer(q.id, Number(v)), cfg.option, translate('Extraction efficiency / recovery')));
        }
      } else {
        section.appendChild(createFormGroup(
          `${q.n}. ${q.name}`, q.question, q.note, q.id,
          q.options.map((o, i) => ({ value: String(i), label: o.label, score: String(o.score) })),
          prep.answers[q.id] === null ? null : String(prep.answers[q.id]),
          v => handlers.onAnswer(q.id, Number(v)), cfg.option));
      }
      form.appendChild(section);
    });
  }

  // formula note
  const formulaNote = document.createElement('div');
  formulaNote.className = 'formula-note prep-formula-note';
  formulaNote.innerHTML = cfg.formula;
  form.appendChild(formulaNote);

  // pinned score bar (top-right), as in the parent forms
  let bar;
  if (page === 'ei')  bar = createHorizontalProgressBar(scores.eiIndex, 100, getEIColor(scores.eiIndex), translate(cfg.barLabel));
  if (page === 'ppi') bar = createHorizontalProgressBar(scores.practicality, 100, getPracticalityColor(scores.practicality), translate(cfg.barLabel));
  if (page === 'bonus') bar = createHorizontalProgressBar(scores.bonus, 6, '#523e60', translate(cfg.barLabel));
  bar.style.position = 'absolute';
  bar.style.top = '20px';
  bar.style.right = '20px';
  bar.style.width = '180px';
  if (page === 'bonus') bar.querySelector('.progress-label span:last-child').textContent = `+${scores.bonus}`;
  form.appendChild(bar);

  return form;
}

// Which EI-Prep question is open. Kept outside the component because the
// app re-renders the whole page after every pick.
const openQ = { ei: 'q1' };
const firstOpen = (qs, prep) => (qs.find(q => prep.answers[q.id] === null) || qs[0]).id;

function bonusSection(b, prep, handlers, optionClass) {
  const section = document.createElement('div');
  section.className = 'form-section prep-question prep-bonus-inline';
  const sel = prep.bonus[b.id] === true ? 'yes' : prep.bonus[b.id] === false ? 'no' : null;
  section.appendChild(createFormGroup(
    `${translate('Bonus')}: ${b.name} (${b.symbol})`, b.question, null, `bonus_${b.id}`,
    [{ value: 'yes', label: translate('Yes'), score: '+2' },
     { value: 'no',  label: translate('No'),  score: '0' }],
    sel, v => handlers.onBonus(b.id, v === 'yes'), optionClass));
  return section;
}

function accordionItem(q, qs, k, prep, handlers, optionClass) {
  const isOpen = openQ.ei === q.id;
  const idx = prep.answers[q.id];
  const chosen = idx === null ? null : q.options[idx];
  const inline = BONUSES.filter(b => b.inline && b.slice === q.id);

  const item = document.createElement('div');
  item.className = `form-section prep-question prep-acc ${isOpen ? 'open' : ''} ${chosen ? 'answered' : ''}`;

  const head = document.createElement('div');
  head.className = 'prep-acc-head';
  const bonusTags = inline.filter(b => prep.bonus[b.id] === true)
    .map(b => `<span class="prep-acc-bonus" title="${b.name}">${b.symbol} +2</span>`).join('');
  head.innerHTML = `
    <div class="prep-acc-title">
      <span class="prep-q-label">${q.n}. ${translate(q.name)}</span>
      <span class="prep-q-text">${translate(q.question)}</span>
    </div>
    <div class="prep-acc-answer">
      ${chosen
        ? `<span class="prep-acc-chosen">${chosen.label}</span><span class="option-score">${chosen.score}</span>`
        : `<span class="prep-acc-empty">${translate('Select an answer')}</span>`}
      ${bonusTags}
      <span class="prep-acc-caret">${isOpen ? '▴' : '▾'}</span>
    </div>`;
  head.addEventListener('click', () => {
    openQ.ei = isOpen ? null : q.id;
    handlers.onToggle();
  });
  item.appendChild(head);

  if (isOpen) {
    const body = document.createElement('div');
    body.className = 'prep-acc-body';
    if (q.note) {
      const n = document.createElement('p');
      n.className = 'prep-q-note';
      n.textContent = q.note;
      body.appendChild(n);
    }
    body.appendChild(createFormGroup(
      null, null, null, q.id,
      q.options.map((o, i) => ({ value: String(i), label: o.label, score: String(o.score) })),
      idx === null ? null : String(idx),
      v => {
        // move on to the next question unless this one also asks a bonus
        if (!inline.length) {
          const next = qs.slice(k + 1).find(x => prep.answers[x.id] === null);
          openQ.ei = next ? next.id : null;
        }
        handlers.onAnswer(q.id, Number(v));
      }, optionClass));
    inline.forEach(b => {
      const sel = prep.bonus[b.id] === true ? 'yes' : prep.bonus[b.id] === false ? 'no' : null;
      const g = createFormGroup(
        `${translate('Bonus')}: ${b.name} (${b.symbol})`, b.question, null, `bonus_${b.id}`,
        [{ value: 'yes', label: translate('Yes'), score: '+2' },
         { value: 'no',  label: translate('No'),  score: '0' }],
        sel, v => {
          const next = qs.slice(k + 1).find(x => prep.answers[x.id] === null);
          if (prep.answers[q.id] !== null) openQ.ei = next ? next.id : null;
          handlers.onBonus(b.id, v === 'yes');
        }, `${optionClass} prep-bonus-group`);
      body.appendChild(g);
    });
    item.appendChild(body);
  }
  return item;
}

function createFormGroup(label, question, note, name, options, selectedValue, onChange, optionClass, subLabel) {
  const group = document.createElement('div');
  group.className = `form-group ${optionClass}`;

  if (label) {
    const groupLabel = document.createElement('label');
    groupLabel.textContent = label;
    groupLabel.className = 'prep-q-label';
    group.appendChild(groupLabel);
  }
  if (question) {
    const q = document.createElement('p');
    q.className = 'prep-q-text';
    q.textContent = question;
    group.appendChild(q);
  }
  if (note) {
    const n = document.createElement('p');
    n.className = 'prep-q-note';
    n.textContent = note;
    group.appendChild(n);
  }
  if (subLabel) {
    const s = document.createElement('div');
    s.className = 'prep-q-sublabel';
    s.textContent = subLabel;
    group.appendChild(s);
  }

  options.forEach(option => {
    const radioContainer = document.createElement('label');
    radioContainer.className = 'custom-radio-container';
    radioContainer.htmlFor = `${name}_${option.value}`;

    const radio = document.createElement('input');
    radio.className = 'custom-radio-input';
    radio.type = 'radio';
    radio.id = `${name}_${option.value}`;
    radio.name = name;
    radio.value = option.value;
    radio.checked = selectedValue === option.value;
    radio.addEventListener('change', () => onChange(option.value));

    const radioCheckmark = document.createElement('span');
    radioCheckmark.className = 'radio-checkmark';

    radioContainer.append(radio, radioCheckmark, document.createTextNode(option.label));
    if (option.score !== '') {
      const scoreSpan = document.createElement('span');
      scoreSpan.className = 'option-score';
      scoreSpan.textContent = option.score;
      radioContainer.appendChild(scoreSpan);
    }
    group.appendChild(radioContainer);
  });

  return group;
}
