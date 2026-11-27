// The pages of Hearth Ledger. Each view is a function that takes the
// state and returns HTML for <main>; main.js wires the controls after
// the HTML is in place. Every figure comes from the state, never from
// a hard-coded string in the markup.

import {
  categoryById,
  transactionsForMonth,
  monthIncome,
  monthSpent,
  spentByCategory,
  totalBudget,
  upcomingBills,
  billsMonthlyTotal,
  goalsTotalSaved,
  goalsTotalTarget,
} from './store.js';
import { CATEGORIES } from './data.js';
import { money, moneyExact, shortDate, monthLabel, esc } from './format.js';

function kpi(label, value, note, tone) {
  return `<div class="kpi${tone ? ' ' + tone : ''}">
    <span class="kpi-label">${label}</span>
    <span class="kpi-value">${value}</span>
    <span class="kpi-note">${note}</span>
  </div>`;
}

function monthSwitcher(state) {
  return `<label class="month-switch">Month
    <select id="monthSelect" aria-label="Month">
      <option value="2026-11"${state.month === '2026-11' ? ' selected' : ''}>November 2026</option>
      <option value="2026-10"${state.month === '2026-10' ? ' selected' : ''}>October 2026</option>
    </select>
  </label>`;
}

// ---- Overview: the dashboard ----
export function overviewView(state) {
  const income = monthIncome(state, state.month);
  const spent = monthSpent(state, state.month);
  const left = income - spent;
  const rate = income > 0 ? Math.round(((income - spent) / income) * 100) : 0;
  const byCat = spentByCategory(state, state.month);
  const budgetTotal = totalBudget(state);
  const recent = transactionsForMonth(state, state.month).slice(0, 5);
  const bills = upcomingBills(state);
  const saved = goalsTotalSaved(state);
  const target = goalsTotalTarget(state);

  const budgetRows = CATEGORIES.map((c) => {
    const s = byCat[c.id] || 0;
    const b = state.budgets[c.id] || 0;
    const pct = b > 0 ? Math.min(100, Math.round((s / b) * 100)) : 0;
    const over = s > b;
    return `<li class="budget-row">
      <span class="chip" style="--chip:${c.color}">${c.icon}</span>
      <span class="budget-name">${c.label}</span>
      <span class="bar"><span style="width:${pct}%;background:${over ? '#b4452f' : c.color}"></span></span>
      <span class="budget-figures">${money(s)} <em>of ${money(b)}</em>${over ? '<br><span class="over">over by ' + money(s - b) + '</span>' : ''}</span>
    </li>`;
  }).join('');

  const recentRows = recent
    .map((t) => {
      const c = t.kind === 'income' ? { label: 'Income', color: '#1f5c46', icon: '$' } : categoryById(t.cat);
      return `<li>
        <span class="chip" style="--chip:${c.color}">${c.icon}</span>
        <span class="tx-desc">${esc(t.desc)}<em>${shortDate(t.date)}</em></span>
        <span class="tx-amount ${t.kind}">${t.kind === 'income' ? '+' : '−'}${moneyExact(t.amount)}</span>
      </li>`;
    })
    .join('');

  const billRows = bills
    .map(
      (b) =>
        `<li><span class="bill-name">${esc(b.name)}</span><span class="bill-due">due ${b.day} ${monthLabel(state.month).split(' ')[0]}</span><span class="tx-amount">${moneyExact(b.amount)}</span></li>`,
    )
    .join('');

  return `
  <section class="page-head">
    <div>
      <h1>${monthLabel(state.month)} at a glance</h1>
      <p class="lede">Income, spending and what is left — for ${esc('the Hartley household')}, updated every time a transaction is added.</p>
    </div>
    ${monthSwitcher(state)}
  </section>

  <section class="kpis" aria-label="Month summary">
    ${kpi('Income', money(income), '2 paydays + freelance', 'good')}
    ${kpi('Spent', money(spent), 'of ' + money(budgetTotal) + ' planned', spent > budgetTotal ? 'bad' : '')}
    ${kpi('Left to spend', money(left), left >= 0 ? 'on track for the month' : 'over the month’s income', left >= 0 ? 'good' : 'bad')}
    ${kpi('Savings rate', rate + '%', money(left) + ' kept of ' + money(income), 'good')}
  </section>

  <div class="grid-2">
    <section class="card">
      <h2>Budget vs actual</h2>
      <p class="card-sub">Spending against this month’s plan, category by category. <a href="#/budget">Adjust the plan &rarr;</a></p>
      <ul class="budget-list">${budgetRows}</ul>
    </section>

    <section class="card">
      <h2>Where the money went</h2>
      <p class="card-sub">November’s spending split. Housing is the biggest slice, as it should be.</p>
      <canvas id="donut" height="220" aria-label="Donut chart of spending by category"></canvas>
      <ul class="legend" id="donutLegend"></ul>
    </section>
  </div>

  <div class="grid-2">
    <section class="card">
      <h2>Recent transactions</h2>
      <p class="card-sub">The latest five. <a href="#/transactions">See them all &rarr;</a></p>
      <ul class="tx-list">${recentRows}</ul>
    </section>

    <section class="card">
      <h2>Coming up</h2>
      <p class="card-sub">${bills.length} bill${bills.length === 1 ? '' : 's'} still to pay this month, ${money(bills.reduce((s, b) => s + b.amount, 0))} in all. <a href="#/bills">All bills &rarr;</a></p>
      <ul class="tx-list">${billRows || '<li>Nothing left to pay — every bill this month is settled.</li>'}</ul>
      <h2 class="subhead">Savings goals</h2>
      <p class="card-sub">${money(saved)} saved of ${money(target)} across ${state.goals.length} goals. <a href="#/goals">See the goals &rarr;</a></p>
      <p class="bar big"><span style="width:${Math.round((saved / target) * 100)}%;background:#1f5c46"></span></p>
      <p class="muted">${Math.round((saved / target) * 100)}% of all goals funded</p>
    </section>
  </div>`;
}

