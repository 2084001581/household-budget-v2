# household-budget-v2

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/2084001581/household-budget-v2/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/2084001581/household-budget-v2/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth &amp; Ledger is a complete, working household budget site for one family — the Chen household, November 2026 — built as plain static files with no build step and no network requests. It has six linked views: a dashboard (money in, money out, left to allocate, savings rate, a spending donut with a category legend, the budgets closest to their cap, open bills, savings goals and four plain-spoken tips), a transaction list with working category filters, live search, an add-transaction form and per-row delete, category budgets whose caps can be nudged by $25 or reset, savings goals you can add $50 to, bill reminders you can mark paid or undo, and a monthly report with a six-month income-vs-spending chart, a month-by-month table and a November category-share table. Every figure on every page is summed live from the same 32-entry transaction list, so the dashboard, budgets and report always agree with each other, and the layout works on a desktop and on a phone.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
# to build the make.fun hand-in instead:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=rapid-meteor-47-4565&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
