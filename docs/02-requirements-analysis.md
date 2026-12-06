# 02 · Requirements Analysis

Source: `docs/ParcelPro-Client-Project-Brief.pdf` (v1.0, December 2026)
Priorities: **Must** = required for launch · **Should** = important, may follow
if time is short.

## 1. Functional requirements by actor

### Visitor / public website

| # | Requirement | Priority |
|---|---|---|
| PUB-1 | Landing page: service intro, Bangladesh coverage, active drop-off branches, quick Tracking ID search | Must |
| PUB-2 | Branch locations: map of Bangladesh, searchable by name, code, area or district | Should |
| PUB-3 | Fee calculator: origin, destination, weight → delivery cost before booking | Must |
| PUB-4 | Public tracking: current status + delivery timeline | Must |
| PUB-5 | Password recovery | Must |

### Customer

| # | Requirement | Priority |
|---|---|---|
| C-1 | Sign up / log in: email + password, and Google login | Must |
| C-2 | Profile: name, phone number, profile picture | Must |
| C-3 | Book parcel: origin + destination branches, sender/receiver details, weight, description, Prepaid or COD, cost shown before confirming | Must |
| C-4 | My parcels: view, search, filter, open full tracking timeline | Must |
| C-5 | Pay online: prepaid via SSLCommerz; complete payments left unfinished later | Must |
| C-6 | Cancel booking: only before parcel received at branch | Must |
| C-7 | Payment history: payments + pending prepaid bookings | Should |

### Branch operator

| # | Requirement | Priority |
|---|---|---|
| OP-1 | Secure staff login; accounts created by Admin; no public staff signup | Must |
| OP-2 | Branch dashboard summary: received, ready to send, arriving, out for delivery, delivered, failed, COD collected | Must |
| OP-3 | Branch parcel list: only that branch's parcels; views: at branch now, incoming, booked here, destined here | Must |
| OP-4 | Handle parcels: receive at origin, send to destination, receive incoming, out for delivery, confirm delivery or record failed delivery with reason, retry after failure | Must |
| OP-5 | Collect COD: record cash collected on delivery | Must |

### Admin

| # | Requirement | Priority |
|---|---|---|
| AD-1 | Main dashboard: totals for customers, operators, branches, parcels, in transit, delivered, failed deliveries, prepaid revenue, pending prepaid, COD collected | Must |
| AD-2 | Branch management: add, edit, switch between active/inactive | Must |
| AD-3 | Operator management: create accounts, assign one branch, change branch, suspend/reactivate | Must |
| AD-4 | User management: search users, filter by role/status, suspend/deactivate/reactivate | Must |
| AD-5 | Parcel oversight: see all parcels, cancel where rules allow | Must |
| AD-6 | Payment monitoring: see all online payments and all COD amounts collected on delivered parcels | Must |

## 2. Business rules (client requirements, brief §7)

- **Fees (§7.1):** Dhaka→Dhaka ≤1 kg = ৳60; any other ≤1 kg = ৳120; each extra kg above 1 kg = +৳20; partial kg = full kg (e.g. 2.5 kg outside Dhaka = ৳120 + 2×৳20 = ৳160).
- **Payments (§7.2):** Prepaid = pay online at booking. COD = delivery charge + any sender's-beside product amount; COD cannot complete unless collected cash ≥ due.
- **Cancellation (§7.3):** Customer may cancel only before parcel is received at branch; after that only Admin, while rules allow; cancelled/delivered parcels immutable.
- **Accounts/access (§7.4):** Only customers register publicly; operators/admins never via public signup; operator belongs to exactly one branch; suspension takes effect immediately; no cross-person or cross-role data access via URL manipulation.
- **Branches (§7.5):** Only active branches selectable for new bookings/assignments; each branch has a unique code.
- **Failures (§7.6):** Failed delivery always requires a reason; failed parcel stays at destination branch, retry allowed.
- **Privacy (§7.7):** Public tracking shows TID, status, dates, origin/destination area, current branch, movement history — never phone, email, street address, staff identity or payment details.

## 3. Payment requirements (brief §9)

- SSLCommerz as gateway (sandbox for development, live later).
- Booking remains and can be paid later if payment page closes or payment fails — no double booking.
- Paid parcel must not be charged again.
- Payment counts as paid only after gateway confirmation, not merely on return to site.
- System must not be fooled by altered or repeated payment notifications.
- Management must see every online payment and its outcome.

## 4. Quality expectations (brief §10)

Security, privacy, usability (branch staff basic computer skills, mobile-first),
performance (tracking & fee calculator ≈3 s on typical mobile), reliability (no
duplicates, even under concurrency), traceability (full movement/payment history),
growth, English launch (Bangla later), online hosting with backups.

## 5. Out of scope for Phase 1 (brief §11)

Native mobile apps; SMS/email notifications; rider apps/live GPS; bulk/spreadsheet booking; automated refunds/invoicing; third-party courier/e-commerce integrations; route optimisation.

## 6. Scenario → requirement coverage (brief §12)

1. Prepaid booking with abandoned payment window → C-5, payment requirements.
2. COD delivery with cash collection → OP-5, business rules.
3. Failed delivery + retry → OP-4, business rules.
4. Operator from wrong branch → OP-3, access rules.
5. Suspended staff member → AD-3/AD-4, access rules.

## 7. Missing requirements — flagged, not guessed

The following points need client/clarification instead of assumptions:

- Pickup arrangements beyond "drop-off or handover" (scheduling, pickup address).
- COD "product amount collected on sender's behalf" — what product/charge is included.
- Cancellation consequences (refund/credit policy) not defined.
- Tracking ID format and number-claim policy not defined.
- Delivery time windows / SLA for retries not defined.
- Admin granular permission matrix beyond four roles not defined.
- Google OAuth availability/consent and SSLCommerz Bangladesh payment methods (bKash, Nagad, wallets) not confirmed.
- Refunds and invoicing explicitly out of scope, but related edge cases unhandled.
- Data retention/backup SLA, rate limiting, concurrency controls not yet specified.

## 8. Client requirements vs. technical recommendations

| Client requirement | Technical implication (proposed) |
|---|---|
| Fees may change | Store pricing rule/versioned; do not hardcode in business logic |
| Cancelled/delivered immutable | State machine + append-only tracking events |
| Payment confirmed only via gateway | Idempotent payment records keyed by gateway transaction |
| No private data via tracking | Field-level redaction for public queries |
