# 03 · Database Design

Source of proposed models: client brief + previously provided models, reconciled
against the existing `api/src/modules/branch` Mongoose models. This document
reviews and refines those proposals.

## 1. Entity overview

| Entity | Responsibility |
|---|---|
| Branch | Physical courier outlet (code, name, address, district, area, phone, status) |
| User | Customer / operator / admin; operator → one branch; status/suspension |
| Parcel | Booking: tracking ID, parties, weight, pricing, payment option, status, COD amount |
| Payment | Online payment attempt/result for a parcel (gateway transaction, amount, status) |
| TrackingEvent | Immutable movement/audit record for a parcel |

## 2. Entities & fields (proposal)

### Branch (reviewed)
Existing: `branchCode` (required, unique), `name`, `address`, `district`,
`area`, `phone`, timestamps.

Improvements proposed: add `status` (active/inactive), optional geo coordinates
for the Bangladesh map view, index on `district` + `area`.

### User
`email` (unique, required), `name`, `phone`, `picture`, `role`
(customer | operator | admin), `status` (active | suspended), `branchId`
(operator → exactly one branch), timestamps.

Better Auth manages credentials/session fields; role and branch linkage are
application extensions.

### Parcel
`trackingId` (unique, required), `customerId`, `originBranchId`, `destinationBranchId`,
`weightKg`, `description`, sender info (name/phone), receiver info (name/phone),
`pricing` { `charge`, `currency: BDT` }, `paymentOption` (prepaid | cod),
`status`, `codCollectedAmount`, `cancelled`, timestamps.

### Payment
`gatewayTransactionId` (unique), `parcelId`, `customerId`, `amount`, `currency`,
`method`, `status` (pending | initiated | paid | failed | cancelled), gateway
response reference, timestamps.

### TrackingEvent
`parcelId`, `branchId`, `status`, `actorId`, `notes`, `createdAt`.

## 3. Relationships

```mermaid
erDiagram
    BRANCH ||--o{ PARCEL : "origin branch"
    BRANCH ||--o{ PARCEL : "destination branch"
    USER ||--o{ PARCEL : "places"
    PARCEL ||--o{ PAYMENT : "has"
    USER ||--o{ PAYMENT : "makes"
    PARCEL ||--o{ TRACKING_EVENT : "generates"
    USER ||--o{ TRACKING_EVENT : "performs"
```

- Branch ↔ Parcel: many-to-many resolved through the parcel (origin /
  destination), one-to-many from each branch side.
- User ↔ Parcel: customer places parcels (1—N); operator/admin act via events.
- Parcel ↔ Payment: one-to-many (retry/extend flows produce additional attempts).
- Parcel ↔ TrackingEvent: one-to-many, append-only.

## 4. Validations & indexes

- Branch: unique `branchCode`; index `{ district, area }` for lookups.
- User: unique `email`; index `{ role, status }`; index `{ branchId }`.
- Parcel: **unique `trackingId`**; index `{ status, createdAt }`; `{ customerId }`;
  `{ originBranchId }`; `{ destinationBranchId }`.
- Payment: unique `gatewayTransactionId`; `{ parcelId, status }`; `{ customerId, createdAt }`.
- TrackingEvent: `{ parcelId, createdAt }` (append-only, time-ordered).

- Validation rules: `weightKg > 0`; `charge ≥ 0` and currency BDT; COD collected ≥
  due; references must exist; same origin/destination allowed.

## 5. Business-rule mapping

- Fee snapshot (`charge`) stored on the parcel at booking; rules kept as data,
  not hardcoded.
- COD due amount = delivery charge + product amount; collected amount recorded
  only on delivery confirmation and must be ≥ due.
- Cancellation immutable after terminal states; tracking events never updated
  or deleted.

## 6. Model improvements over the provided set

- Branch: status (active/inactive) required for booking eligibility.
- Parcel: explicit unique Tracking ID and payment option/status fields.
- Payment: gateway transaction id + idempotent status lifecycle.
- Tracking: append-only event log replacing free-form status edits.

These refinements resolve ambiguity in the previously provided models and are
subject to client confirmation before implementation.
