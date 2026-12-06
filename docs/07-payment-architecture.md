# 07 · Payment Architecture

Source: brief §9 (online payment requirements), §7.2 (payment options).

## 1. Payment flow

```mermaid
flowchart LR
    C[Customer] --> B[Parcel Booking]
    B -->|COD| OP[Operator Delivery + COD Collection]
    B -->|Prepaid| GS[SSLCommerz Checkout]
    GS -->|Gateway confirmed| B
    GS -->|Closed / failed| B
    B -->|Paid| ST[Parcel AtBranch]
```

## 2. Payment states

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Initiated : CreateCheckout
    Initiated --> Paid : GatewayConfirmed
    Initiated --> Failed : GatewayFailed
    Initiated --> Cancelled : CheckoutClosedOrFailed
    Paid --> [*]
```

## 3. Requirements mapped to design

| Requirement (brief) | Design response |
|---|---|
| Booking remains if payment closed/failed; pay later, no double booking | Booking stored with payment status `PENDING`; checkout can be resumed; uniqueness of parcel/tracking enforced |
| Paid parcel not charged again | Payment status transitions only forward via confirmed gateway transaction; idempotent keys |
| Paid only after gateway confirmation | Status becomes `PAID` only via gateway confirmation (IPN/callback), not mere return redirect |
| Not fooled by altered/repeated notifications | Verify gateway notification signature; idempotent processing |
| Management sees every payment and outcome | Payment records retained with gateway transaction ID, amount, status, timestamps |

## 4. Money flow

- **Prepaid:** customer pays delivery charge online at booking (via SSLCommerz).
- **COD:** receiver pays cash at delivery; amount collected = delivery charge +
  product amount; recorded against parcel at delivery; must be ≥ due to complete.

## 5. Phase 1 scope

- SSLCommerz sandbox for development, live later.
- No automated refunds / invoicing (out of scope, brief §11).

## 6. Related documents

- [03 · Database Design](03-database-design.md) (Payment entity)
- [05 · Parcel Lifecycle](05-parcel-lifecycle.md) (payment → fulfilment)
- [08 · API Design](08-api-design.md) (payment endpoints)
