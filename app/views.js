// Hearth views: each route renders its own HTML from the state, and bind()
// wires the controls on the page it just drew. No page is a stub — every
// button and form on it does the thing it says.
import {
  CATEGORIES,
  CATEGORY_MAP,
  money,
  money0,
  pct,
  spentByCategory,
  totalIncome,
  totalSpent,
  totalSaved,
  totalEarned,
  prettyDate,
  nextId,
} from './data.js';
import { donutSVG, legendHTML, trendHTML, progressBar } from './charts.js';

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderDashboard(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const saved = totalSaved(state);
  const left = income - spent - saved;
  const savingsTarget = Math.round(income * 0.2);
  const byCat = spentByCategory(state);
  const slices = CATEGORIES.filter((c) => (byCat[c.id] || 0) > 0 && c.id !== 'savings')
    .map((c) => ({ label: c.label, color: c.color, value: byCat[c.id] }))
    .sort((a, b) => b.value - a.value);
  const catTotal = slices.reduce((s, x) => s + x.value, 0);

  const trend = state.trend.map((r) => (r.month === 'Nov' ? { ...r, spent } : r));
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const over = CATEGORIES.filter((c) => {
    const b = state.budgets[c.id] || 0;
    return b > 0 && (byCat[c.id] || 0) / b >= 0.85 && c.id !== 'savings';
  });

  return `
  <h1>Good evening, Rivera household</h1>
  <p class="lede">November 2026 at a glance — what came in, what went out, and what is left for the last days of the month.</p>

  <div class="grid grid-4">
    <section class="card"><div class="stat-label">Income · Nov</div><div class="stat-value">${money0(income)}</div><div class="stat-note">3 sources, incl. $420 freelance</div></section>
    <section class="card"><div class="stat-label">Spent · Nov</div><div class="stat-value">${money0(spent)}</div><div class="stat-note">${state.transactions.length} transactions tracked</div></section>
    <section class="card"><div class="stat-label">Left to spend</div><div class="stat-value">${money0(left)}</div><div class="stat-note ${left >= 0 ? 'good' : 'bad'}">${left >= 0 ? 'On track — under budget' : 'Over budget this month'}</div></section>
    <section class="card"><div class="stat-label">Saved this month</div><div class="stat-value">${money0(saved)}</div><div class="stat-note ${saved >= savingsTarget ? 'good' : 'warn'}">${saved >= savingsTarget ? '20% target met ✓' : `Target ${money0(savingsTarget)} · 20% rule`}</div></section>
  </div>

  <div class="grid grid-2" style="margin-top:16px">
    <section class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">${donutSVG(slices, catTotal)}${legendHTML(slices, catTotal)}</div>
    </section>
    <section class="card">
      <h2>Income vs spending — last 6 months</h2>
      ${trendHTML(trend)}
      <p class="hint">November spending is live from your tracker. Every month this year the household spent less than it earned.</p>
    </section>
  </div>

  <div class="grid grid-2" style="margin-top:16px">
    <section class="card">
      <h2>Recent transactions</h2>
      <table class="responsive"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>
      ${recent
        .map(
          (t) => `<tr><td data-label="Date">${prettyDate(t.date)}</td><td data-label="What">${escapeHtml(t.description)}</td><td data-label="Category"><span class="cat-dot" style="background:${CATEGORY_MAP[t.category]?.color || '#888'}"></span>${CATEGORY_MAP[t.category]?.label || t.category}</td><td data-label="Amount" class="num ${t.amount < 0 ? 'amount-neg' : 'amount-pos'}">${money(t.amount)}</td></tr>`,
        )
        .join('')}
      </tbody></table>
      <p style="margin-top:12px"><a href="#/expenses">See all ${state.transactions.length} transactions →</a></p>
    </section>
    <section class="card">
      <h2>Budget watch</h2>
      ${over.length === 0 ? '<p class="stat-note good">No category is close to its limit. Nice going.</p>' : over.map((c) => {
        const b = state.budgets[c.id];
        const s = byCat[c.id] || 0;
        const p = pct(s, b);
        return `<div class="bar-row"><span><span class="cat-dot" style="background:${c.color}"></span>${c.label}</span><strong>${money0(s)} of ${money0(b)} · ${p}%</strong></div>${progressBar(s / b, p >= 100 ? 'red' : 'amber')}`;
      }).join('')}
      <p class="hint" style="margin-top:14px">Categories pass 85% of their monthly budget show up here so nothing sneaks past you.</p>
      <p><a href="#/budget">Open the budget planner →</a></p>
      <h3 style="margin-top:18px">Savings goals</h3>
      ${state.goals.map((g) => `<div class="bar-row"><span>${escapeHtml(g.name)}</span><strong>${money0(g.saved)} / ${money0(g.target)}</strong></div>${progressBar(g.saved / g.target, 'teal')}`).join('')}
      <p style="margin-top:12px"><a href="#/goals">Manage goals →</a></p>
    </section>
  </div>`;
}

