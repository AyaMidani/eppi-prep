// ─── src/utils/prepChart.js ───
// EPPI-Prep pictogram, in the parent EPPI style.
//
// Angles are clock degrees (0 = 12 o'clock, clockwise).
//   Green  Q1..Q5  run down the right half, 36° each.
//   Purple Q6..Q10 run up the left half (Q6 at the top, Q10 at the bottom),
//   or — in "block" view — fill the whole left half as one PPI-Prep shape.
// Slice length grows with the score. The final score sits in the white
// centre circle; $ is the only symbol placed there.

import { QUESTIONS, BONUSES, GREEN_BY_SCORE, PURPLE_BY_SCORE } from '../data/eppiPrep.js';
import { getEIColor, getPracticalityColor } from './charts.js';

const W = 760, H_CHART = 560, H_CARDS = 110;
const CX = 380, CY = 285, R_DISC = 46, R_MAX = 195, LAB_R = R_MAX + 20;
const radius = s => R_DISC + (R_MAX - R_DISC) * s / 10;

function pt(r, deg) {
  const a = (deg - 90) * Math.PI / 180;
  return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
}
function sector(r, a0, a1) {
  const p0 = pt(r, a0), p1 = pt(r, a1), big = (a1 - a0) > 180 ? 1 : 0;
  return `M${CX},${CY}L${p0.x.toFixed(2)},${p0.y.toFixed(2)}A${r.toFixed(2)},${r.toFixed(2)} 0 ${big} 1 ${p1.x.toFixed(2)},${p1.y.toFixed(2)}Z`;
}
function sliceSpan(q) {
  if (q.part === 'ei') { const k = q.n - 1; return [k * 36, k * 36 + 36]; }
  const k = q.n - 6;                       // 0..4 : Q6..Q10
  return [324 - k * 36, 360 - k * 36];     // Q6 at 324–360 … Q10 at 180–216
}

const STAR_D = 'M12 1.6l3.09 6.86 7.41.78-5.55 5.02 1.56 7.34L12 17.9l-6.51 3.7 1.56-7.34L1.5 9.24l7.41-.78z';
function starAt(x, y, s) {
  return `<g transform="translate(${(x - s / 2).toFixed(2)},${(y - s / 2).toFixed(2)}) scale(${(s / 24).toFixed(3)})"><path d="${STAR_D}" fill="#ffffff" stroke="#333" stroke-width="1.2" stroke-linejoin="round"/></g>`;
}
// Recycle sign: three chasing arrows, white with a dark edge.
function recycleAt(x, y, s) {
  const r = s * 0.36; let d = '', heads = '';
  const P = (rr, deg) => { const a = (deg - 90) * Math.PI / 180; return { x: x + rr * Math.cos(a), y: y + rr * Math.sin(a) }; };
  for (let k = 0; k < 3; k++) {
    const a0 = k * 120 + 18, a1 = k * 120 + 98;
    const p0 = P(r, a0), p1 = P(r, a1);
    d += `M${p0.x.toFixed(2)},${p0.y.toFixed(2)}A${r},${r} 0 0 1 ${p1.x.toFixed(2)},${p1.y.toFixed(2)}`;
    const tip = P(r, a1 + 20), o = P(r + s * 0.16, a1), i = P(r - s * 0.16, a1);
    heads += `M${o.x.toFixed(2)},${o.y.toFixed(2)}L${tip.x.toFixed(2)},${tip.y.toFixed(2)}L${i.x.toFixed(2)},${i.y.toFixed(2)}Z`;
  }
  const w = (s * 0.11).toFixed(2), w2 = (s * 0.11 + 2.2).toFixed(2);
  return `<path d="${d}" fill="none" stroke="#333" stroke-width="${w2}" stroke-linecap="round"/>`
       + `<path d="${heads}" fill="#333" stroke="#333" stroke-width="2.2" stroke-linejoin="round"/>`
       + `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round"/>`
       + `<path d="${heads}" fill="#fff"/>`;
}
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function labelAt(deg, text, fill, weight, size) {
  text = esc(text);
  const p = pt(LAB_R, deg);
  const s = Math.sin(deg * Math.PI / 180), c = -Math.cos(deg * Math.PI / 180);
  const anchor = Math.abs(s) < 0.25 ? 'middle' : (s > 0 ? 'start' : 'end');
  const dy = c < -0.6 ? size * 0.9 : (c > 0.6 ? -size * 0.2 : size * 0.35);
  return `<text x="${p.x.toFixed(1)}" y="${(p.y + dy).toFixed(1)}" text-anchor="${anchor}" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${text}</text>`;
}
function fmt(v) { const r = Math.round(v * 10) / 10; return Number.isInteger(r) ? String(r) : r.toFixed(1); }

