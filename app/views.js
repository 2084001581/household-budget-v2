// Hearth & Ledger — the six pages, rendered from one shared set of sums.
// Every page calls the same totals() so the dashboard, budgets and report
// can never show different numbers for the same month.
import { CATEGORIES, GOALS, PAST_MONTHS, TIPS, HOUSEHOLD } from './data.js';
import { donutChart, barsChart } from './charts.js';

// --- shared helpers -------------------------------------------------------

export function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function hide(n, hidden) {
  return hidden ? '••••••' : money(n);
}

export function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function categoryOf(key) {
  return CATEGORIES.find((c) => c.key === key) || { key, label: key, cap: 0, color: '#8a8f98' };
}

// The single source of truth for every figure on the site.
export function totals(state) {
  let income = 0;
  let spending = 0;
  const byCategory = {};
  for (const c of CATEGORIES) byCategory[c.key] = 0;
  for (const t of state.transactions) {
    if (t.amount >= 0) income += t.amount;
    else {
      spending += -t.amount;
      if (byCategory[t.category] !== undefined) byCategory[t.category] += -t.amount;
    }
  }
  const remaining = income - spending;
  const rate = income > 0 ? (remaining / income) * 100 : 0;
  return { income, spending, remaining, rate, byCategory };
}

function progressBar(pct, color) {
  const clamped = Math.max(0, Math.min(100, pct));
  const over = pct > 100;
  return (
    `<div class="bar-track" role="progressbar" aria-valuenow="${Math.round(clamped)}" aria-valuemin="0" aria-valuemax="100">` +
    `<div class="bar-fill${over ? ' over' : ''}" style="width:${clamped}%;background:${color}"></div></div>`
  );
}

function statCard(label, value, note) {
  return `<div class="stat"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></div>`;
}

// --- dashboard ------------------------------------------------------------

