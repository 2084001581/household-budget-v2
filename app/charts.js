// Small SVG chart builders for Hearth & Ledger. No libraries, no network:
// every chart is drawn from numbers the site already holds.

// Donut: one ring segment per spending category, with the month's total in the middle.
// slices: [{ label, value, color }]; total is the sum of the values.
export function donutChart(slices, total) {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 88;
  const thick = 34;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const rings = slices
    .filter((s) => s.value > 0)
    .map((s) => {
      const frac = s.value / total;
      const dash = frac * circumference;
      const gap = circumference - dash;
      const ring =
        `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${s.color}" ` +
        `stroke-width="${thick}" stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}" ` +
        `stroke-dashoffset="${(-offset).toFixed(2)}" />`;
      offset += dash;
      return ring;
    })
    .join('');
  const money = '$' + total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (
    `<svg class="donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category, total ${money}">` +
    `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#efe7d8" stroke-width="${thick}" />` +
    rings +
    `<text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-total">${money}</text>` +
    `<text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">spent in November</text>` +
    `</svg>`
  );
}

// Paired bars: income (green) beside spending (terracotta) for each month.
// rows: [{ month, income, spending }]. Values scale to the tallest bar.
export function barsChart(rows) {
  const width = 640;
  const height = 260;
  const padLeft = 64;
  const padBottom = 30;
  const padTop = 16;
  const plotW = width - padLeft - 8;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spending))) * 1.05;
  const slot = plotW / rows.length;
  const barW = Math.min(26, (slot - 18) / 2);
  const y = (v) => padTop + plotH - (v / max) * plotH;

  const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const gy = padTop + plotH * (1 - f);
    const label = '$' + Math.round(max * f).toLocaleString('en-US');
    return (
      `<line x1="${padLeft}" y1="${gy}" x2="${width - 8}" y2="${gy}" class="grid-line" />` +
      `<text x="${padLeft - 8}" y="${gy + 4}" text-anchor="end" class="axis-label">${label}</text>`
    );
  }).join('');

  const bars = rows.map((r, i) => {
    const x0 = padLeft + i * slot + (slot - barW * 2 - 6) / 2;
    const incomeH = (r.income / max) * plotH;
    const spendH = (r.spending / max) * plotH;
    return (
      `<rect x="${x0.toFixed(1)}" y="${y(r.income).toFixed(1)}" width="${barW}" height="${incomeH.toFixed(1)}" rx="3" class="bar-income">` +
      `<title>${r.month} income $${r.income.toFixed(2)}</title></rect>` +
      `<rect x="${(x0 + barW + 6).toFixed(1)}" y="${y(r.spending).toFixed(1)}" width="${barW}" height="${spendH.toFixed(1)}" rx="3" class="bar-spending">` +
      `<title>${r.month} spending $${r.spending.toFixed(2)}</title></rect>` +
      `<text x="${(padLeft + i * slot + slot / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="axis-label">${r.month}</text>`
    );
  }).join('');

  return (
    `<svg class="bars" viewBox="0 0 ${width} ${height}" role="img" aria-label="Income and spending by month">` +
    grid + bars +
    `</svg>`
  );
}