/**
 * SVG markup of the pictogram.
 * @param prep    the EPPI-Prep state ({answers, matrix, bonus, view})
 * @param scores  result of calculatePrepScores(prep)
 * @param opts    { withCards: draw the PPI-Prep / EI-Prep cards underneath (for PNG / PDF) }
 */
export function prepChartSVG(prep, scores, opts = {}) {
  const withCards = !!opts.withCards;
  const view = opts.view || prep.view || 'block';
  const H = withCards ? H_CHART + H_CARDS : H_CHART;
  const scoreOf = id => scores.items.find(i => i.id === id).score;

  let h = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
  h += `<rect width="${W}" height="${H}" fill="#ffffff"/>`;
  h += `<defs><filter id="prep-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.5" stdDeviation="2.2" flood-color="#000" flood-opacity=".22"/></filter></defs>`;

  // radar rings at the four score levels, as in the parent EPPI chart
  const RINGS = [2, 6, 8, 10];
  RINGS.forEach(s => {
    h += `<circle cx="${CX}" cy="${CY}" r="${radius(s).toFixed(1)}" fill="none" stroke="#d0d0d0" stroke-width="1.4"/>`;
  });

  // green slices
  QUESTIONS.filter(q => q.part === 'ei').forEach(q => {
    const s = scoreOf(q.id); if (s === null) return;
    const [a0, a1] = sliceSpan(q);
    h += `<path d="${sector(radius(s), a0, a1)}" fill="${GREEN_BY_SCORE[s]}" stroke="#fff" stroke-width="3.5" stroke-linejoin="round" filter="url(#prep-sh)"/>`;
  });

  // purple half
  if (view === 'slices') {
    QUESTIONS.filter(q => q.part === 'ppi').forEach(q => {
      const s = scoreOf(q.id); if (s === null) return;
      const [a0, a1] = sliceSpan(q);
      h += `<path d="${sector(radius(s), a0, a1)}" fill="${PURPLE_BY_SCORE[s]}" stroke="#fff" stroke-width="3.5" stroke-linejoin="round" filter="url(#prep-sh)"/>`;
    });
  } else if (scores.ppiComplete) {
    const p = scores.practicality;
    h += `<path d="${sector(radius(p / 10), 180, 360)}" fill="${getPracticalityColor(p)}" stroke="#fff" stroke-width="3.5" stroke-linejoin="round" filter="url(#prep-sh)"/>`;
  }

  // bonus symbols inside their slices
  BONUSES.forEach(b => {
    if (prep.bonus[b.id] !== true || !b.slice) return;
    const q = QUESTIONS.find(x => x.id === b.slice);
    const s = scoreOf(q.id); if (s === null) return;
    const [a0, a1] = sliceSpan(q);
    const r = radius(s), mid = (a0 + a1) / 2;
    const rr = Math.max(R_DISC + 26, (R_DISC + r) / 2 + (r - R_DISC) * 0.12);
    const p = pt(rr, mid), sz = Math.min(30, Math.max(18, (r - R_DISC) * 0.42));
    h += b.id === 'roomTemp' ? starAt(p.x, p.y, sz) : recycleAt(p.x, p.y, sz);
  });

  // labels
  QUESTIONS.filter(q => q.part === 'ei').forEach(q => {
    const [a0, a1] = sliceSpan(q); h += labelAt((a0 + a1) / 2, q.short, '#333', '500', 18);
  });
  if (view === 'slices') {
    QUESTIONS.filter(q => q.part === 'ppi').forEach(q => {
      const [a0, a1] = sliceSpan(q); h += labelAt((a0 + a1) / 2, q.short, '#333', '500', 18);
    });
  } else {
    h += labelAt(270, 'PPI-Prep', '#333', '600', 20);
  }

  // rings again on top of the slices, so the levels stay readable inside them
  RINGS.forEach(s => {
    h += `<circle cx="${CX}" cy="${CY}" r="${radius(s).toFixed(1)}" fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.1"/>`;
  });
  RINGS.forEach(s => {
    h += `<text x="${CX + 5}" y="${(CY - radius(s) + 13).toFixed(1)}" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="11" fill="#999">${s * 10}</text>`;
  });

  // centre disc
  h += `<circle cx="${CX}" cy="${CY}" r="${R_DISC}" fill="#ffffff" filter="url(#prep-sh)"/>`;
  const done = scores.complete;
  const cost = prep.bonus.cost === true;
  const txt = done ? fmt(scores.total) : '–';
  const ty = cost ? CY + 4 : CY + 9;
  h += `<text x="${CX}" y="${ty}" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="${txt.length > 3 ? 22 : 26}" font-weight="700" fill="${done ? '#111' : '#c9c9c9'}">${txt}</text>`;
  if (cost) h += `<text x="${CX}" y="${CY + 27}" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="17" font-weight="700" fill="#2E7D32">$</text>`;

  // cards (export only — on screen the sidebar has its own HTML cards)
  if (withCards) {
    const y = H_CHART;
    const card = (x, title, val, col) =>
      `<g filter="url(#prep-sh)"><rect x="${x}" y="${y}" width="260" height="92" rx="10" fill="#fff" stroke="#eee"/></g>`
      + `<text x="${x + 130}" y="${y + 28}" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="13" fill="#333">${title}</text>`
      + `<text x="${x + 130}" y="${y + 72}" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="30" font-weight="800" fill="${col}">${val}</text>`;
    h += card(100, 'Performance Practicality (PPI-Prep)', scores.ppiComplete ? scores.practicality.toFixed(1) + ' %' : '–', getPracticalityColor(scores.practicality));
    h += card(400, 'Environmental Index (EI-Prep)',       scores.eiComplete  ? scores.eiIndex.toFixed(1) + ' %' : '–', getEIColor(scores.eiIndex));
  }
  return h + '</svg>';
}

