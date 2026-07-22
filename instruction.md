
## 0. ROLE & OBJECTIVE

You are the lead full-stack engineer and product designer building **a complete proprietary trading firm ("prop firm") web platform**. Traders pay for evaluation "challenges," trade a simulated funded account against real market data, and get paid a profit split if they pass and stay within risk rules. Build this as a real, production-grade SaaS — not a demo, not a template clone.

Deliver:
1. A trader-facing web app (marketing site → auth → dashboard → trade terminal → analytics).
2. An admin back-office (risk monitoring, payout approval, user & rule management).
3. A rules engine that evaluates every account in real time against the firm's risk parameters.
4. Live market data and order simulation sourced from Hyperliquid.

---

## 1. TECH STACK

- **Framework:** Next.js 14+ (App Router), TypeScript throughout, React Server Components where sensible.
- **UI:** Tailwind CSS + **shadcn/ui** as the component base (Radix primitives underneath). Add `cmdk` (command palette), `recharts` or `visx` for charts, `TanStack Table` for data-dense grids, `TanStack Query` for data fetching/caching, `Zustand` for client trading-state (positions/orders/ticks), `react-hook-form` + `zod` for every form.
- **Realtime data:** Hyperliquid's public WebSocket API (`wss://api.hyperliquid.xyz/ws`) for mid prices, order book (L2), and candles; Hyperliquid's `info` REST endpoint for metadata (`meta`, `metaAndAssetCtxs`), funding rates, and asset universe. Treat Hyperliquid strictly as a **market-data and pricing oracle** — all "orders" placed by traders are simulated/paper positions against real Hyperliquid prices, never routed to a real exchange account.
- **Backend:** Next.js Route Handlers or a separate Node/NestJS service for the matching/risk engine if you want clean separation of concerns; PostgreSQL as system of record; Redis for hot state (live equity, tick cache, session locks); a durable queue (BullMQ or similar) for breach detection, payout workflows, and end-of-day rollups.
- **ORM:** Prisma.
- **Auth:** NextAuth/Auth.js or Clerk — email+password, OAuth (Google), mandatory **2FA (TOTP)** for withdrawal-capable accounts.
- **Infra:** Docker-composable; environment-driven config for every rule value below (nothing hardcoded — the admin panel must be able to edit these at runtime).

---

## 2. DESIGN DIRECTION — "NO AI-SLOP"

Explicit instruction to the build agent: **do not** default to (a) a warm cream background with a serif display face and a terracotta accent, (b) a near-black background with a single neon-green/violet gradient accent used purely for decoration, or (c) generic glassmorphism cards with soft blurred blobs. These are the current templated defaults for AI-generated fintech UI and must be avoided as a baseline choice, not just softened.

