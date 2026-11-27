// Canvas charts for Hearth Ledger, drawn by hand — no library, so the
// first load stays small. Two chart types: a grouped bar chart for the
// six-month income-vs-spending report, and a donut for the month's
// spending split by category. Both scale to the canvas's own size.

import { money } from './format.js';

// Fit the canvas to its displayed size (sharp on retina screens) and
// return the 2d context plus the drawing area.
function setup(canvas, pad) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.font = '12px system-ui, -apple-system, sans-serif';
  return { ctx, w, h, pad };
}

function niceMax(value) {
  // Round the axis ceiling up to a friendly number.
  const steps = [500, 1000, 2000, 5000, 10000];
  for (const s of steps) if (value <= s) return s;
  return Math.ceil(value / 5000) * 5000;
}

// Six-month bars: income in deep green, spending in warm amber.
export function drawMonthBars(canvas, months) {
  const { ctx, w, h, pad } = setup(canvas, { l: 48, r: 12, t: 14, b: 26 });
  const max = niceMax(Math.max(...months.map((m) => Math.max(m.income, m.spent))));
  const plotW = w - pad.l - pad.r;
  const plotH = h - pad.t - pad.b;
  const groupW = plotW / months.length;
  const barW = Math.min(26, (groupW - 18) / 2);

  // Gridlines and axis labels.
  ctx.strokeStyle = '#e5ded0';
  ctx.fillStyle = '#6b655a';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (plotH * i) / 4;
    const val = max * (1 - i / 4);
    ctx.beginPath();
    ctx.moveTo(pad.l, y);
    ctx.lineTo(w - pad.r, y);
    ctx.stroke();
    ctx.fillText('$' + val.toLocaleString('en-US'), pad.l - 8, y + 4);
  }

  months.forEach((m, i) => {
    const cx = pad.l + groupW * i + groupW / 2;
    const incomeH = (m.income / max) * plotH;
    const spentH = (m.spent / max) * plotH;
    ctx.fillStyle = '#1f5c46';
    ctx.fillRect(cx - barW - 2, pad.t + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(cx + 2, pad.t + plotH - spentH, barW, spentH);
    ctx.fillStyle = '#22302a';
    ctx.textAlign = 'center';
    ctx.fillText(m.label, cx, h - 8);
  });

  // Legend.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1f5c46';
  ctx.fillRect(pad.l, 2, 10, 10);
  ctx.fillStyle = '#22302a';
  ctx.fillText('Income', pad.l + 15, 11);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(pad.l + 75, 2, 10, 10);
  ctx.fillStyle = '#22302a';
  ctx.fillText('Spent', pad.l + 90, 11);
}

// Donut of the month's spending by category, with a total in the middle.
export function drawDonut(canvas, slices, total) {
  const { ctx, w, h } = setup(canvas, {});
  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(w, h) / 2 - 10;
  const inner = radius * 0.62;
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.amount / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  // Hole + centre total.
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf8';
  ctx.fill();
  ctx.fillStyle = '#22302a';
  ctx.textAlign = 'center';
  ctx.font = '600 15px system-ui, -apple-system, sans-serif';
  ctx.fillText(money(total), cx, cy - 2);
  ctx.font = '12px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#6b655a';
  ctx.fillText('spent this month', cx, cy + 16);
}
