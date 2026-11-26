// Hearth & Ledger — the Chen household's November 2026 budget, held in one place.
// Every figure on every page is summed live from TRANSACTIONS below, so the
// dashboard, the budget page and the monthly report can never drift apart.

export const HOUSEHOLD = {
  name: 'Chen Household',
  month: 'November 2026',
  members: 'Mei & Jun Chen, with Lily (9) and Noah (6)',
  currency: 'USD',
};

// One entry per money movement. amount > 0 is money in, amount < 0 is money out.
// category 'income' marks the four money-in rows; every other row is spending.
export const TRANSACTIONS = [
  { id: 1,  date: '2026-11-01', desc: 'Salary — Chen Household',        category: 'income',    amount: 6400.00 },
  { id: 2,  date: '2026-11-01', desc: 'Rent',                           category: 'housing',   amount: -1450.00 },
  { id: 3,  date: '2026-11-01', desc: 'Metro card top-up',              category: 'transport', amount: -50.00 },
  { id: 4,  date: '2026-11-02', desc: 'GreenMart weekly shop',          category: 'groceries', amount: -186.40 },
  { id: 5,  date: '2026-11-03', desc: 'Noodle House family dinner',     category: 'dining',    amount: -46.80 },
  { id: 6,  date: '2026-11-04', desc: 'Movie night — four tickets',     category: 'fun',       amount: -36.00 },
  { id: 7,  date: '2026-11-05', desc: 'Electricity bill',               category: 'utilities', amount: -86.40 },
  { id: 8,  date: '2026-11-06', desc: 'Pharmacy — cold medicine',       category: 'health',    amount: -27.90 },
  { id: 9,  date: '2026-11-07', desc: 'Freelance design work',          category: 'income',    amount: 720.00 },
  { id: 10, date: '2026-11-07', desc: 'School supplies — Lily & Noah',  category: 'kids',      amount: -42.75 },
  { id: 11, date: '2026-11-08', desc: 'Water bill',                     category: 'utilities', amount: -32.10 },
  { id: 12, date: '2026-11-09', desc: 'GreenMart weekly shop',          category: 'groceries', amount: -172.85 },
  { id: 13, date: '2026-11-10', desc: 'Internet — monthly plan',        category: 'utilities', amount: -45.00 },
  { id: 14, date: '2026-11-11', desc: 'Coffee & bakery',                category: 'dining',    amount: -18.50 },
  { id: 15, date: '2026-11-12', desc: 'Fuel — family car',              category: 'transport', amount: -58.20 },
  { id: 16, date: '2026-11-13', desc: 'Winter jackets — Lily & Noah',   category: 'clothing',  amount: -89.90 },
  { id: 17, date: '2026-11-14', desc: 'Weekend tutoring',                category: 'income',    amount: 180.00 },
  { id: 18, date: '2026-11-14', desc: 'Streaming subscription',         category: 'fun',       amount: -12.99 },
  { id: 19, date: '2026-11-16', desc: 'GreenMart weekly shop',          category: 'groceries', amount: -198.20 },
  { id: 20, date: '2026-11-17', desc: 'Dental checkup — Jun',           category: 'health',    amount: -120.00 },
  { id: 21, date: '2026-11-18', desc: 'Pizza night',                    category: 'dining',    amount: -32.40 },
  { id: 22, date: '2026-11-19', desc: 'Ride-hailing — airport run',     category: 'transport', amount: -24.60 },
  { id: 23, date: '2026-11-20', desc: 'Savings account interest',       category: 'income',    amount: 38.45 },
  { id: 24, date: '2026-11-20', desc: 'Piano lesson — Lily',            category: 'kids',      amount: -95.00 },
  { id: 25, date: '2026-11-21', desc: 'Mobile plan — two lines',        category: 'utilities', amount: -38.00 },
  { id: 26, date: '2026-11-22', desc: 'Board game — family night',      category: 'fun',       amount: -28.50 },
  { id: 27, date: '2026-11-23', desc: 'GreenMart weekly shop',          category: 'groceries', amount: -164.55 },
  { id: 28, date: '2026-11-24', desc: 'Gift for Auntie Lin',            category: 'misc',      amount: -55.00 },
  { id: 29, date: '2026-11-25', desc: 'Hotpot with friends',            category: 'dining',    amount: -68.90 },
  { id: 30, date: '2026-11-26', desc: 'Parking — downtown',             category: 'transport', amount: -15.00 },
  { id: 31, date: '2026-11-27', desc: 'Home repair tools',              category: 'misc',      amount: -31.20 },
  { id: 32, date: '2026-11-28', desc: 'Costco bulk run',                category: 'groceries', amount: -142.30 },
];