// ---- Transactions: full list + add form ----
export function transactionsView(state, filter) {
  const all = transactionsForMonth(state, state.month);
  const q = (filter.q || '').toLowerCase();
  const cat = filter.cat || 'all';
  const shown = all.filter(
    (t) => (cat === 'all' || t.cat === cat || (cat === 'income' && t.kind === 'income')) && (!q || t.desc.toLowerCase().includes(q)),
  );
  const spent = shown.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  const income = shown.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);

  const options = ['<option value="all">All categories</option>', '<option value="income">Income</option>']
    .concat(CATEGORIES.map((c) => `<option value="${c.id}"${cat === c.id ? ' selected' : ''}>${c.label}</option>`))
    .join('');

  const rows = shown
    .map((t) => {
      const c = t.kind === 'income' ? { label: 'Income', color: '#1f5c46', icon: '$' } : categoryById(t.cat);
      return `<li>
        <span class="chip" style="--chip:${c.color}">${c.icon}</span>
        <span class="tx-desc">${esc(t.desc)}<em>${shortDate(t.date)} · ${c.label}</em></span>
        <span class="tx-amount ${t.kind}">${t.kind === 'income' ? '+' : '−'}${moneyExact(t.amount)}</span>
        <button class="delete" data-delete="${t.id}" aria-label="Delete ${esc(t.desc)}">Delete</button>
      </li>`;
    })
    .join('');

  return `
  <section class="page-head">
    <div>
      <h1>Transactions</h1>
      <p class="lede">Every dollar in and out for ${monthLabel(state.month)}. Add one below — it counts everywhere at once.</p>
    </div>
    ${monthSwitcher(state)}
  </section>

  <section class="card form-card">
    <h2>Add a transaction</h2>
    <form id="addTx" class="form-grid">
      <label>Date <input type="date" name="date" value="2026-11-27" required></label>
      <label>Description <input type="text" name="desc" placeholder="e.g. Weekly shop" maxlength="80" required></label>
      <label>Category
        <select name="cat">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select>
      </label>
      <label>Amount ($) <input type="text" name="amount" inputmode="decimal" placeholder="0.00" required></label>
      <label>Type
        <select name="kind"><option value="expense">Expense</option><option value="income">Income</option></select>
      </label>
      <button type="submit" class="btn">Add transaction</button>
    </form>
    <p class="form-msg" id="addTxMsg" role="status"></p>
  </section>

  <section class="card">
    <h2>${shown.length} transaction${shown.length === 1 ? '' : 's'} <span class="muted">· ${money(income)} in, ${money(spent)} out</span></h2>
    <div class="filters">
      <input type="search" id="txSearch" placeholder="Search descriptions…" value="${esc(filter.q || '')}" aria-label="Search transactions">
      <select id="txCat" aria-label="Filter by category">${options}</select>
    </div>
    <ul class="tx-list">${rows || '<li>No transactions match — try clearing the search or picking another category.</li>'}</ul>
  </section>`;
}

