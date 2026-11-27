// Hearth Ledger — boot and routing. One job: turn the hash into a
// page, render it from the state, and wire every control on it so it
// does what it says. All state changes go through saveState() so the
// household's edits persist in localStorage.

import { loadState, saveState, resetState, spentByCategory, monthIncome, monthSpent, nextTransactionId, nextGoalId } from './store.js';
import { overviewView, transactionsView, budgetView, goalsView, billsView, reportsView } from './views.js';
import { drawDonut, drawMonthBars } from './charts.js';
import { CATEGORIES, MONTH_HISTORY } from './data.js';
import { monthShort, parseAmount, money } from './format.js';

let state = loadState();
let txFilter = { q: '', cat: 'all' };

const app = document.getElementById('app');

const ROUTES = {
  '/overview': overviewView,
  '/transactions': (s) => transactionsView(s, txFilter),
  '/budget': budgetView,
  '/goals': goalsView,
  '/bills': billsView,
  '/reports': reportsView,
};

function currentRoute() {
  const hash = location.hash.replace(/^#/, '') || '/overview';
  return ROUTES[hash] ? hash : '/overview';
}

function render() {
  const route = currentRoute();
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + route);
    if (a.classList.contains('active')) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  app.innerHTML = ROUTES[route](state);
  wire(route);
  window.scrollTo(0, 0);
}

function wire(route) {
  // Month switcher, present on most pages.
  const monthSelect = document.getElementById('monthSelect');
  if (monthSelect) {
    monthSelect.addEventListener('change', () => {
      state.month = monthSelect.value;
      saveState(state);
      render();
    });
  }

  if (route === '/overview') {
    const donut = document.getElementById('donut');
    const byCat = spentByCategory(state, state.month);
    const slices = CATEGORIES.filter((c) => (byCat[c.id] || 0) > 0).map((c) => ({
      color: c.color,
      amount: byCat[c.id],
    }));
    const total = slices.reduce((s, x) => s + x.amount, 0);
    if (donut && total > 0) {
      drawDonut(donut, slices, total);
      document.getElementById('donutLegend').innerHTML = slices
        .map(
          (s, i) =>
            `<li><span class="swatch" style="background:${s.color}"></span>${CATEGORIES.find((c) => c.color === s.color).label} — ${money(s.amount)}</li>`,
        )
        .join('');
    }
  }

  if (route === '/transactions') {
    const form = document.getElementById('addTx');
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      const amount = parseAmount(data.get('amount'));
      const msg = document.getElementById('addTxMsg');
      const desc = String(data.get('desc') || '').trim();
      const date = String(data.get('date') || '');
      if (!desc || !date || Number.isNaN(amount) || amount <= 0) {
        msg.textContent = 'Check the fields: a date, a description and an amount over $0.';
        return;
      }
      state.transactions.push({
        id: nextTransactionId(state),
        date,
        desc,
        cat: String(data.get('cat')),
        kind: String(data.get('kind')),
        amount,
      });
      saveState(state);
      render();
      document.getElementById('addTxMsg').textContent = 'Added — the totals above already include it.';
    });

    const search = document.getElementById('txSearch');
    search.addEventListener('input', () => {
      txFilter.q = search.value;
      refreshTxList();
    });
    document.getElementById('txCat').addEventListener('change', (ev) => {
      txFilter.cat = ev.target.value;
      render();
    });
    app.querySelectorAll('[data-delete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.delete);
        saveState(state);
        render();
      });
    });
  }

  if (route === '/budget') {
    app.querySelectorAll('[data-budget]').forEach((input) => {
      input.addEventListener('change', () => {
        const amount = parseAmount(input.value);
        if (Number.isNaN(amount) || amount < 0) {
          input.value = state.budgets[input.dataset.budget];
          return;
        }
        state.budgets[input.dataset.budget] = amount;
        saveState(state);
        render();
      });
    });
    const reset = document.getElementById('resetBudgets');
    if (reset) {
      reset.addEventListener('click', () => {
        const fresh = resetState();
        const keepMonth = state.month;
        state = fresh;
        state.month = keepMonth;
        saveState(state);
        render();
      });
    }
  }

  if (route === '/goals') {
    app.querySelectorAll('.goal-add').forEach((form) => {
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const amount = parseAmount(new FormData(form).get('amount'));
        if (Number.isNaN(amount) || amount <= 0) return;
        const goal = state.goals.find((g) => g.id === form.dataset.goal);
        if (goal) goal.saved = Math.round((goal.saved + amount) * 100) / 100;
        saveState(state);
        render();
      });
    });
    app.querySelectorAll('[data-delete-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.goals = state.goals.filter((g) => g.id !== btn.dataset.deleteGoal);
        saveState(state);
        render();
      });
    });
    const form = document.getElementById('addGoal');
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      const target = parseAmount(data.get('target'));
      const saved = parseAmount(data.get('saved') || '0');
      const name = String(data.get('name') || '').trim();
      const msg = document.getElementById('addGoalMsg');
      if (!name || Number.isNaN(target) || target <= 0 || Number.isNaN(saved) || saved < 0) {
        msg.textContent = 'Give the goal a name and a target over $0.';
        return;
      }
      state.goals.push({ id: nextGoalId(state), name, saved, target, note: 'Added by the household.' });
      saveState(state);
      render();
    });
  }

  if (route === '/bills') {
    app.querySelectorAll('[data-bill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bill = state.bills.find((b) => b.id === btn.dataset.bill);
        if (bill) bill.paid = !bill.paid;
        saveState(state);
        render();
      });
    });
  }

  if (route === '/reports') {
    const chart = document.getElementById('trendChart');
    if (chart) {
      const months = MONTH_HISTORY.map((m) => ({ ...m, label: monthShort(m.month) }));
      // The live month's bar comes from the state, so an added
      // transaction moves the report the same day.
      const live = months[months.length - 1];
      live.income = monthIncome(state, state.month);
      live.spent = monthSpent(state, state.month);
      drawMonthBars(chart, months);
    }
  }
}

// Re-render the Transactions page while typing, then put the caret
// back in the search box so typing is not interrupted.
function refreshTxList() {
  render();
  const search = document.getElementById('txSearch');
  if (search) {
    search.focus();
    search.setSelectionRange(search.value.length, search.value.length);
  }
}

window.addEventListener('hashchange', render);
render();