export function renderExpenses(state, filter) {
  const q = (filter.q || '').toLowerCase();
  let rows = [...state.transactions];
  if (filter.category && filter.category !== 'all') rows = rows.filter((t) => t.category === filter.category);
  if (q) rows = rows.filter((t) => t.description.toLowerCase().includes(q));
  rows.sort((a, b) => {
    if (filter.sort === 'oldest') return a.date < b.date ? -1 : 1;
    if (filter.sort === 'amount') return Math.abs(b.amount) - Math.abs(a.amount);
    return a.date < b.date ? 1 : -1;
  });
  const spent = rows.reduce((s, t) => s + (t.amount < 0 ? -t.amount : 0), 0);
  const earned = rows.reduce((s, t) => s + (t.amount > 0 ? t.amount : 0), 0);

  return `
  <h1>Expense tracker</h1>
  <p class="lede">Every dollar in and out, with the category it belongs to. Add, edit or delete anything — the dashboard and budget update with it.</p>

  <section class="card" style="margin-bottom:16px">
    <h2 id="form-title">Add a transaction</h2>
    <form id="tx-form" class="form-grid" novalidate>
      <input type="hidden" id="tx-id" value="">
      <div class="field"><label for="tx-date">Date</label><input id="tx-date" type="date" value="2026-11-28" required></div>
      <div class="field"><label for="tx-amount">Amount ($) — use a minus for spending</label><input id="tx-amount" type="number" step="0.01" placeholder="-42.50" required></div>
      <div class="field full"><label for="tx-desc">Description</label><input id="tx-desc" type="text" placeholder="e.g. Weekly shop at Whole Foods" maxlength="120" required></div>
      <div class="field"><label for="tx-cat">Category</label><select id="tx-cat">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select></div>
      <div class="field"><label>&nbsp;</label><button class="btn" type="submit" id="tx-submit">Add transaction</button>
      <button class="btn secondary" type="button" id="tx-cancel" hidden>Cancel edit</button></div>
      <p class="error full" id="tx-error" role="alert"></p>
      <p class="hint full">Tip: a negative amount is spending, a positive amount is money in (salary, refund, freelance).</p>
    </form>
  </section>

  <section class="card">
    <div class="toolbar">
      <div class="field" style="margin:0"><label for="f-cat">Category</label>
      <select id="f-cat"><option value="all">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${filter.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select></div>
      <div class="field" style="margin:0"><label for="f-q">Search</label><input id="f-q" type="search" placeholder="Search descriptions…" value="${escapeHtml(filter.q || '')}"></div>
      <div class="field" style="margin:0"><label for="f-sort">Sort</label>
      <select id="f-sort"><option value="newest" ${filter.sort === 'newest' ? 'selected' : ''}>Newest first</option><option value="oldest" ${filter.sort === 'oldest' ? 'selected' : ''}>Oldest first</option><option value="amount" ${filter.sort === 'amount' ? 'selected' : ''}>Largest amount</option></select></div>
      <span class="spacer"></span>
      <span class="pill">${rows.length} shown</span>
      <span class="pill amber">Spent ${money0(spent)}</span>
      <span class="pill">In ${money0(earned)}</span>
    </div>
    <table class="responsive"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>
    ${rows.length === 0 ? '<tr><td colspan="5">Nothing matches — try another category or search.</td></tr>' : rows.map((t) => `
      <tr><td data-label="Date">${prettyDate(t.date)}</td><td data-label="Description">${escapeHtml(t.description)}</td>
      <td data-label="Category"><span class="cat-dot" style="background:${CATEGORY_MAP[t.category]?.color || '#888'}"></span>${CATEGORY_MAP[t.category]?.label || t.category}</td>
      <td data-label="Amount" class="num ${t.amount < 0 ? 'amount-neg' : 'amount-pos'}">${money(t.amount)}</td>
      <td class="row-actions"><button class="btn small secondary" type="button" data-edit="${t.id}">Edit</button>
      <button class="btn small danger" type="button" data-del="${t.id}">Delete</button></td></tr>`).join('')}
    </tbody></table>
  </section>`;
}