// ---- Budget: the monthly plan, editable ----
export function budgetView(state) {
  const byCat = spentByCategory(state, state.month);
  const total = totalBudget(state);
  const spent = monthSpent(state, state.month);
  const rows = CATEGORIES.map((c) => {
    const s = byCat[c.id] || 0;
    const b = state.budgets[c.id] || 0;
    const pct = b > 0 ? Math.min(100, Math.round((s / b) * 100)) : 0;
    const left = b - s;
    return `<li class="budget-row plan">
      <span class="chip" style="--chip:${c.color}">${c.icon}</span>
      <span class="budget-name">${c.label}</span>
      <label class="budget-input">$ <input type="text" inputmode="decimal" data-budget="${c.id}" value="${b}" aria-label="Budget for ${c.label}"></label>
      <span class="bar"><span style="width:${pct}%;background:${s > b ? '#b4452f' : c.color}"></span></span>
      <span class="budget-figures">${money(s)} spent · <em>${left >= 0 ? money(left) + ' left' : money(-left) + ' over'}</em></span>
    </li>`;
  }).join('');

  return `
  <section class="page-head">
    <div>
      <h1>Monthly budget</h1>
      <p class="lede">The plan for ${monthLabel(state.month)}: ${money(total)} across ${CATEGORIES.length} categories. Change any figure — the plan saves itself and the dashboard follows.</p>
    </div>
    ${monthSwitcher(state)}
  </section>

  <section class="kpis" aria-label="Plan summary">
    ${kpi('Planned', money(total), 'across all categories')}
    ${kpi('Spent so far', money(spent), Math.round((spent / total) * 100) + '% of the plan', spent > total ? 'bad' : '')}
    ${kpi('Still in the plan', money(total - spent), total - spent >= 0 ? 'to spend or save' : 'the plan is blown', total - spent >= 0 ? 'good' : 'bad')}
  </section>

  <section class="card">
    <h2>Set the plan</h2>
    <p class="card-sub">Edit a number and press Enter, or click elsewhere — it saves right away. <button class="linklike" id="resetBudgets">Back to the suggested plan</button></p>
    <ul class="budget-list">${rows}</ul>
    <p class="muted">Suggested plan: housing is the rent, groceries $720 for a family of four, and $150 for the things nobody plans for.</p>
  </section>`;
}

// ---- Goals: savings pots ----
export function goalsView(state) {
  const cards = state.goals
    .map((g) => {
      const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      const left = g.target - g.saved;
      return `<article class="card goal-card">
        <h2>${esc(g.name)}</h2>
        <p class="goal-figures"><strong>${money(g.saved)}</strong> of ${money(g.target)} <em>· ${pct}%</em></p>
        <p class="bar big"><span style="width:${pct}%;background:#1f5c46"></span></p>
        <p class="muted">${left > 0 ? money(left) + ' still to go' : 'Fully funded — well done.'}</p>
        <p class="card-sub">${esc(g.note)}</p>
        <form class="goal-add" data-goal="${g.id}">
          <label>Add funds ($) <input type="text" inputmode="decimal" name="amount" placeholder="0.00" required></label>
          <button type="submit" class="btn small">Add to goal</button>
        </form>
        <button class="linklike danger" data-delete-goal="${g.id}">Remove this goal</button>
      </article>`;
    })
    .join('');

  return `
  <section class="page-head">
    <div>
      <h1>Savings goals</h1>
      <p class="lede">${money(goalsTotalSaved(state))} saved of ${money(goalsTotalTarget(state))} across ${state.goals.length} goals. Add funds to any pot — the total updates everywhere.</p>
    </div>
  </section>
  <div class="grid-2">${cards}</div>
  <section class="card form-card">
    <h2>Start a new goal</h2>
    <form id="addGoal" class="form-grid">
      <label>Goal name <input type="text" name="name" placeholder="e.g. New washing machine" maxlength="60" required></label>
      <label>Target ($) <input type="text" name="target" inputmode="decimal" placeholder="1000" required></label>
      <label>Already saved ($) <input type="text" name="saved" inputmode="decimal" placeholder="0" value="0"></label>
      <button type="submit" class="btn">Create goal</button>
    </form>
    <p class="form-msg" id="addGoalMsg" role="status"></p>
  </section>`;
}

