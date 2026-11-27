# Hearth Ledger — household-budget-site-20261127

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/androbuddiesgit/household-budget-site-20261127/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/androbuddiesgit/household-budget-site-20261127/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Hearth Ledger** is a household budget site for one family — the Hartleys, two adults and two kids on Maple Street. Six sections, each reached by a link: an Overview dashboard (income, spending, what is left, savings rate, budget-vs-actual bars, a spending donut, recent transactions and upcoming bills), Transactions (add, search, filter by category, delete), a monthly Budget planner (edit any category's plan and it saves itself), Savings Goals (add funds, start a new goal), Bills (nine recurring payments, mark paid), and Reports (a six-month income-vs-spending chart, a category breakdown table and plain-language insights).

Every figure is real and consistent: November 2026 income of $6,850 (two salaries plus freelance) against $3,833 spent so far, October 2026 as a second month to switch to, and a June–November history behind the reports. Nothing is a placeholder — every control does what it says, and every edit is stored in the browser's localStorage, so the household's own numbers survive a reload.

## Run it

Serve `app/` with any static server and open `index.html`, for example:

```sh
python3 -m http.server 8080 --directory app
```

Then open http://localhost:8080 in a desktop browser, or at a phone size. No build step, no framework, no network request at runtime — charts are hand-drawn on canvas, and the only font is the system one.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `app/` + `screenshots/` to `/output` and writes `dossier.json`.
- `app/index.html` + `app/styles.css` — the shell and the whole design.
- `app/main.js` — routing and wiring every control.
- `app/views.js` — the six pages.
- `app/store.js` — state, localStorage persistence and the sums.
- `app/charts.js` — the hand-drawn bar chart and donut.
- `app/format.js` — money and date formatting.
- `app/data.js` — the household's seed ledger (categories, budgets, transactions, bills, goals, history).
- `screenshots/` — 4 real renders of the site in a browser (overview, transactions, goals, phone).
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