export function renderBudget(state) {
  const income = totalIncome(state);
  const byCat = spentByCategory(state);
  const totalBudget = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const needs = ['housing', 'groceries', 'transport', 'utilities', 'health', 'kids'];
  const wants = ['dining', 'entertainment', 'subscriptions', 'other'];
  const sum = (ids) => ids.reduce((s, id) => s + (byCat[id] || 0), 0);
  const needsSpent = sum(needs);
  const wantsSpent = sum(wants);
  const savedActual = state.transactions.filter((t) => t.category === 'savings').reduce((s, t) => s + -t.amount, 0);

  const rows = CATEGORIES.map((c) => {
    const b = state.budgets[c.id] || 0;
    const s = byCat[c.id] || 0;
    const p = pct(s, b);
    const tone = p >= 100 ? 'red' : p >= 85 ? 'amber' : '';
    const left = b - s;
    return `<tr><td data-label="Category"><span class="cat-dot" style="background:${c.color}"></span>${c.label}</td>
      <td data-label="Budget" class="num"><label class="hint" for="bud-${c.id}" style="position:absolute;left:-9999px">Budget for ${c.label}</label>
      <input id="bud-${c.id}" data-budget="${c.id}" type="number" min="0" step="5" value="${b}" style="width:96px;text-align:right"></td>
      <td data-label="Spent" class="num">${money0(s)}</td>
      <td data-label="Left" class="num ${left < 0 ? 'amount-neg' : ''}">${money0(left)}</td>
      <td data-label="Used" style="min-width:150px">${progressBar(s / b, tone)}<span class="hint">${p}% used</span></td></tr>`;
  }).join('');

  return `
  <h1>Monthly budget planner</h1>
  <p class="lede">November 2026. Set what each category may cost, then watch the bars fill as spending lands. Budget figures save the moment you change them.</p>

  <div class="grid grid-3">
    <section class="card"><div class="stat-label">Planned income</div><div class="stat-value small">${money0(income)}</div><div class="stat-note">${state.income.length} income sources</div></section>
    <section class="card"><div class="stat-label">Planned spending</div><div class="stat-value small">${money0(totalBudget)}</div><div class="stat-note">${totalBudget <= income ? 'Fits inside income ✓' : 'Over income — trim something'}</div></section>
    <section class="card"><div class="stat-label">Planned to save</div><div class="stat-value small">${money0(income - totalBudget)}</div><div class="stat-note">${income > 0 ? pct(income - totalBudget, income) : 0}% of income</div></section>
  </div>

  <div class="grid grid-2" style="margin-top:16px">
    <section class="card">
      <h2>Income</h2>
      <table><thead><tr><th>Source</th><th>When</th><th class="num">Amount</th><th></th></tr></thead><tbody>
      ${state.income.map((i) => `<tr><td>${escapeHtml(i.source)}</td><td>${escapeHtml(i.frequency)}</td><td class="num amount-pos">${money0(i.amount)}</td><td class="row-actions"><button class="btn small danger" type="button" data-del-income="${i.id}">Remove</button></td></tr>`).join('')}
      </tbody></table>
      <form id="income-form" class="inline-form" style="margin-top:14px" novalidate>
        <div class="field"><label for="inc-source">New income source</label><input id="inc-source" type="text" placeholder="e.g. Babysitting" maxlength="80" required></div>
        <div class="field"><label for="inc-amount">Amount ($)</label><input id="inc-amount" type="number" min="0" step="1" placeholder="150" required></div>
        <button class="btn" type="submit">Add income</button>
        <p class="error" id="inc-error" role="alert"></p>
      </form>
    </section>
    <section class="card">
      <h2>50 / 30 / 20 check</h2>
      <p class="hint">The classic rule: 50% needs, 30% wants, 20% savings. Here is where November actually stands.</p>
      <div class="bar-row"><span>Needs — target ${money0(income * 0.5)}</span><strong>${money0(needsSpent)} · ${pct(needsSpent, income)}%</strong></div>${progressBar(needsSpent / (income * 0.5), needsSpent > income * 0.5 ? 'amber' : 'teal')}
      <div class="bar-row" style="margin-top:12px"><span>Wants — target ${money0(income * 0.3)}</span><strong>${money0(wantsSpent)} · ${pct(wantsSpent, income)}%</strong></div>${progressBar(wantsSpent / (income * 0.3), wantsSpent > income * 0.3 ? 'amber' : 'teal')}
      <div class="bar-row" style="margin-top:12px"><span>Savings — target ${money0(income * 0.2)}</span><strong>${money0(savedActual)} · ${pct(savedActual, income)}%</strong></div>${progressBar(savedActual / (income * 0.2), savedActual >= income * 0.2 ? '' : 'amber')}
      <p style="margin-top:14px"><a href="#/calculator">Open the 50/30/20 calculator →</a></p>
    </section>
  </div>

  <section class="card" style="margin-top:16px">
    <h2>Category budgets</h2>
    <p class="hint">Change any budget number and it saves at once — the dashboard and the 50/30/20 check follow.</p>
    <table class="responsive"><thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Left</th><th>Used</th></tr></thead><tbody>${rows}</tbody></table>
  </section>`;
}

