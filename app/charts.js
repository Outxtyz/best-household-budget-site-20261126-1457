// Hearth charts: hand-rolled SVG, no library. A donut for spending by category
// and paired bars for the six-month income-vs-spending trend.
export function donutSVG(slices, total) {
  const size = 180;
  const cx = size / 2;
  const cy = size / 2;
  const r = 72;
  const stroke = 26;
  const circumference = 2 * Math.PI * r;
  let offset = 0.25 * circumference; // start at the top
  const arcs = slices
    .map((s) => {
      const frac = total > 0 ? s.value / total : 0;
      const len = Math.max(frac * circumference - (slices.length > 1 ? 2 : 0), 0);
      const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${stroke}" stroke-dasharray="${len.toFixed(1)} ${(circumference - len).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
      offset += frac * circumference;
      return el;
    })
    .join('');
  return `<svg class="donut" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category donut chart">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#efe9db" stroke-width="${stroke}" />
    ${arcs}
    <text x="${cx}" y="${cy - 2}" text-anchor="middle" class="donut-center">$${Math.round(total).toLocaleString('en-US')}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">spent in Nov</text>
  </svg>`;
}

export function legendHTML(slices, total) {
  const items = slices
    .map(
      (s) =>
        `<li><span><span class="swatch" style="background:${s.color}"></span>${s.label}</span><b>$${Math.round(s.value).toLocaleString('en-US')} · ${total > 0 ? Math.round((s.value / total) * 100) : 0}%</b></li>`,
    )
    .join('');
  return `<ul class="legend">${items}</ul>`;
}

export function trendHTML(rows) {
  const max = Math.max(...rows.flatMap((r) => [r.income, r.spent]), 1);
  const cols = rows
    .map((r) => {
      const inH = Math.max(Math.round((r.income / max) * 110), 4);
      const spH = Math.max(Math.round((r.spent / max) * 110), 4);
      return `<div class="trend-col">
        <span class="tval">$${Math.round(r.spent / 1000)}k</span>
        <div class="tbar spend" style="height:${spH}px" title="Spent $${r.spent.toLocaleString('en-US')} in ${r.month}"></div>
        <div class="tbar" style="height:${inH}px" title="Income $${r.income.toLocaleString('en-US')} in ${r.month}"></div>
        <span class="tmon">${r.month}</span>
      </div>`;
    })
    .join('');
  return `<div class="trend" role="img" aria-label="Monthly income versus spending, June to November">${cols}</div>
  <p class="trend-legend"><span><span class="swatch" style="background:#247a7a"></span>Income</span><span><span class="swatch" style="background:#b97e1e"></span>Spending</span></p>`;
}

// A thin horizontal progress bar with a tone class, shared by budget and goals.
export function progressBar(frac, tone = '') {
  const clamped = Math.max(0, Math.min(1, frac));
  return `<div class="bar ${tone}"><i style="width:${(clamped * 100).toFixed(1)}%"></i></div>`;
}
