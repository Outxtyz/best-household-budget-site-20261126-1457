// Hearth data: one household's example figures for November 2026, plus the
// tiny store that keeps every change on this device (localStorage, no server).
export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f5f8f' },
  { id: 'groceries', label: 'Groceries', color: '#2e7d5b' },
  { id: 'transport', label: 'Transport', color: '#247a7a' },
  { id: 'utilities', label: 'Utilities', color: '#b97e1e' },
  { id: 'dining', label: 'Dining out', color: '#a34a72' },
  { id: 'entertainment', label: 'Entertainment', color: '#6a4f9e' },
  { id: 'health', label: 'Health', color: '#b3402e' },
  { id: 'kids', label: 'Kids & school', color: '#4a7a2e' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#5b7a8c' },
  { id: 'savings', label: 'Savings', color: '#2e7d5b' },
  { id: 'other', label: 'Other', color: '#8a8378' },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export const MONTHS = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

const STORE_KEY = 'hearth-budget-v1';

function seedTransactions() {
  // id, date (2026-11-*), description, category, amount (negative = spent)
  const rows = [
    ['2026-11-01', 'Rent — Maple Court Apt 4B', 'housing', -1450],
    ['2026-11-01', 'Salary — Maya Rivera', 'other', 3850],
    ['2026-11-02', 'Whole Foods weekly shop', 'groceries', -186.4],
    ['2026-11-03', 'Metro monthly pass', 'transport', -98],
    ['2026-11-03', 'Electric bill — City Power', 'utilities', -112.75],
    ['2026-11-04', 'School lunch money — Leo', 'kids', -45],
    ['2026-11-05', 'Salary — Daniel Rivera', 'other', 2900],
    ['2026-11-06', 'Trader Joe\u2019s top-up', 'groceries', -74.2],
    ['2026-11-07', 'Family pizza night', 'dining', -48.5],
    ['2026-11-08', 'Cinema — two tickets + snacks', 'entertainment', -36],
    ['2026-11-09', 'Pharmacy — flu medicine', 'health', -28.9],
    ['2026-11-10', 'Gas — Shell, 11.2 gal', 'transport', -41.3],
    ['2026-11-11', 'Internet + mobile bundle', 'utilities', -129],
    ['2026-11-12', 'Streaming — movies + music', 'subscriptions', -32.98],
    ['2026-11-13', 'Costco bulk shop', 'groceries', -214.6],
    ['2026-11-14', 'School trip — Leo', 'kids', -60],
    ['2026-11-15', 'Freelance — logo design', 'other', 420],
    ['2026-11-16', 'Dentist check-up — Maya', 'health', -85],
    ['2026-11-17', 'Lunch with the team', 'dining', -24.75],
    ['2026-11-18', 'Bus fare top-up', 'transport', -20],
    ['2026-11-19', 'Water bill', 'utilities', -58.4],
    ['2026-11-20', 'Whole Foods weekly shop', 'groceries', -168.9],
    ['2026-11-21', 'Board games night snacks', 'entertainment', -22.4],
    ['2026-11-22', 'Kids\u2019 winter jackets', 'kids', -96],
    ['2026-11-23', 'Takeaway Thai', 'dining', -39.8],
    ['2026-11-24', 'Gym membership', 'subscriptions', -29],
    ['2026-11-25', 'Transfer to emergency fund', 'savings', -500],
    ['2026-11-26', 'Thanksgiving groceries', 'groceries', -142.35],
  ];
  return rows.map(([date, description, category, amount], i) => ({
    id: `t${String(i + 1).padStart(3, '0')}`,
    date,
    description,
    category,
    amount,
  }));
}

export function seedState() {
  return {
    household: 'The Rivera Household',
    month: 'November 2026',
    income: [
      { id: 'inc1', source: 'Salary — Maya Rivera', amount: 3850, frequency: 'Monthly' },
      { id: 'inc2', source: 'Salary — Daniel Rivera', amount: 2900, frequency: 'Monthly' },
      { id: 'inc3', source: 'Freelance — logo design', amount: 420, frequency: 'This month' },
    ],
    budgets: {
      housing: 1450,
      groceries: 820,
      transport: 260,
      utilities: 320,
      dining: 220,
      entertainment: 150,
      health: 180,
      kids: 300,
      subscriptions: 75,
      savings: 500,
      other: 100,
    },
    transactions: seedTransactions(),
    goals: [
      { id: 'g1', name: 'Emergency fund', target: 10000, saved: 6850, deadline: 'Jun 2027' },
      { id: 'g2', name: 'Family vacation — Oregon coast', target: 2400, saved: 1290, deadline: 'Aug 2027' },
      { id: 'g3', name: 'New car — replace the 2011 Civic', target: 8000, saved: 1750, deadline: 'Dec 2027' },
    ],
    trend: [
      { month: 'Jun', income: 6920, spent: 4810 },
      { month: 'Jul', income: 7180, spent: 5240 },
      { month: 'Aug', income: 7050, spent: 4985 },
      { month: 'Sep', income: 7310, spent: 5120 },
      { month: 'Oct', income: 7170, spent: 5390 },
      { month: 'Nov', income: 7170, spent: 0 }, // November spend is computed live
    ],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(STORE_KEY);
  return seedState();
}

export function money(n) {
  const sign = n < 0 ? '−' : '';
  return `${sign}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function money0(n) {
  const sign = n < 0 ? '−' : '';
  return `${sign}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function spentByCategory(state) {
  const out = {};
  for (const t of state.transactions) {
    if (t.amount < 0 && t.category !== 'savings') out[t.category] = (out[t.category] || 0) + -t.amount;
  }
  return out;
}

export function totalIncome(state) {
  return state.income.reduce((s, i) => s + i.amount, 0);
}

export function totalSpent(state) {
  // Money actually spent. Transfers into savings are not spending — they are
  // counted separately as saved, so this matches the donut on the dashboard.
  return state.transactions.reduce(
    (s, t) => s + (t.amount < 0 && t.category !== 'savings' ? -t.amount : 0),
    0,
  );
}

export function totalSaved(state) {
  return state.transactions.reduce(
    (s, t) => s + (t.amount < 0 && t.category === 'savings' ? -t.amount : 0),
    0,
  );
}

export function totalEarned(state) {
  return state.transactions.reduce((s, t) => s + (t.amount > 0 ? t.amount : 0), 0);
}

export function nextId(state, prefix) {
  const nums = state.transactions
    .map((t) => Number(String(t.id).replace(/^\D+/, '')))
    .filter((n) => Number.isFinite(n));
  return `${prefix}${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, '0')}`;
}

export function prettyDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[m - 1]} ${d}, ${y}`;
}