export function viewDashboard(state) {
  const t = totals(state);
  const hidden = state.hideAmounts;
  const slices = CATEGORIES.map((c) => ({ label: c.label, value: t.byCategory[c.key], color: c.color }));
  const legend = CATEGORIES.map((c) => {
    const v = t.byCategory[c.key];
    const pct = t.spending > 0 ? (v / t.spending) * 100 : 0;
    return `<li><span class="dot" style="background:${c.color}"></span>${c.label}<span class="legend-amount">${hide(v, hidden)} · ${pct.toFixed(0)}%</span></li>`;
  }).join('');

  const nearestCap = [...CATEGORIES]
    .map((c) => ({ c, spent: t.byCategory[c.key], pct: (t.byCategory[c.key] / state.caps[c.key]) * 100 }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 4)
    .map(({ c, spent, pct }) =>
      `<li><div class="snap-top"><a href="#/budgets">${c.label}</a><span>${hide(spent, hidden)} of ${money(state.caps[c.key])}</span></div>${progressBar(pct, c.color)}</li>`,
    )
    .join('');

  const openBills = state.bills.filter((b) => !b.paid);
  const openTotal = openBills.reduce((s, b) => s + b.amount, 0);
  const billsList = openBills.length
    ? openBills.map((b) => `<li><div class="snap-top"><span>${b.name} — due ${b.due.slice(5)}</span><strong>${money(b.amount)}</strong></div></li>`).join('')
    : '<li>All bills are paid for November. Nice work.</li>';

  const goalsList = state.goals.map((g) => {
    const pct = (g.saved / g.target) * 100;
    return `<li><div class="snap-top"><span>${g.name}</span><strong>${hide(g.saved, hidden)} of ${money(g.target)}</strong></div>${progressBar(pct, '#4a7c59')}</li>`;
  }).join('');

  const tipsList = TIPS.map((tip) => `<li><strong>${tip.title}</strong><p>${tip.body}</p></li>`).join('');

  return `
  <section class="page-head">
    <p class="eyebrow">${HOUSEHOLD.month} · ${HOUSEHOLD.members}</p>
    <h1>November, at a glance</h1>
    <p class="lede">Money in, money out, and what is left for the Chen household — every figure below is added up live from the transaction list.</p>
    <button class="btn ghost" data-action="toggle-hide">${hidden ? 'Show amounts' : 'Hide amounts'}</button>
  </section>
  <section class="stats">
    ${statCard('Money in', hide(t.income, hidden), 'Salary, freelance, tutoring and interest')}
    ${statCard('Money out', hide(t.spending, hidden), `${state.transactions.filter((x) => x.amount < 0).length} purchases and bills`)}
    ${statCard('Left to allocate', hide(t.remaining, hidden), 'Unspent income for November')}
    ${statCard('Savings rate', hidden ? '••••••' : t.rate.toFixed(1) + '%', 'Share of income not spent')}
  </section>
  <div class="grid-two">
    <section class="card">
      <h2>Where the money went</h2>
      ${donutChart(slices, t.spending)}
      <ul class="legend">${legend}</ul>
    </section>
    <section class="card">
      <h2>Budgets closest to their cap</h2>
      <ul class="mini-list">${nearestCap}</ul>
      <p class="card-foot"><a href="#/budgets">See all ten budgets →</a></p>
    </section>
  </div>
  <div class="grid-two">
    <section class="card">
      <h2>Bills still to pay</h2>
      <ul class="mini-list">${billsList}</ul>
      <p class="card-foot">${openBills.length} open · ${money(openTotal)} still to go out · <a href="#/bills">Manage bills →</a></p>
    </section>
    <section class="card">
      <h2>Savings goals</h2>
      <ul class="mini-list">${goalsList}</ul>
      <p class="card-foot"><a href="#/goals">Add to a goal →</a></p>
    </section>
  </div>
  <section class="card">
    <h2>Four things worth knowing</h2>
    <ul class="tips">${tipsList}</ul>
  </section>`;
}

// --- transactions ---------------------------------------------------------

export function viewTransactions(state) {
  const t = totals(state);
  const q = state.txSearch.trim().toLowerCase();
  const rows = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id))
    .filter((x) => (state.txFilter === 'all' ? true : x.category === state.txFilter))
    .filter((x) => (!q ? true : x.desc.toLowerCase().includes(q) || x.category.includes(q)));
  const chips = ['all', ...CATEGORIES.map((c) => c.key), 'income']
    .map((key) => {
      const label = key === 'all' ? 'All' : key === 'income' ? 'Income' : categoryOf(key).label;
      return `<button class="chip${state.txFilter === key ? ' active' : ''}" data-action="filter" data-category="${key}">${label}</button>`;
    })
    .join('');
  const options = CATEGORIES.map((c) => `<option value="${c.key}">${c.label}</option>`).join('');
  const tableRows = rows.map((x) => {
    const label = x.category === 'income' ? 'Income' : categoryOf(x.category).label;
    const cls = x.amount >= 0 ? 'in' : 'out';
    return `<tr><td>${x.date.slice(5)}</td><td>${escapeHtml(x.desc)}</td><td><span class="tag" style="--tag:${x.category === 'income' ? '#4a7c59' : categoryOf(x.category).color}">${label}</span></td><td class="num ${cls}">${x.amount >= 0 ? '+' : '−'}${money(Math.abs(x.amount)).slice(0)}</td><td><button class="btn small danger" data-action="delete-tx" data-id="${x.id}" aria-label="Delete ${escapeHtml(x.desc)}">Delete</button></td></tr>`;
  }).join('');
  return `
  <section class="page-head">
    <p class="eyebrow">${HOUSEHOLD.month}</p>
    <h1>Income &amp; spending</h1>
    <p class="lede">${state.transactions.length} entries · ${money(t.income)} in · ${money(t.spending)} out · ${money(t.remaining)} left. Add a row and every page updates at once.</p>
  </section>
  <section class="card">
    <div class="chip-row">${chips}</div>
    <label class="search">Search
      <input type="search" id="tx-search" placeholder="Try “GreenMart” or “piano”…" value="${escapeHtml(state.txSearch)}">
    </label>
    <div class="table-wrap">
    <table class="tx-table">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th aria-label="Actions"></th></tr></thead>
      <tbody>${tableRows || '<tr><td colspan="5">Nothing matches — clear the search or pick another category.</td></tr>'}</tbody>
    </table>
    </div>
    <p class="card-foot">Showing ${rows.length} of ${state.transactions.length} entries.</p>
  </section>
  <section class="card">
    <h2>Add a transaction</h2>
    <form id="add-tx" class="form-grid">
      <label>Date <input type="date" name="date" value="2026-11-28" required></label>
      <label>What <input type="text" name="desc" placeholder="e.g. GreenMart weekly shop" maxlength="80" required></label>
      <label>Category <select name="category">${options}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Type <select name="kind"><option value="expense">Spending</option><option value="income">Income</option></select></label>
      <button class="btn" type="submit">Add it</button>
    </form>
    <p class="hint">Amounts are dollars. Pick “Income” for money coming in; everything else counts as spending.</p>
  </section>`;
}

// --- budgets ---------------------------------------------------------------

