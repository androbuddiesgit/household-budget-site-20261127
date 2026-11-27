// Seed data for Hearth Ledger, the Hartley household's budget.
// Every figure below is the household's own record for October and
// November 2026. The app copies this seed into localStorage on first
// run; after that the household's edits live in the browser, and the
// seed is only used again by the "Reset demo data" button.

export const HOUSEHOLD = {
  name: 'The Hartley household',
  members: ['Dana Hartley', 'Morgan Hartley', 'June Hartley (9)', 'Theo Hartley (6)'],
  home: 'Maple Street, two-bedroom house, mortgage paid monthly',
  currency: 'USD',
};

// Spending categories. `color` is the chart colour, `icon` a one-letter
// mark shown in the category chips. Budgets are per month.
export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#1f5c46', icon: 'H' },
  { id: 'groceries', label: 'Groceries', color: '#4c8a3f', icon: 'G' },
  { id: 'utilities', label: 'Utilities', color: '#2e7f9e', icon: 'U' },
  { id: 'transport', label: 'Transport', color: '#7a6a2f', icon: 'T' },
  { id: 'dining', label: 'Dining out', color: '#c46a2b', icon: 'D' },
  { id: 'entertainment', label: 'Entertainment', color: '#8a5fa0', icon: 'E' },
  { id: 'health', label: 'Health', color: '#b4452f', icon: 'M' },
  { id: 'kids', label: 'Kids & school', color: '#d9a441', icon: 'K' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#5a6b7a', icon: 'S' },
  { id: 'clothing', label: 'Clothing', color: '#a06a7a', icon: 'C' },
  { id: 'other', label: 'Other', color: '#8a8578', icon: 'O' },
];

// Monthly budget per category, November 2026. October uses the same plan.
export const MONTHLY_BUDGETS = {
  housing: 1850,
  groceries: 720,
  utilities: 320,
  transport: 430,
  dining: 280,
  entertainment: 180,
  health: 260,
  kids: 380,
  subscriptions: 68,
  clothing: 120,
  other: 150,
};