// Spending categories, each with its monthly cap and a chart colour.
// Caps are the household's own plan; spent comes from TRANSACTIONS.
export const CATEGORIES = [
  { key: 'groceries', label: 'Groceries',  cap: 950,  color: '#4a7c59' },
  { key: 'dining',    label: 'Dining out', cap: 220,  color: '#c96f3f' },
  { key: 'transport', label: 'Transport',  cap: 180,  color: '#4f7fa8' },
  { key: 'housing',   label: 'Housing',    cap: 1450, color: '#7a5c9e' },
  { key: 'utilities', label: 'Utilities',  cap: 230,  color: '#c39a2b' },
  { key: 'health',    label: 'Health',     cap: 160,  color: '#c25b7a' },
  { key: 'fun',       label: 'Fun & media', cap: 120, color: '#5aa39a' },
  { key: 'clothing',  label: 'Clothing',   cap: 120,  color: '#8a6d4b' },
  { key: 'kids',      label: 'Kids',       cap: 180,  color: '#6a8caf' },
  { key: 'misc',      label: 'Everything else', cap: 100, color: '#8a8f98' },
];

// Long-term savings goals. saved grows with the Contribute buttons.
export const GOALS = [
  { id: 'emergency', name: 'Emergency fund',   note: 'Six months of essentials, for the unexpected.', target: 15000, saved: 11850 },
  { id: 'kyoto',     name: 'Kyoto family trip', note: 'Flights and a week in Japan next spring.',    target: 4500,  saved: 2640 },
  { id: 'education', name: 'Education fund',   note: 'Lily and Noah, a little at a time.',           target: 20000, saved: 9120 },
  { id: 'sofa',      name: 'New living-room sofa', note: 'The old one has earned its retirement.',   target: 1600,  saved: 1050 },
];

// Bills for the month. paid ones match a transaction of the same amount;
// the two pending ones are still to come out of the account.
export const BILLS = [
  { id: 'rent',      name: 'Rent',            amount: 1450.00, due: '2026-11-01', paid: true },
  { id: 'electric',  name: 'Electricity',     amount: 86.40,   due: '2026-11-05', paid: true },
  { id: 'water',     name: 'Water',           amount: 32.10,   due: '2026-11-08', paid: true },
  { id: 'internet',  name: 'Internet',        amount: 45.00,   due: '2026-11-10', paid: true },
  { id: 'mobile',    name: 'Mobile plan',     amount: 38.00,   due: '2026-11-21', paid: false },
  { id: 'card',      name: 'Credit card',     amount: 420.00,  due: '2026-11-28', paid: false },
];

// Closed months, for the report chart. November is always computed live
// from TRANSACTIONS so the chart can never disagree with the other pages.
export const PAST_MONTHS = [
  { month: 'Jun 2026', income: 7120.00,  spending: 3410.25 },
  { month: 'Jul 2026', income: 7205.50,  spending: 3588.10 },
  { month: 'Aug 2026', income: 7150.00,  spending: 3295.75 },
  { month: 'Sep 2026', income: 7290.00,  spending: 3472.60 },
  { month: 'Oct 2026', income: 7310.20,  spending: 3410.85 },
];

// Short, plain advice shown on the dashboard, written for this household.
export const TIPS = [
  { title: 'Groceries are 91% of their cap', body: '$864.30 of $950 spent with two days left in the month — one more shop fits, a big one does not.' },
  { title: 'Housing is doing the heavy lifting', body: 'Rent alone is 43% of November spending. Everything else together costs less than the rent.' },
  { title: 'The sofa is within reach', body: '$550 to go on the new sofa. Skip one takeaway a week and it is paid for by February.' },
  { title: 'Two bills still open', body: 'Mobile ($38.00) and the credit card ($420.00) are due before the month ends — $458.00 in total.' },
];