export function viewBudgets(state) {
  const t = totals(state);
  const totalCap = CATEGORIES.reduce((s, c) => s + state.caps[c.key], 0);
  const rows = CATEGORIES.map((c) => {
    const spent = t.byCategory[c.key];
    const cap = state.caps[c.key];
    const pct = cap > 0 ? (spent / cap) * 100 : 0;
    const left = cap - spent;
    const status = pct > 100 ? 'Over cap' : pct >= 100 ? 'At cap' : pct >= 90 ? 'Nearly there' : `${money(left)} left`;
    return `<article class="budget-row">
      <div class="budget-head"><h3><span class="dot" style="background:${c.color}"></span>${c.label}</h3><span class="budget-status${pct > 100 ? ' over' : ''}">${status}</span></div>
      <div class="budget-nums"><strong>${money(spent)}</strong> of ${money(cap)} · ${pct.toFixed(0)}%</div>
      ${progressBar(pct, c.color)}
      <div class="budget-actions">
        <button class="btn small" data-action="cap" data-category="${c.key}" data-delta="-25">− $25</button>
        <button class="btn small" data-action="cap" data-category="${c.key}" data-delta="25">+ $25</button>
        <button class="btn small ghost" data-action="cap-reset" data-category="${c.key}">Reset</button>
      </div>
    </article>`;
  }).join('');
  return `
  <section class="page-head">
    <p class="eyebrow">${HOUSEHOLD.month}</p>
    <h1>Category budgets</h1>
    <p class="lede">Ten caps for the month, set by the household. Spent comes straight from the transaction list — nudge a cap and the totals move with it.</p>
  </section>
  <section class="card total-strip">
    <div><span class="stat-label">Total spent</span><strong>${money(t.spending)}</strong></div>
    <div><span class="stat-label">Total budgeted</span><strong>${money(totalCap)}</strong></div>
    <div><span class="stat-label">Budget used</span><strong>${((t.spending / totalCap) * 100).toFixed(0)}%</strong></div>
    <div><span class="stat-label">Under budget by</span><strong>${money(totalCap - t.spending)}</strong></div>
  </section>
  <section class="budget-grid">${rows}</section>
  <p class="hint">Caps are a plan, not a rule: “Reset” puts a category back to the amount the household agreed at the start of November.</p>`;
}

// --- goals ------------------------------------------------------------------

export function viewGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals.map((g) => {
    const pct = (g.saved / g.target) * 100;
    const left = g.target - g.saved;
    return `<article class="card goal-card">
      <h3>${g.name}</h3>
      <p>${g.note}</p>
      <div class="budget-nums"><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${pct.toFixed(0)}%</div>
      ${progressBar(pct, '#4a7c59')}
      <div class="goal-foot"><span>${left > 0 ? money(left) + ' to go' : 'Reached — well done!'}</span>
      <button class="btn small" data-action="contribute" data-goal="${g.id}" ${left <= 0 ? 'disabled' : ''}>Add $50</button></div>
    </article>`;
  }).join('');
  return `
  <section class="page-head">
    <p class="eyebrow">Saving, on purpose</p>
    <h1>Savings goals</h1>
    <p class="lede">${money(totalSaved)} saved toward ${money(totalTarget)} across four goals. “Add $50” moves money into a goal right away.</p>
  </section>
  <div class="goal-grid">${cards}</div>
  <section class="card">
    <h2>How the goals are funded</h2>
    <p>November leaves ${money(totals(state).remaining)} unspent. The household moves what is left at the end of the month into the emergency fund first, then splits the rest between the trip and the education fund. The sofa is paid for out of the fun budget when it reaches its target.</p>
  </section>`;
}

// --- bills ------------------------------------------------------------------

export function viewBills(state) {
  const pending = state.bills.filter((b) => !b.paid);
  const paid = state.bills.filter((b) => b.paid);
  const pendingTotal = pending.reduce((s, b) => s + b.amount, 0);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const row = (b) =>
    `<li class="bill-row${b.paid ? ' paid' : ''}">
      <span class="bill-check" aria-hidden="true">${b.paid ? '✓' : '○'}</span>
      <span class="bill-name">${b.name}<small>due ${b.due}</small></span>
      <strong>${money(b.amount)}</strong>
      <span class="bill-status">${b.paid ? 'Paid' : 'Pending'}</span>
      <button class="btn small${b.paid ? ' ghost' : ''}" data-action="toggle-bill" data-bill="${b.id}">${b.paid ? 'Undo' : 'Mark paid'}</button>
    </li>`;
  return `
  <section class="page-head">
    <p class="eyebrow">${HOUSEHOLD.month}</p>
    <h1>Bill reminders</h1>
    <p class="lede">Six bills this month. Mark one paid and the totals below update — the four already paid match transactions of the same amount.</p>
  </section>
  <section class="card total-strip">
    <div><span class="stat-label">Still to pay</span><strong>${money(pendingTotal)}</strong></div>
    <div><span class="stat-label">Open bills</span><strong>${pending.length} of ${state.bills.length}</strong></div>
    <div><span class="stat-label">Already paid</span><strong>${money(paidTotal)}</strong></div>
  </section>
  <section class="card">
    <h2>All bills</h2>
    <ul class="bill-list">${state.bills.map(row).join('')}</ul>
    <p class="card-foot">The credit card ($420.00) is due November 28 — the last bill of the month.</p>
  </section>`;
}