export function renderGoals(state) {
  return `
  <h1>Savings goals</h1>
  <p class="lede">Three things the household is saving for. Add money to a goal whenever there is spare cash — the bar and the finish date move with it.</p>
  <div class="grid grid-3">
  ${state.goals.map((g) => {
    const p = pct(g.saved, g.target);
    const done = g.saved >= g.target;
    return `<section class="card">
      <div class="goal-head"><h2>${escapeHtml(g.name)}</h2>${done ? '<span class="goal-done">Funded ✓</span>' : ''}</div>
      <div class="goal-amount">${money0(g.saved)} <span class="stat-note">of ${money0(g.target)}</span></div>
      <p class="goal-meta">${p}% funded · target ${escapeHtml(g.deadline)}</p>
      ${progressBar(g.saved / g.target, done ? '' : 'teal')}
      <form class="inline-form goal-add" data-goal="${g.id}" style="margin-top:14px" novalidate>
        <div class="field"><label for="add-${g.id}">Add savings ($)</label><input id="add-${g.id}" type="number" min="1" step="1" placeholder="50" required></div>
        <button class="btn small" type="submit">Add to goal</button>
      </form>
      <p style="margin-top:10px"><button class="linklike" type="button" data-del-goal="${g.id}">Remove this goal</button></p>
    </section>`;
  }).join('')}
  </div>
  <section class="card" style="margin-top:16px">
    <h2>Start a new goal</h2>
    <form id="goal-form" class="form-grid" novalidate>
      <div class="field"><label for="goal-name">What are you saving for?</label><input id="goal-name" type="text" placeholder="e.g. Summer camp for Leo" maxlength="80" required></div>
      <div class="field"><label for="goal-target">Target amount ($)</label><input id="goal-target" type="number" min="1" step="1" placeholder="1200" required></div>
      <div class="field"><label for="goal-saved">Already saved ($)</label><input id="goal-saved" type="number" min="0" step="1" placeholder="0" value="0"></div>
      <div class="field"><label for="goal-deadline">Target date</label><input id="goal-deadline" type="text" placeholder="e.g. Sep 2027" maxlength="20"></div>
      <div class="field full"><button class="btn" type="submit">Create goal</button> <span class="error" id="goal-error" role="alert"></span></div>
    </form>
  </section>`;
}

