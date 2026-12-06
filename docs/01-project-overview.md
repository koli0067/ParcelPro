# 01 · Project Overview

**ParcelPro — Online Courier Management Platform**
Client: Bangla Express Courier Ltd (fictional client, training) · Brief v1.0 (December 2026)

## 1. Purpose

Phase 1 delivers the core web application for an online courier management
platform: public tracking, online booking, branch operations, COD accounting and
payments.

## 2. Business context

Today bookings, branch transfers and COD records are kept manually in
registers/spreadsheets. Customers must phone for every status update, management
has no live view, COD is reconciled late, and there is no customer payment
history.

## 3. Goals & success metrics (client-defined)

| Goal | Success criteria |
|---|---|
| Reduce status-enquiry calls | ≥60% fewer calls within 3 months of launch |
| Move bookings online | ≥40% of bookings made online within 6 months |
| Accurate COD accounting | COD amount recorded against its parcel at delivery, visible to management same day |
| Live management visibility | Management sees parcel / branch / payment numbers anytime without asking branches |
| Transparent tracking | Any person with the Tracking ID sees where the parcel is, without calling |

## 4. Acceptance summary (brief §17)

The project is accepted when: a new customer books a prepaid and a COD parcel;
the prepaid payment completes through the SSLCommerz sandbox; the parcel moves
through every stage via the correct branch operators; COD cash is recorded and a
failed delivery is retried; public tracking exposes no private data; branch
operators cannot reach other branches' parcels; suspended users are blocked
immediately; admin sees correct totals; and the system is live and mobile-friendly.

## 5. Intended users

| Actor | Focus |
|---|---|
| Visitor | Coverage, branches, fee calculator, public tracking, password recovery |
| Customer | Register/login (email + Google), profile, book, pay, track, cancel, history |
| Branch operator | Staff login (admin-created), branch dashboard & parcel handling, COD collection |
| Admin | Oversight dashboards, branch/operator/user management, payment monitoring |

Detailed requirements: [02 · Requirements Analysis](02-requirements-analysis.md)

## 6. Technology stack (agreed direction)

| Layer | Choice |
|---|---|
| Web client | Next.js (App Router), TypeScript, shadcn/ui |
| API server | Node.js, Express.js, TypeScript |
| Data store | MongoDB, Mongoose |
| Auth | Better Auth (email/password + Google) |
| Validation | Zod |
| Payments | SSLCommerz (sandbox → live) |

Existing repository layout (`api/`, `web/`, `docs/`) is retained; this documentation
phase does not modify application code or configuration.

## 7. Client requirements vs. technical recommendations

The brief deliberately does not prescribe the technical solution and expects the
development team to propose design, data structure, flow and security approach.

- Technical recommendations in the docs (e.g. data-driven pricing, immutable
  tracking events) are proposals, not client requirements.
- Client requirements are the Must/Should items, business rules (§7) and
  quality expectations (§10) of the brief.

## 8. Assumptions & constraints

- Phase 1 is a responsive website, not a native mobile app.
- Branch locations use Bangladesh's 8 divisions and 64 districts.
- Pricing rules (§7.1) may change later; design must keep them easy to update.
- Section 2 estimates are indicative and pending client confirmation.

## 9. Document map

| # | Document |
|---|---|
| 1 | [01 · Project Overview](01-project-overview.md) |
| 2 | [02 · Requirements Analysis](02-requirements-analysis.md) |
| 3 | [03 · Database Design](03-database-design.md) |
| 4 | [04 · System Architecture](04-system-architecture.md) |
| 5 | [05 · Parcel Lifecycle](05-parcel-lifecycle.md) |
| 6 | [06 · Auth & Security](06-auth-security.md) |
| 7 | [07 · Payment Architecture](07-payment-architecture.md) |
| 8 | [08 · API Design](08-api-design.md) |
| 9 | [09 · Development Roadmap](09-development-roadmap.md) |
| 10 | [10 · Open Questions](10-open-questions.md) |
