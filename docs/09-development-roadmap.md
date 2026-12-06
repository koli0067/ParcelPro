# 09 · Development Roadmap

Aligned to brief priorities (Must = launch) and phase structure.

## 1. Phase plan

### Phase 0 — Discovery & plan approval (brief §14)
- Confirm team understanding of brief and list open questions ([10](10-open-questions.md)).
- Produce wireframes per user type, database structure, parcel flow, security approach, milestone plan.

### Phase 1 — Foundation
- Project structure (existing `api/`, `web/` preserved).
- Express + Mongoose + Zod + global error handling + env config.
- Branch module (existing) wired; Better Auth setup; base User/Role model.

### Phase 2 — Public surface
- Landing page, branch directory, fee calculator, public tracking, password reset.

### Phase 3 — Customer end-to-end
- Email/Google auth, profile, booking (Prepaid/COD), SSLCommerz sandbox payment + resume,
  my parcels/timeline, cancellation, payment history.

### Phase 4 — Branch operations
- Branch dashboard, parcel handling workflow (receive/send/out-for-delivery/deliver/fail/retry),
  COD collection.

### Phase 5 — Admin
- Dashboards, branch/operator/user management, parcel oversight, payment monitoring.

### Phase 6 — Hardening & launch
- Security review, permission enforcement, performance, traceability, demo data,
  client walkthrough, go-live.

## 2. Milestone mapping (Must items)

| Milestone | Must coverage |
|---|---|
| M1 Public | PUB-1..5, fee calc, tracking |
| M2 Customer | C-1..6, COD booking |
| M3 Payment | SSLCommerz sandbox flow, resume, monitoring |
| M4 Operator | OP-1..5 |
| M5 Admin | AD-1..6 |

## 3. Risks & assumptions

- Estimates and pricing (§2, §7.1) to be confirmed with client.
- First Admin account to be created by dev team with client approval.
- Timeline/budget dates pending plan review.

## 4. Related documents

- [01 · Project Overview](01-project-overview.md)
- [02 · Requirements Analysis](02-requirements-analysis.md)
- [10 · Open Questions](10-open-questions.md)