// Transactions. `kind` is 'income' or 'expense'; amounts are dollars.
// November is the live month (1–26 Nov); October is the previous month
// so the month switcher and the reports have a second month to show.
export const SEED_TRANSACTIONS = [
  // ---- November 2026: income ----
  { id: 't-nov-01', date: '2026-11-01', desc: 'Salary — Dana Hartley', cat: 'income', kind: 'income', amount: 3250 },
  { id: 't-nov-02', date: '2026-11-15', desc: 'Salary — Morgan Hartley', cat: 'income', kind: 'income', amount: 3250 },
  { id: 't-nov-03', date: '2026-11-20', desc: 'Freelance design — Dana', cat: 'income', kind: 'income', amount: 350 },
  // ---- November 2026: expenses ----
  { id: 't-nov-04', date: '2026-11-01', desc: 'Rent — Maple Street', cat: 'housing', kind: 'expense', amount: 1850 },
  { id: 't-nov-05', date: '2026-11-02', desc: 'Whole Foods Market', cat: 'groceries', kind: 'expense', amount: 186.40 },
  { id: 't-nov-06', date: '2026-11-03', desc: 'Shell fuel', cat: 'transport', kind: 'expense', amount: 52.10 },
  { id: 't-nov-07', date: '2026-11-04', desc: 'City Power — electric bill', cat: 'utilities', kind: 'expense', amount: 142 },
  { id: 't-nov-08', date: '2026-11-05', desc: 'Riverside Gym — family pass', cat: 'health', kind: 'expense', amount: 45 },
  { id: 't-nov-09', date: '2026-11-06', desc: "Trader Joe's", cat: 'groceries', kind: 'expense', amount: 94.75 },
  { id: 't-nov-10', date: '2026-11-07', desc: 'Chipotle — family dinner', cat: 'dining', kind: 'expense', amount: 38.20 },
  { id: 't-nov-11', date: '2026-11-08', desc: 'Streaming bundle (video + music)', cat: 'subscriptions', kind: 'expense', amount: 24 },
  { id: 't-nov-12', date: '2026-11-09', desc: 'Pharmacy — June allergy meds', cat: 'health', kind: 'expense', amount: 62.30 },
  { id: 't-nov-13', date: '2026-11-10', desc: 'Target — winter coats for the kids', cat: 'clothing', kind: 'expense', amount: 87.50 },
  { id: 't-nov-14', date: '2026-11-11', desc: 'Shell fuel', cat: 'transport', kind: 'expense', amount: 48.60 },
  { id: 't-nov-15', date: '2026-11-12', desc: 'Northlink Internet', cat: 'utilities', kind: 'expense', amount: 79 },
  { id: 't-nov-16', date: '2026-11-13', desc: 'School lunch top-up — June & Theo', cat: 'kids', kind: 'expense', amount: 60 },
  { id: 't-nov-17', date: '2026-11-14', desc: 'Olive Garden — date night', cat: 'dining', kind: 'expense', amount: 64.80 },
  { id: 't-nov-18', date: '2026-11-15', desc: 'City Water bill', cat: 'utilities', kind: 'expense', amount: 58 },
  { id: 't-nov-19', date: '2026-11-16', desc: 'Costco — bulk groceries', cat: 'groceries', kind: 'expense', amount: 212.35 },
  { id: 't-nov-20', date: '2026-11-17', desc: 'Movie night — cinema tickets', cat: 'entertainment', kind: 'expense', amount: 42 },
  { id: 't-nov-21', date: '2026-11-18', desc: 'Mobile — two lines', cat: 'utilities', kind: 'expense', amount: 96 },
  { id: 't-nov-22', date: '2026-11-19', desc: 'Haircut — Dana', cat: 'other', kind: 'expense', amount: 35 },
  { id: 't-nov-23', date: '2026-11-20', desc: 'Car insurance — monthly premium', cat: 'transport', kind: 'expense', amount: 132 },
  { id: 't-nov-24', date: '2026-11-21', desc: 'Whole Foods Market', cat: 'groceries', kind: 'expense', amount: 158.90 },
  { id: 't-nov-25', date: '2026-11-22', desc: 'Amazon — household supplies', cat: 'other', kind: 'expense', amount: 73.25 },
  { id: 't-nov-26', date: '2026-11-23', desc: 'Pizza night — delivery', cat: 'dining', kind: 'expense', amount: 41.50 },
  { id: 't-nov-27', date: '2026-11-24', desc: 'Pharmacy — vitamins', cat: 'health', kind: 'expense', amount: 28.40 },
  { id: 't-nov-28', date: '2026-11-25', desc: 'Shell fuel', cat: 'transport', kind: 'expense', amount: 55.75 },
  { id: 't-nov-29', date: '2026-11-26', desc: 'Farmers market', cat: 'groceries', kind: 'expense', amount: 46.20 },
  { id: 't-nov-30', date: '2026-11-26', desc: 'Corner coffee — Dana & Morgan', cat: 'dining', kind: 'expense', amount: 18.60 },
  // ---- October 2026 ----
  { id: 't-oct-01', date: '2026-10-01', desc: 'Salary — Dana Hartley', cat: 'income', kind: 'income', amount: 3250 },
  { id: 't-oct-02', date: '2026-10-01', desc: 'Rent — Maple Street', cat: 'housing', kind: 'expense', amount: 1850 },
  { id: 't-oct-03', date: '2026-10-03', desc: 'Whole Foods Market', cat: 'groceries', kind: 'expense', amount: 201.10 },
  { id: 't-oct-04', date: '2026-10-07', desc: 'Shell fuel', cat: 'transport', kind: 'expense', amount: 49.30 },
  { id: 't-oct-05', date: '2026-10-10', desc: 'Sushi takeaway', cat: 'dining', kind: 'expense', amount: 58.40 },
  { id: 't-oct-06', date: '2026-10-12', desc: 'City Power — electric bill', cat: 'utilities', kind: 'expense', amount: 138 },
  { id: 't-oct-07', date: '2026-10-14', desc: 'Northlink Internet', cat: 'utilities', kind: 'expense', amount: 79 },
  { id: 't-oct-08', date: '2026-10-15', desc: 'Salary — Morgan Hartley', cat: 'income', kind: 'income', amount: 3250 },
  { id: 't-oct-09', date: '2026-10-16', desc: "Trader Joe's", cat: 'groceries', kind: 'expense', amount: 176.80 },
  { id: 't-oct-10', date: '2026-10-18', desc: 'Kids — school trip fee', cat: 'kids', kind: 'expense', amount: 120 },
  { id: 't-oct-11', date: '2026-10-20', desc: 'Shell fuel', cat: 'transport', kind: 'expense', amount: 51.20 },
  { id: 't-oct-12', date: '2026-10-22', desc: 'Dentist — Theo check-up', cat: 'health', kind: 'expense', amount: 84.60 },
  { id: 't-oct-13', date: '2026-10-24', desc: 'Burger night out', cat: 'dining', kind: 'expense', amount: 72.15 },
  { id: 't-oct-14', date: '2026-10-26', desc: 'Costco — bulk groceries', cat: 'groceries', kind: 'expense', amount: 143.50 },
  { id: 't-oct-15', date: '2026-10-28', desc: 'Streaming bundle (video + music)', cat: 'subscriptions', kind: 'expense', amount: 24 },
  { id: 't-oct-16', date: '2026-10-30', desc: 'Car wash & top-up fuel', cat: 'transport', kind: 'expense', amount: 44.80 },
];