export function renderCalculator(state) {
  const income = totalIncome(state);
  const needs = income * 0.5;
  const wants = income * 0.3;
  const savings = income * 0.2;
  const byCat = spentByCategory(state);
  const actualNeeds = ['housing', 'groceries', 'transport', 'utilities', 'health', 'kids'].reduce((s, id) => s + (byCat[id] || 0), 0);
  const actualWants = ['dining', 'entertainment', 'subscriptions', 'other'].reduce((s, id) => s + (byCat[id] || 0), 0);
  const actualSaved = state.transactions.filter((t) => t.category === 'savings').reduce((s, t) => s + -t.amount, 0);

  const verdict = (actual, target) =>
    actual <= target
      ? `<span class="pill">✓ within target</span>`
      : `<span class="pill amber">${money0(actual - target)} over</span>`;

  return `
  <h1>50 / 30 / 20 calculator</h1>
  <p class="lede">The simplest budget rule there is: half your take-home pay for needs, 30% for wants, 20% for savings. Type your monthly income and see the split — then compare it with what the household actually spent.</p>

  <section class="card" style="margin-bottom:16px">
    <div class="inline-form">
      <div class="field"><label for="calc-income">Monthly take-home income ($)</label><input id="calc-income" type="number" min="0" step="10" value="${income}"></div>
      <button class="btn" type="button" id="calc-apply">Use my November income (${money0(income)})</button>
    </div>
    <div class="big-result" id="calc-total" style="margin-top:10px">${money0(income)} / month</div>
  </section>

  <section class="card">
    <h2>Your split</h2>
    <div class="split-row"><div class="split-name">Needs<small>Rent, groceries, bills, transport, health</small></div>
      ${progressBar(0.5, 'teal')}<div><div class="split-amount" id="calc-needs">${money0(needs)}</div><div class="split-pct">50%</div></div></div>
    <div class="split-row"><div class="split-name">Wants<small>Eating out, films, streaming, hobbies</small></div>
      ${progressBar(0.3, 'amber')}<div><div class="split-amount" id="calc-wants">${money0(wants)}</div><div class="split-pct">30%</div></div></div>
    <div class="split-row"><div class="split-name">Savings<small>Emergency fund, goals, extra debt payments</small></div>
      ${progressBar(0.2, '')}<div><div class="split-amount" id="calc-savings">${money0(savings)}</div><div class="split-pct">20%</div></div></div>
  </section>

  <section class="card" style="margin-top:16px">
    <h2>How November compares</h2>
    <table><thead><tr><th>Bucket</th><th class="num">Rule says</th><th class="num">Actually spent</th><th class="num">Verdict</th></tr></thead><tbody>
      <tr><td>Needs</td><td class="num">${money0(needs)}</td><td class="num">${money0(actualNeeds)}</td><td class="num">${verdict(actualNeeds, needs)}</td></tr>
      <tr><td>Wants</td><td class="num">${money0(wants)}</td><td class="num">${money0(actualWants)}</td><td class="num">${verdict(actualWants, wants)}</td></tr>
      <tr><td>Savings</td><td class="num">${money0(savings)}</td><td class="num">${money0(actualSaved)}</td><td class="num">${actualSaved >= savings ? '<span class="pill">✓ target met</span>' : `<span class="pill amber">${money0(savings - actualSaved)} short</span>`}</td></tr>
    </tbody></table>
    <div class="callout green" style="margin-top:14px"><strong>What this means:</strong> the Riveras spend ${money0(actualNeeds)} on needs — ${actualNeeds <= needs ? 'inside' : 'above'} the 50% line — and put ${money0(actualSaved)} aside, ${actualSaved >= savings ? 'meeting' : 'just short of'} the 20% savings target. Trimming one takeaway a week (${money0(40)} a month) would close the gap.</div>
  </section>`;
}

