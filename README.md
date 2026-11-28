# Hearth — Household Budget

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![make.fun bounty](https://img.shields.io/badge/make.fun-household--budget--site-blue)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Node](https://img.shields.io/badge/node-%3E%3D22-green)](https://nodejs.org)

Hearth keeps one household's money in one place: a monthly budget planner, an
expense tracker, savings goals and a 50/30/20 calculator — all working in the
browser, all stored on the device, nothing sent anywhere.

## What it does

- **Dashboard** — November 2026 at a glance: income, spending, what is left,
  savings rate, a donut of spending by category, a six-month income-vs-spending
  trend, recent transactions and budget alerts.
- **Expenses** — add, edit, delete and search transactions by category, with
  real example figures for the Rivera household.
- **Budget** — monthly planner: income sources you can add or remove, category
  budgets you edit in place, and a live 50/30/20 check.
- **Goals** — savings goals with progress bars; add money to a goal or start a
  new one.
- **50/30/20 calculator** — type any monthly income and see the needs / wants /
  savings split, next to how November actually compares.

## Run it

No build step, no network. Serve `app/` with any static server:

```sh
node serve.ts
# open http://localhost:8080
```

Or open `app/index.html` straight from disk — every file it loads sits under
`app/`, and your data is kept in the browser's localStorage.

## Hand it in

`main.ts` (Node 22) copies `app/` and `screenshots/` to the output directory
and writes `dossier.json` with the kit's vendored `vendor/makefun-frontend.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Entry

Built for the make.fun bounty
[best-household-budget-site-20261126-1457](https://make.fun/bounty/best-household-budget-site-20261126-1457).

## Screenshots

`shots.json` lists the four screenshots in `screenshots/` — the dashboard,
the expense tracker and the budget planner on desktop, plus the dashboard on a
phone (390 × 844). They are real renders of the site's own code.
