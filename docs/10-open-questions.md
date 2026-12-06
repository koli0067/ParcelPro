# 10 · Open Questions

Open items requiring client/clarification. These are documented as open — not
guessed — before development starts.

## 1. Client-side open questions

1. Confirm indicative figures (§2): branch count, daily volume, COD ratio.
2. Budget and Phase-1 delivery timeline (dates pending plan review).
3. First Admin account credentials/setup (dev team proposes, client approves).
4. Google OAuth availability and consent for Bangla Express users.
5. SSLCommerz sandbox/live merchant credentials and supported payment methods in Bangladesh (bKash, Nagad, wallets).
6. COD "product amount" collected on sender's behalf — definition and handling.
7. Pickup arrangements beyond drop-off/handover (scheduling, addresses).
8. Cancellation/refund policy for prepaids and COD.

## 2. Product clarifications

1. Tracking ID format and uniqueness/claim policy.
2. Delivery time windows / retry SLA for failed deliveries.
3. Granularity of addresses (area vs. street) respecting privacy §7.7.
4. Bangla language support timeline.
5. SMS/email notifications explicitly deferred; re-open timing.

## 3. Technical decisions pending

1. Monorepo tooling (npm workspaces vs. separate packages) — no changes to existing setup during doc phase.
2. Next.js ↔ Express integration pattern (BFF/server actions/direct API routes).
3. Session storage and cookie configuration for Better Auth.
4. Backup/retention SLA and hosting region for Bangladesh access.

## 4. Out of scope risks

- Automated refunds/invoicing excluded from Phase 1 but referenced by accounting expectations.

## 5. Next step

Send this plan (brief §14) for review; development starts only after approval.