/** Render the pictogram (with cards) to a PNG data URL. */
export function prepChartPNG(prep, scores, scale = 4) {
  return new Promise((resolve, reject) => {
    const svg = prepChartSVG(prep, scores, { withCards: true });
    const m = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
    const w = +m[1], h = +m[2];
    const canvas = document.createElement('canvas');
    canvas.width = w * scale; canvas.height = h * scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve({ dataURL: canvas.toDataURL('image/png'), canvas, width: w, height: h });
    };
    img.onerror = e => { URL.revokeObjectURL(url); reject(e); };
    img.src = url;
  });
}

/* =========================================================================
 *  Sidebar — same placement and cards as the parent EPPI sidebar,
 *  plus the One block / Slices switch for the purple half.
 * ========================================================================= */
export function renderPrepSidebar(prep, scores, onViewChange) {
  let sidebar = document.getElementById('ei-ppi-sidebar');
  if (!sidebar) {
    sidebar = document.createElement('div');
    sidebar.id = 'ei-ppi-sidebar';
    document.body.appendChild(sidebar);
  }
  sidebar.innerHTML = '';

  if (!document.getElementById('ei-ppi-styles')) {
    const style = document.createElement('style');
    style.id = 'ei-ppi-styles';
    style.textContent = `
      :root { --sidebar-w: clamp(300px, 40vw, 460px); }
      body { margin-right: var(--sidebar-w); }
      #ei-ppi-sidebar {
        position: fixed; top: 22vh; right: 0; width: var(--sidebar-w);
        padding: 0 1.5vw; box-sizing: border-box;
        display: flex; flex-direction: column; align-items: center;
        z-index: 10000; pointer-events: none;
      }
      #ei-ppi-sidebar .prep-view-toggle {
        pointer-events: auto; display: flex; align-items: center; gap: 8px;
        font: 600 .8rem system-ui, sans-serif; color: #444; margin-bottom: 4px;
      }
      #ei-ppi-sidebar .prep-view-toggle .seg { display: inline-flex; border: 1.5px solid #77008f; border-radius: 999px; overflow: hidden; }
      #ei-ppi-sidebar .prep-view-toggle button {
        font: 600 .76rem system-ui, sans-serif; padding: .3rem .85rem; border: none;
        background: #fff; color: #77008f; cursor: pointer;
      }
      #ei-ppi-sidebar .prep-view-toggle button.on { background: #77008f; color: #fff; }
      #prepChart { width: 100%; }
      #prepChart svg { width: 100%; height: auto; display: block; }
      #ei-ppi-sidebar .cards { display: flex; justify-content: space-between; gap: 10px; width: 95%; }
      @media (max-width: 900px) {
        body { margin-right: 0; }
        #ei-ppi-sidebar { position: static; margin: 20px auto; width: min(460px, 95vw); }
      }
    `;
    document.head.appendChild(style);
  }

  // switch
  const toggle = document.createElement('div');
  toggle.className = 'prep-view-toggle';
  toggle.innerHTML = `PPI-Prep view:
    <span class="seg">
      <button type="button" data-v="block"  class="${prep.view === 'block'  ? 'on' : ''}">One block</button>
      <button type="button" data-v="slices" class="${prep.view === 'slices' ? 'on' : ''}">Slices</button>
    </span>`;
  toggle.querySelectorAll('button').forEach(b =>
    b.addEventListener('click', () => { if (prep.view !== b.dataset.v) onViewChange(b.dataset.v); }));
  sidebar.appendChild(toggle);

  // chart
  const chart = document.createElement('div');
  chart.id = 'prepChart';
  chart.innerHTML = prepChartSVG(prep, scores);
  sidebar.appendChild(chart);

  // cards
  const makeCard = (title, value, color, ready) => {
    const c = document.createElement('div');
    c.className = 'score-card';
    c.style.cssText = `width:180px;max-width:48%;height:80px;display:flex;flex-direction:column;justify-content:center;align-items:center;
      background:#fff;border-radius:8px;box-shadow:0 2px 6px rgba(0,0,0,.1);font-family:system-ui,sans-serif;box-sizing:border-box;`;
    c.innerHTML = `<h4 style="margin:0;font-size:.75rem;font-weight:600;color:#444;text-align:center">${title}</h4>
      <span style="font-size:1.4rem;font-weight:700;color:${color}">${ready ? value.toFixed(1) + ' %' : '–'}</span>`;
    return c;
  };
  const wrap = document.createElement('div');
  wrap.className = 'cards';
  wrap.appendChild(makeCard('Performance Practicality (PPI-Prep)', scores.practicality, getPracticalityColor(scores.practicality), scores.ppiComplete));
  wrap.appendChild(makeCard('Environmental Index (EI-Prep)', scores.eiIndex, getEIColor(scores.eiIndex), scores.eiComplete));
  sidebar.appendChild(wrap);
}