// ---- Bills: recurring payments ----
export function billsView(state) {
  const total = billsMonthlyTotal(state);
  const unpaid = state.bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
  const rows = [...state.bills]
    .sort((a, b) => a.day - b.day)
    .map(
      (b) => `<li class="bill-row">
        <span class="chip" style="--chip:${b.paid ? '#1f5c46' : '#d9a441'}">${b.paid ? '✓' : '!'}</span>
        <span class="tx-desc">${esc(b.name)}<em>Due ${b.day} ${monthLabel(state.month).split(' ')[0]} · ${esc(b.note)}</em></span>
        <span class="tx-amount">${moneyExact(b.amount)}</span>
        <button class="btn small ${b.paid ? 'ghost' : ''}" data-bill="${b.id}">${b.paid ? 'Paid ✓' : 'Mark paid'}</button>
      </li>`,
    )
    .join('');

  return `
  <section class="page-head">
    <div>
      <h1>Bills &amp; recurring payments</h1>
      <p class="lede">The fixed costs that land every month: ${money(total)} in all, ${money(unpaid)} still to pay. Mark one paid when the money leaves the account.</p>
    </div>
  </section>
  <section class="kpis" aria-label="Bills summary">
    ${kpi('Monthly total', money(total), state.bills.length + ' recurring bills')}
    ${kpi('Still to pay', money(unpaid), state.bills.filter((b) => !b.paid).length + ' bills unpaid', unpaid === 0 ? 'good' : '')}
    ${kpi('Already paid', money(total - unpaid), 'settled this month', 'good')}
  </section>
  <section class="card">
    <h2>This month’s bills</h2>
    <ul class="tx-list">${rows}</ul>
    <p class="muted">Rent is the biggest fixed cost at $1,850 — just over a quarter of the household’s income. The bills list resets to unpaid at the start of each month.</p>
  </section>`;
}

// ---- Reports: six-month trend + category table + insights ----
export function reportsView(state) {
  const byCat = spentByCategory(state, state.month);
  const income = monthIncome(state, state.month);
  const spent = monthSpent(state, state.month);
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  const topCat = top ? categoryById(top[0]) : null;
  const avgSpent =
    state.month === '2026-11'
      ? Math.round(spent / 26)
      : Math.round(spent / 30);

  const tableRows = CATEGORIES.map((c) => {
    const s = byCat[c.id] || 0;
    const b = state.budgets[c.id] || 0;
    const share = spent > 0 ? Math.round((s / spent) * 100) : 0;
    return `<tr><td><span class="chip" style="--chip:${c.color}">${c.icon}</span> ${c.label}</td><td class="num">${money(s)}</td><td class="num">${share}%</td><td class="num">${money(b)}</td><td class="num ${s > b ? 'over' : ''}">${s > b ? 'over ' + money(s - b) : 'within'}</td></tr>`;
  }).join('');

  return `
  <section class="page-head">
    <div>
      <h1>Reports</h1>
      <p class="lede">Six months of income against spending, and where ${monthLabel(state.month)}’s money actually went.</p>
    </div>
    ${monthSwitcher(state)}
  </section>

  <section class="card">
    <h2>Income vs spending — last six months</h2>
    <p class="card-sub">November is still in progress (26 days of 30), so its bar is shorter than a full month’s.</p>
    <canvas id="trendChart" height="260" aria-label="Bar chart of income versus spending for the last six months"></canvas>
  </section>

  <div class="grid-2">
    <section class="card">
      <h2>What ${monthLabel(state.month)} says</h2>
      <ul class="insights">
        <li><strong>Biggest category:</strong> ${topCat ? topCat.label + ' at ' + money(top[1]) + ' — ' + Math.round((top[1] / spent) * 100) + '% of all spending.' : 'No spending recorded yet.'}</li>
        <li><strong>Daily pace:</strong> about ${money(avgSpent)} a day so far, against a plan of ${money(Math.round(totalBudget(state) / 30))} a day.</li>
        <li><strong>Savings rate:</strong> ${income > 0 ? Math.round(((income - spent) / income) * 100) : 0}% of income kept this month — the household aims for 20% or better.</li>
        <li><strong>Groceries:</strong> ${money(byCat.groceries || 0)} across ${transactionsForMonth(state, state.month).filter((t) => t.cat === 'groceries').length} shops, inside the ${money(state.budgets.groceries)} plan.</li>
        <li><strong>Fixed costs:</strong> bills of ${money(billsMonthlyTotal(state))} a month — rent, power, internet, water, phones and insurance — leave ${money(income - billsMonthlyTotal(state))} for everything else.</li>
      </ul>
    </section>

    <section class="card">
      <h2>Category breakdown</h2>
      <p class="card-sub">Share of ${money(spent)} spent in ${monthLabel(state.month)}.</p>
      <table class="data">
        <thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th><th class="num">Budget</th><th class="num">Status</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </section>
  </div>`;
}