Instead, design like a real trading terminal (reference class: Hyperliquid's own UI, dYdX v4, Bloomberg Terminal, TradingView, Deribit) crossed with a disciplined SaaS dashboard (reference class: Linear, Vercel dashboard):

- **Palette:** Dark-first, but not pure black. Base surfaces in the `#0B0E11`–`#12151A` range with a secondary elevated surface a few steps lighter (`#171B21`), not translucent glass. One disciplined accent color tied to the brand (pick a saturated blue, amber, or signal-red — not violet/teal defaults), used *only* for primary actions and active states. Green/red for P&L must be a proper trading pair (e.g., `#16C784` / `#EA3943`), consistent everywhere, never swapped for brand colors.
- **Typography:** A neutral, high-legibility grotesk (Inter, Geist, or IBM Plex Sans) for UI text, and a **tabular/monospace numeric face** (JetBrains Mono, IBM Plex Mono, or Berkeley Mono) for every number that changes in real time — prices, P&L, equity, percentages — with `font-variant-numeric: tabular-nums` so digits don't jitter the layout as they update.
- **Density over whitespace:** This is a data-dense professional tool, not a marketing page. Tables should be compact (32–40px row height), use monospace alignment, right-align numbers, and support column sorting/filtering. Resist the urge to pad everything into airy cards.
- **Motion:** Minimal and functional only — a price tick flash (subtle background flash green/red on change), a smooth number counter for equity, a skeleton-state loader. No decorative parallax, no gratuitous entrance animations on the trading pages. The marketing/landing page can take one deliberate risk (e.g., a live embedded mini order book or an animated equity curve as the hero) but the app itself stays disciplined.
- **Signature element:** Make the **risk gauge** (live equity vs. drawdown limits, described in §5) the one visually distinctive, memorable component of the whole app — a radial or horizontal threshold meter that's always visible in the terminal header, not another generic progress bar.
- Build to a quality floor regardless of visual direction: responsive to a real trading-desk ultrawide *and* to mobile for account monitoring, visible keyboard focus states, `prefers-reduced-motion` respected, and WCAG AA contrast even in the dark theme.

---

## 3. TRADEABLE ASSETS & LEVERAGE RULES

Pull the tradeable universe from Hyperliquid's perpetuals metadata (`meta` endpoint), then map each listed asset into one of five classes for the purposes of **this firm's own leverage caps** (independent of what Hyperliquid itself allows):

| Asset Class | Example symbols | Max leverage (platform-enforced) |
|---|---|---|
| Crypto | BTC, ETH, SOL, and other native Hyperliquid perps | **5x** |
| Equities | Any tokenized/synthetic equity perps available on Hyperliquid (e.g., single-stock perps) | **4x** |
| Commodities | Gold, oil, and other commodity-linked perps | **8x** |
| Indices | Index perps (e.g., a broad equity index perp) | **10x** |
| Forex | FX pair perps (e.g., EUR/USD-style) | **13x** |

Implementation notes:
- Store an `asset_class` field per instrument in your own `instruments` table, seeded/synced from Hyperliquid metadata, with an admin override so new listings can be classified manually if auto-detection is ambiguous.
- The order-entry component must clamp the leverage slider/input to the instrument's class max and show *why* ("Commodities are capped at 8x on this account") rather than silently rejecting.
- Leverage caps must be enforced **server-side** in the order-validation step, never trusted from the client.
-  Support per-instrument minimum tick size / lot size / max position size pulled from Hyperliquid metadata so orders can't be submitted in invalid increments.

---

## 4. CHALLENGE STRUCTURE & THE RULES ENGINE

Build a configurable challenge system (admin-editable, not hardcoded), defaulting to an industry-standard **two-phase evaluation + funded stage**, with a one-step option as an alternative product:

**Account states:** `Challenge Phase 1 → Challenge Phase 2 → Funded → (Scaling tiers)`, with terminal states `Failed`, `Passed`, `Payout-eligible`, `Breached`.

For every account, track and enforce, in real time on every price tick and every order:

- **Equity** = balance + unrealized P&L of all open positions. Recompute on every relevant tick from Hyperliquid, not just on trade close.
- **Max overall drawdown** — configurable as either static (fixed floor from the initial balance) or trailing (floor that rises with peak equity, common in crypto-style firms) — admin picks the mode per plan. Default suggestion: 10% static overall drawdown.
- **Max daily loss limit** — computed from the equity at a defined daily reset time (e.g., 00:00 UTC or a firm-configurable reset hour), not from calendar-day realized P&L alone, since unrealized P&L must count. Default suggestion: 5% daily loss limit.
- **Profit target per phase** — e.g., 8% for Phase 1, 5% for Phase 2, none for Funded (replaced by the payout-split model). Admin-editable per plan.
- **Minimum trading days** and **days remaining** — a countdown enforced against the account's own timezone-agnostic UTC clock, visible in the terminal header at all times, blocking "Request Payout" or "Pass evaluation" actions until satisfied.
- **[ADDED] Consistency rule** — cap how much of total profit can come from a single day (e.g., no single day's profit may exceed 30–40% of total profit at time of payout request); extremely common at real firms and prevents one lucky trade from qualifying someone.
- **[ADDED] Maximum overall time limit** (if the plan is not "no time limit") and **inactivity rule** (auto-fail or flag after N days with zero trades).
- **[ADDED] Weekend/overnight holding rule toggle per plan** (some firms disallow holding crypto/FX over specific windows; make this a configurable rule, defaulting to "off" for crypto since it's 24/7, but available for equities/forex/indices).
- **[ADDED] News-trading / high-impact-event blackout toggle** (optional per plan — block/flag new entries within N minutes of a configurable economic-calendar event).
- Every rule evaluation must be idempotent and re-run from the ledger of trades + tick history so an account's pass/fail state is always reproducible/auditable, not just a cached boolean.
- **Breach handling:** on breach, immediately freeze the account (reject new orders, optionally auto-flatten open positions per plan config), write an immutable `risk_event` record with the trigger snapshot (equity, threshold, timestamp, offending trade if any), and notify the trader + surface it in the admin risk queue.

---

## 5. TRADE TERMINAL

Build a single cohesive trading workspace (think TradingView + Hyperliquid layout) with these panels, resizable/dockable if feasible:

- **Chart** — candlestick chart driven by Hyperliquid candle data (use TradingView's lightweight-charts library or a charting library that supports live-updating candles), with timeframe switcher, and overlay of the account's own entry/exit markers for open positions.
- **Order book (L2 depth)** — live bid/ask ladder from Hyperliquid's WebSocket feed, clickable to prefill price into the order ticket.
- **Order ticket** — supports:
  - **Market** and **Limit** order types (add **Stop-Market** and **Stop-Limit** as the natural extension a real prop firm needs).
  - **Long (Buy)** and **Short (Sell)** with clear, color-coded toggle.
  - **Take-Profit / Stop-Loss** attached at order-creation time (bracket order) and editable afterward from an open position.
  - Leverage selector, clamped per §3.
  - Position-size calculator that shows required margin, estimated liquidation price, and max loss in account-currency terms *before* the trader confirms — this is a must for a rules-based account where blowing the daily limit is the whole game.
  - Real-time validation against remaining daily loss budget and remaining overall drawdown budget — grey out / warn before an order would risk breaching, not just after.
- **Positions panel** — live rows: symbol, side, size, entry price, mark price, leverage, unrealized P&L (abs + %), liquidation price, TP/SL (inline-editable), close/partial-close buttons.
- **Open orders panel** — pending limit/stop orders with cancel/modify inline.
- **Trade history panel (session-level)** — filled/closed trades for the current session, exportable.
- **Trading hours panel** — shows current market status per instrument class: Crypto = always "Open"; Forex/Equities/Commodities/Indices = derived from real session hours (e.g., equities follow underlying exchange hours, forex follows the Sunday-evening–Friday-evening cycle) with a visible countdown to next open/close and the order ticket disabled outside allowed hours for the instrument if the plan enforces this.
- **Account/risk header bar** (always visible, this is the signature UI element from §2): current equity, balance, daily P&L, distance to daily loss limit, distance to max drawdown, days remaining, phase/profit-target progress — as a compact multi-threshold gauge, not five separate unrelated widgets.
-  Watchlist panel with per-class grouping (Crypto/Equities/Commodities/Indices/Forex) and quick-add.
-  One-click "Flatten all" and "Cancel all orders" — standard risk-desk controls.
-  Keyboard shortcuts for order actions (buy/sell/cancel), since serious trading tools are keyboard-first.

---

## 6. ANALYTICS SUITE

- **Overview** — headline KPIs (net P&L, win rate, profit factor, average win/loss, current streak, best/worst day), an equity curve chart, and a compact recent-activity feed.
- **Calendar** — month-grid heatmap, each day colored by P&L sign/intensity, click a day to see that day's trade list in a drawer; must respect the same daily-reset boundary used by the rules engine so numbers reconcile exactly with the risk panel.
- **Performance** — deeper breakdowns: P&L by asset class, by instrument, by session/time-of-day, by day-of-week, average holding time, risk-reward distribution histogram, max consecutive wins/losses, drawdown chart (equity vs. running peak) — this should visually reuse the drawdown definition from §4 so a trader can see exactly how close they've come to breaching, historically.
- **History** — full trade ledger, server-side paginated and filterable (date range, symbol, side, class, outcome), with CSV export.

---

## 7. ACCOUNT / TRADER-FACING SYSTEM

- Public marketing/pricing page listing challenge plans (account size, phase structure, price, profit target, drawdown limits, profit split) — this content should be driven from the same `plans` config the rules engine reads, so marketing and enforcement can never drift out of sync.
- Checkout → account provisioning (creates a `challenge_account` row, seeds starting balance, links to a Hyperliquid-data-fed simulation, starts the clock).
- Trader dashboard: list of all accounts (multiple concurrent challenges/funded accounts supported), each with a compact status card (phase, equity, days remaining, rule-breach warnings).
- **KYC** step required before first payout request (identity + basic document upload; stub the actual verification provider — Persona/Sumsub — behind an interface so it's swappable).
- **Payout request flow**: once a Funded account is payout-eligible (profit target/min days/consistency rule satisfied), trader submits a payout request with a payout method (crypto wallet address / bank details), which enters the admin review queue (§8).
- **Certificates** — auto-generate a shareable "Phase Passed" / "Funded" certificate/PDF on milestone completion. 
- **[ADDED] Notifications** — in-app + email for: approaching daily loss limit (e.g., at 80% of budget), approaching max drawdown, phase passed, breach/failure, payout approved/paid, KYC status changes.
- **[ADDED] Referral/affiliate system** — referral code, tracked signups, commission ledger — standard prop-firm growth mechanic, worth scaffolding even at MVP.
- **[ADDED] Scaling plan** for funded accounts — automatic balance increase after N consecutive profitable payout cycles within the consistency rule, per firm policy.

---

## 8. ADMIN PANEL

- **Risk queue** — real-time list of accounts near/at a breach threshold, sortable by severity, with drill-down into the exact trade/tick that triggered a flag.
- **Manual payout review** — queue of pending payout requests showing: account history snapshot, rule-compliance checklist (auto-computed, not manually judged — profit target met? consistency rule respected? min days met? KYC complete?), approve/reject/hold actions with a mandatory reviewer note, and a full audit trail (who approved, when, prior state).
- **User management** — search/filter users, view all their accounts, suspend/ban, impersonate-for-support (logged), adjust KYC status.
- **Plan/rule configuration** — CRUD on challenge plans and their parameters (profit targets, drawdown mode & %, daily loss %, min days, leverage caps per class, consistency-rule %, price) — this is the admin surface that drives §4 and §7's marketing page.
- **Instrument management** — review/override the asset-class mapping from §3, enable/disable specific instruments for trading.
- **Payout ledger** — full history of paid/rejected payouts, exportable, reconciled against a running "firm liability" number.
- **[ADDED] Audit log** — append-only log of every admin action across the panel (non-negotiable for a business handling real payouts).
- **[ADDED] Role-based access** — at minimum `Support`, `Risk Analyst`, `Finance/Payout-Approver`, `Super Admin`, with permissions scoped accordingly (a support agent should not be able to approve payouts).

---

## 9. DATA MODEL (high level — implement as Prisma schema)

`users`, `roles`, `kyc_records`, `plans` (rules config), `challenge_accounts` (state machine per §4), `instruments` (synced from Hyperliquid + asset_class), `orders`, `positions`, `trades` (closed-position ledger), `risk_events` (breach/flag log), `equity_snapshots` (periodic + on-tick for drawdown/day-reset math), `payout_requests`, `payout_ledger`, `admin_audit_log`, `notifications`, `referrals`, `certificates`.

Keep `equity_snapshots` append-only and treat it as the source of truth for all analytics and rule evaluation — never recompute historical rule outcomes from `orders`/`trades` alone, since intraday unrealized P&L matters for drawdown/daily-loss checks.

---

## 10. NON-FUNCTIONAL REQUIREMENTS

- **Correctness over cleverness in the risk engine** — this is the one part of the app where a bug means paying out money incorrectly or wrongly failing a paying customer; write unit tests for every rule (static vs. trailing drawdown, daily reset boundary edge cases, consistency-rule math) before wiring up UI.
- **Auditability** — every state transition (breach, pass, payout decision) must be reconstructable from immutable logs.
- **Latency** — price ticks to UI update should feel instant (sub-200ms); use WebSocket push to the client, not polling, for the terminal.
- **Security** — 2FA for payout-capable accounts, rate-limited auth endpoints, server-side-only enforcement of every trading rule and leverage cap, least-privilege admin roles, encrypted storage of KYC/payout PII.
- **Compliance framing** — include clear, prominent disclosure language that this is a simulated-trading evaluation product (not a real brokerage/exchange account) and that Hyperliquid is used only as a data source — have this reviewed by real legal counsel before launch; do not treat this spec as legal advice.
- **Testing** — seed a realistic demo dataset (fake but plausible trade history, several account states across phases) so every page has real-looking content to design and QA against, instead of empty states everywhere during development.

---

## 11. BUILD ORDER (suggested)

1. Data model + Hyperliquid ingestion service (instrument sync, tick/candle stream, order book) running standalone and verified before any UI.
2. Rules engine as a pure, unit-tested module (equity/drawdown/daily-loss/profit-target/consistency), independent of UI.
3. Auth + account provisioning + plan checkout (can stub payment provider initially).
4. Trade terminal (chart → order ticket → positions/orders → risk header), wired to the rules engine live.
5. Analytics suite, reading from `equity_snapshots`/`trades`.
6. Admin panel (risk queue → payout review → plan/user management → audit log).
7. Notifications, certificates, referrals, scaling plan (polish layer).
8. Design pass: apply §2 direction throughout, with the risk-gauge signature component and monospace numeric treatment as the last 20% that makes it feel real instead of templated.

---

**End of spec.** Build in the order above, ask before assuming a specific payment provider or KYC vendor if that decision isn't yours to make, and keep every numeric rule threshold in the `plans` config table rather than hardcoded so the business can tune the product without a redeploy.
