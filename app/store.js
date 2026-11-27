// The household's ledger: state, persistence and the sums the views
// need. The state lives in localStorage so the household's edits
// survive a reload; on first run it is seeded from data.js.

import { CATEGORIES, MONTHLY_BUDGETS, SEED_TRANSACTIONS, SEED_BILLS, SEED_GOALS } from './data.js';

const STORAGE_KEY = 'hearth-ledger-v1';

function seedState() {
  return {
    month: '2026-11',
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...MONTHLY_BUDGETS },
    bills: SEED_BILLS.map((b) => ({ ...b })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.bills) || !Array.isArray(parsed.goals)) {
      return seedState();
    }
    return parsed;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return seedState();
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, label: id, color: '#8a8578', icon: '?' };
}

export function transactionsForMonth(state, ym) {
  return state.transactions
    .filter((t) => t.date.startsWith(ym))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function monthIncome(state, ym) {
  return transactionsForMonth(state, ym)
    .filter((t) => t.kind === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function monthSpent(state, ym) {
  return transactionsForMonth(state, ym)
    .filter((t) => t.kind === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
}

// Spent per category in a month, as { categoryId: amount }.
export function spentByCategory(state, ym) {
  const out = {};
  for (const t of transactionsForMonth(state, ym)) {
    if (t.kind !== 'expense') continue;
    out[t.cat] = (out[t.cat] || 0) + t.amount;
  }
  return out;
}

export function totalBudget(state) {
  return Object.values(state.budgets).reduce((sum, v) => sum + v, 0);
}

// Bills still unpaid this month, nearest due date first.
export function upcomingBills(state) {
  return state.bills.filter((b) => !b.paid).sort((a, b) => a.day - b.day);
}

export function billsMonthlyTotal(state) {
  return state.bills.reduce((sum, b) => sum + b.amount, 0);
}

export function goalsTotalSaved(state) {
  return state.goals.reduce((sum, g) => sum + g.saved, 0);
}

export function goalsTotalTarget(state) {
  return state.goals.reduce((sum, g) => sum + g.target, 0);
}

// A new transaction id that cannot collide with the seed ids.
export function nextTransactionId(state) {
  return 't-user-' + Date.now().toString(36) + '-' + state.transactions.length;
}

export function nextGoalId(state) {
  return 'g-user-' + Date.now().toString(36) + '-' + state.goals.length;
}