// Recurring bills. `day` is the day of the month it falls due, `paid`
// whether this month's one is settled. The Bills view toggles `paid`.
export const SEED_BILLS = [
  { id: 'b-rent', name: 'Rent — Maple Street', amount: 1850, day: 1, paid: true, note: 'Standing order' },
  { id: 'b-gym', name: 'Riverside Gym — family pass', amount: 45, day: 5, paid: true, note: 'Direct debit' },
  { id: 'b-stream', name: 'Streaming bundle', amount: 24, day: 9, paid: true, note: 'Card' },
  { id: 'b-power', name: 'City Power — electric', amount: 142, day: 12, paid: true, note: 'Varies with usage' },
  { id: 'b-net', name: 'Northlink Internet', amount: 79, day: 15, paid: false, note: 'Fixed plan' },
  { id: 'b-water', name: 'City Water', amount: 58, day: 18, paid: false, note: 'Varies with usage' },
  { id: 'b-mobile', name: 'Mobile — two lines', amount: 96, day: 21, paid: false, note: 'Fixed plan' },
  { id: 'b-carins', name: 'Car insurance', amount: 132, day: 25, paid: true, note: 'Monthly premium' },
  { id: 'b-homeins', name: 'Home insurance', amount: 88, day: 28, paid: false, note: 'Monthly premium' },
];

// Savings goals. `saved` is what is already in the pot.
export const SEED_GOALS = [
  { id: 'g-emergency', name: 'Emergency fund', saved: 7400, target: 10000, note: 'Six months of essentials, kept in a separate savings account.' },
  { id: 'g-vacation', name: 'Family vacation — coast trip', saved: 1850, target: 3000, note: 'A week at the coast next summer, kids included.' },
  { id: 'g-car', name: 'Next car', saved: 4200, target: 12000, note: 'Replace the 2014 hatchback when it gives up.' },
  { id: 'g-kitchen', name: 'Kitchen refresh', saved: 640, target: 2400, note: 'New worktops and a paint job, done in stages.' },
];

// Month-by-month history for the Reports view (June–October are closed
// months; November is the live month, still in progress).
export const MONTH_HISTORY = [
  { month: '2026-06', income: 6400, spent: 5120 },
  { month: '2026-07', income: 6500, spent: 4980 },
  { month: '2026-08', income: 6500, spent: 5340 },
  { month: '2026-09', income: 6850, spent: 5210 },
  { month: '2026-10', income: 6500, spent: 3093 },
  { month: '2026-11', income: 6850, spent: 3833 },
];

// Months the app knows about, newest first. The month switcher offers
// these; data outside them is not in the seed.
export const KNOWN_MONTHS = ['2026-11', '2026-10'];
