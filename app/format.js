// Money and date formatting for Hearth Ledger. One job: turn numbers
// and ISO dates into the strings the views show.

const usdWhole = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const usdExact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// $6,850 for big figures (KPI cards, totals).
export function money(amount) {
  return usdWhole.format(amount);
}

// $186.40 for transaction lines.
export function moneyExact(amount) {
  return usdExact.format(amount);
}

// 2026-11-26 -> "Thu 26 Nov"
export function shortDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
}

// 2026-11 -> "November 2026"
export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

// 2026-11 -> "Nov 26" style short month, for chart labels.
export function monthShort(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
}

// Escape text before it goes into innerHTML.
export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

// A whole-dollar amount typed by the user ("1,250.50", "$45") -> number,
// or NaN when it is not a usable amount.
export function parseAmount(raw) {
  const cleaned = String(raw).replace(/[$,\s]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return NaN;
  return Number(cleaned);
}
