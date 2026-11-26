// Hearth & Ledger — router and interaction wiring.
// State lives here, in memory: transactions, budget caps, goals and bills.
// Every view is re-rendered from this state, so one change updates all pages.
import { TRANSACTIONS, CATEGORIES, GOALS, BILLS } from './data.js';
import { PAGES, NAV } from './views.js';

const app = document.getElementById('app');
const nav = document.getElementById('site-nav');

const state = {
  transactions: TRANSACTIONS.map((t) => ({ ...t })),
  caps: Object.fromEntries(CATEGORIES.map((c) => [c.key, c.cap])),
  goals: GOALS.map((g) => ({ ...g })),
  bills: BILLS.map((b) => ({ ...b })),
  hideAmounts: false,
  txFilter: 'all',
  txSearch: '',
  reportRange: 6,
};

let nextId = Math.max(...state.transactions.map((t) => t.id)) + 1;

function route() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1) || '/';
  const page = PAGES[path] || PAGES['/'];
  document.title = `${page.title} — Hearth & Ledger`;
  app.innerHTML = page.view(state);
  nav.querySelectorAll('a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + path);
    if (a.getAttribute('href') === '#' + path) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}

function rerender() {
  route();
}

// --- events, delegated so re-renders keep working ---------------------------

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;

  if (action === 'toggle-hide') {
    state.hideAmounts = !state.hideAmounts;
  } else if (action === 'filter') {
    state.txFilter = el.dataset.category;
  } else if (action === 'delete-tx') {
    state.transactions = state.transactions.filter((t) => t.id !== Number(el.dataset.id));
  } else if (action === 'cap') {
    const key = el.dataset.category;
    state.caps[key] = Math.max(0, state.caps[key] + Number(el.dataset.delta));
  } else if (action === 'cap-reset') {
    const key = el.dataset.category;
    state.caps[key] = CATEGORIES.find((c) => c.key === key).cap;
  } else if (action === 'contribute') {
    const goal = state.goals.find((g) => g.id === el.dataset.goal);
    if (goal) goal.saved = Math.min(goal.target, goal.saved + 50);
  } else if (action === 'toggle-bill') {
    const bill = state.bills.find((b) => b.id === el.dataset.bill);
    if (bill) bill.paid = !bill.paid;
  } else if (action === 'report-range') {
    state.reportRange = Number(el.dataset.range);
  } else if (action === 'print') {
    window.print();
    return;
  } else {
    return;
  }
  rerender();
});

// Live search on the transactions page: re-render on input, keeping focus.
document.addEventListener('input', (event) => {
  if (event.target.id !== 'tx-search') return;
  state.txSearch = event.target.value;
  const pos = event.target.selectionStart;
  rerender();
  const again = document.getElementById('tx-search');
  if (again) {
    again.focus();
    again.setSelectionRange(pos, pos);
  }
});

// Add-transaction form (submit handler, delegated).
document.addEventListener('submit', (event) => {
  if (event.target.id !== 'add-tx') return;
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const amount = Math.round(Number(data.get('amount')) * 100) / 100;
  if (!amount || amount <= 0) return;
  const kind = data.get('kind');
  state.transactions.push({
    id: nextId++,
    date: String(data.get('date') || '2026-11-28'),
    desc: String(data.get('desc') || '').trim() || 'Untitled',
    category: kind === 'income' ? 'income' : String(data.get('category')),
    amount: kind === 'income' ? amount : -amount,
  });
  state.txFilter = 'all';
  state.txSearch = '';
  rerender();
});

window.addEventListener('hashchange', route);
route();