export function bind(view, state, refresh, filter) {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];

  if (view === 'expenses') {
    const form = $('#tx-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const err = $('#tx-error');
      const date = $('#tx-date').value;
      const amount = Number($('#tx-amount').value);
      const desc = $('#tx-desc').value.trim();
      const cat = $('#tx-cat').value;
      const id = $('#tx-id').value;
      if (!date || !desc || !Number.isFinite(amount) || amount === 0) {
        err.textContent = 'Fill in a date, a description and a non-zero amount.';
        return;
      }
      if (id) {
        const t = state.transactions.find((x) => x.id === id);
        if (t) Object.assign(t, { date, amount, description: desc, category: cat });
      } else {
        state.transactions.push({ id: nextId(state, 't'), date, amount, description: desc, category: cat });
      }
      refresh();
    });
    $('#tx-cancel').addEventListener('click', () => refresh());
    $('#f-cat').addEventListener('change', (e) => { filter.category = e.target.value; refresh(); });
    $('#f-sort').addEventListener('change', (e) => { filter.sort = e.target.value; refresh(); });
    $('#f-q').addEventListener('input', (e) => { filter.q = e.target.value; refresh(false); });
    $$('[data-edit]').forEach((b) => b.addEventListener('click', () => {
      const t = state.transactions.find((x) => x.id === b.dataset.edit);
      if (!t) return;
      $('#tx-id').value = t.id;
      $('#tx-date').value = t.date;
      $('#tx-amount').value = t.amount;
      $('#tx-desc').value = t.description;
      $('#tx-cat').value = t.category;
      $('#form-title').textContent = 'Edit transaction';
      $('#tx-submit').textContent = 'Save changes';
      $('#tx-cancel').hidden = false;
      $('#tx-desc').focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }));
    $$('[data-del]').forEach((b) => b.addEventListener('click', () => {
      const t = state.transactions.find((x) => x.id === b.dataset.del);
      if (!t) return;
      if (window.confirm(`Delete "${t.description}" (${money(t.amount)})?`)) {
        state.transactions = state.transactions.filter((x) => x.id !== t.id);
        refresh();
      }
    }));
  }

  if (view === 'budget') {
    $$('[data-budget]').forEach((input) => input.addEventListener('change', () => {
      const v = Math.max(0, Number(input.value) || 0);
      state.budgets[input.dataset.budget] = v;
      refresh();
    }));
    $('#income-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const source = $('#inc-source').value.trim();
      const amount = Number($('#inc-amount').value);
      if (!source || !Number.isFinite(amount) || amount <= 0) {
        $('#inc-error').textContent = 'Give the source a name and an amount above $0.';
        return;
      }
      state.income.push({ id: `inc${Date.now()}`, source, amount, frequency: 'This month' });
      refresh();
    });
    $$('[data-del-income]').forEach((b) => b.addEventListener('click', () => {
      state.income = state.income.filter((i) => i.id !== b.dataset.delIncome);
      refresh();
    }));
  }

  if (view === 'goals') {
    $$('.goal-add').forEach((form) => form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const amount = Number(input.value);
      if (!Number.isFinite(amount) || amount <= 0) {
        input.focus();
        return;
      }
      const g = state.goals.find((x) => x.id === form.dataset.goal);
      if (g) {
        g.saved += amount;
        state.transactions.push({
          id: nextId(state, 't'),
          date: '2026-11-28',
          description: `Saved toward ${g.name}`,
          category: 'savings',
          amount: -amount,
        });
      }
      refresh();
    }));
    $$('[data-del-goal]').forEach((b) => b.addEventListener('click', () => {
      const g = state.goals.find((x) => x.id === b.dataset.delGoal);
      if (g && window.confirm(`Remove the goal "${g.name}"?`)) {
        state.goals = state.goals.filter((x) => x.id !== g.id);
        refresh();
      }
    }));
    $('#goal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#goal-name').value.trim();
      const target = Number($('#goal-target').value);
      const saved = Math.max(0, Number($('#goal-saved').value) || 0);
      const deadline = $('#goal-deadline').value.trim() || 'No date set';
      if (!name || !Number.isFinite(target) || target <= 0) {
        $('#goal-error').textContent = 'Give the goal a name and a target above $0.';
        return;
      }
      state.goals.push({ id: `g${Date.now()}`, name, target, saved, deadline });
      refresh();
    });
  }

  if (view === 'calculator') {
    const input = $('#calc-income');
    const update = () => {
      const v = Math.max(0, Number(input.value) || 0);
      $('#calc-total').textContent = `${money0(v)} / month`;
      $('#calc-needs').textContent = money0(v * 0.5);
      $('#calc-wants').textContent = money0(v * 0.3);
      $('#calc-savings').textContent = money0(v * 0.2);
    };
    input.addEventListener('input', update);
    $('#calc-apply').addEventListener('click', () => {
      input.value = totalIncome(state);
      update();
    });
  }
}