// --- report -----------------------------------------------------------------

export function viewReport(state) {
  const t = totals(state);
  const months = [...PAST_MONTHS, { month: 'Nov 2026', income: t.income, spending: t.spending }];
  const shown = state.reportRange === 3 ? months.slice(-3) : months;
  const totalIncome = shown.reduce((s, m) => s + m.income, 0);
  const totalSpending = shown.reduce((s, m) => s + m.spending, 0);
  const avgSpending = totalSpending / shown.length;
  const bestMonth = [...shown].sort((a, b) => (a.income - a.spending) - (b.income - b.spending)).pop();
  const monthRows = [...shown].reverse().map((m) => {
    const saved = m.income - m.spending;
    const rate = m.income > 0 ? ((saved / m.income) * 100).toFixed(1) : '0.0';
    return `<tr><td>${m.month}</td><td class="num">${money(m.income)}</td><td class="num">${money(m.spending)}</td><td class="num">${money(saved)}</td><td class="num">${rate}%</td></tr>`;
  }).join('');
  const catRows = CATEGORIES.map((c) => {
    const v = t.byCategory[c.key];
    const pct = t.spending > 0 ? (v / t.spending) * 100 : 0;
    return `<tr><td><span class="dot" style="background:${c.color}"></span> ${c.label}</td><td class="num">${money(v)}</td><td class="num">${pct.toFixed(1)}%</td></tr>`;
  }).join('');
  return `
  <section class="page-head">
    <p class="eyebrow">Six months, side by side</p>
    <h1>Monthly report</h1>
    <p class="lede">Income against spending, June to November. November is summed live from the transaction list, so it always matches the dashboard and the budgets.</p>
    <div class="toggle" role="group" aria-label="Months shown">
      <button class="btn small${state.reportRange === 3 ? ' active' : ' ghost'}" data-action="report-range" data-range="3">Last 3 months</button>
      <button class="btn small${state.reportRange === 6 ? ' active' : ' ghost'}" data-action="report-range" data-range="6">Last 6 months</button>
      <button class="btn small ghost" data-action="print">Print report</button>
    </div>
  </section>
  <section class="card total-strip">
    <div><span class="stat-label">Income (${shown.length} mo)</span><strong>${money(totalIncome)}</strong></div>
    <div><span class="stat-label">Spending (${shown.length} mo)</span><strong>${money(totalSpending)}</strong></div>
    <div><span class="stat-label">Average spending / mo</span><strong>${money(avgSpending)}</strong></div>
    <div><span class="stat-label">Best saving month</span><strong>${bestMonth.month}</strong></div>
  </section>
  <section class="card">
    <h2>Income vs spending</h2>
    ${barsChart(shown)}
    <p class="legend-inline"><span class="dot" style="background:#4a7c59"></span> Income <span class="dot" style="background:#c96f3f"></span> Spending</p>
  </section>
  <div class="grid-two">
    <section class="card">
      <h2>Month by month</h2>
      <div class="table-wrap"><table class="tx-table">
        <thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Saved</th><th class="num">Rate</th></tr></thead>
        <tbody>${monthRows}</tbody>
      </table></div>
    </section>
    <section class="card">
      <h2>November spending by category</h2>
      <div class="table-wrap"><table class="tx-table">
        <thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th></tr></thead>
        <tbody>${catRows}<tr class="total-row"><td>Total</td><td class="num">${money(t.spending)}</td><td class="num">100.0%</td></tr></tbody>
      </table></div>
      <p class="card-foot">Category shares add to 100% and the total matches the dashboard exactly.</p>
    </section>
  </div>`;
}

// --- page table ---------------------------------------------------------------

export const PAGES = {
  '/': { title: 'Dashboard', view: viewDashboard },
  '/transactions': { title: 'Income & spending', view: viewTransactions },
  '/budgets': { title: 'Budgets', view: viewBudgets },
  '/goals': { title: 'Savings goals', view: viewGoals },
  '/bills': { title: 'Bills', view: viewBills },
  '/report': { title: 'Monthly report', view: viewReport },
};

export const NAV = [
  ['#/', 'Dashboard'],
  ['#/transactions', 'Income & spending'],
  ['#/budgets', 'Budgets'],
  ['#/goals', 'Savings goals'],
  ['#/bills', 'Bills'],
  ['#/report', 'Monthly report'],
];
