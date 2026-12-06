# 05 · Parcel Lifecycle

Source: brief §8 (parcel journey), §7 (rules).

## 1. Business journey

1. Customer books parcel online → receives unique Tracking ID.
2. Customer drops parcel at origin branch (or hands over).
3. Origin branch receives and scans.
4. Origin branch sends to destination branch.
5. Destination branch receives.
6. Destination branch sends out for delivery.
7. Delivered (COD collected where applicable) or delivery attempt fails, retried later.
8. Before step 3, customer may cancel.

If origin = destination branch, parcel goes straight from step 3 to step 6.

Every movement recorded with date, time, place and actor; records never edited or deleted.

## 2. State machine

```mermaid
stateDiagram-v2
    [*] --> PendingPayment
    PendingPayment --> AtBranch : PaymentConfirmed
    PendingPayment --> Cancelled : CustomerCancel
    AtBranch --> InTransit : SendToDestination
    AtBranch --> OutForDelivery : OutForDelivery
    InTransit --> AtBranch : ReceiveAtDestination
    OutForDelivery --> Delivered : DeliveryConfirmed
    OutForDelivery --> Failed : DeliveryFailed
    Failed --> OutForDelivery : Retry
    AtBranch --> Cancelled : AdminCancel
```

## 3. State definitions & transitions

| State | Meaning | Exit transitions | Actor / condition |
|---|---|---|---|
| PendingPayment | Prepaid booking created, awaiting gateway confirmation or later resume | → AtBranch (payment confirmed), → Cancelled (customer, before receipt) | Customer / system / admin |
| AtBranch | Parcel at a branch, received & scanned (origin: ready to send; destination: ready for delivery) | → InTransit (send), → OutForDelivery (out for delivery; also same-branch shortcut) | Operator of that branch |
| InTransit | Moving origin → destination | → AtBranch (received at destination) | Operator |
| OutForDelivery | At branch, dispatched for delivery | → Delivered (delivery confirmed + COD collected ≥ due), → Failed (reason mandatory) | Operator |
| Delivered | Terminal success | — | — |
| Failed | Delivery attempt failed; stays at destination branch | → OutForDelivery (retry) | Operator (retry) |
| Cancelled | Terminal cancellation | — | — |

## 4. Transition rules & permissions

| Transition | Allowed actor | Business rule |
|---|---|---|
| CustomerCancel | Customer | Only before parcel received at branch; cancelled parcel immutable |
| PaymentConfirmed | System (post-gateway confirmation) | Prepaid only; prevents double charge |
| SendToDestination | Origin-branch operator | Parcel must be at origin branch |
| OutForDelivery | Destination-branch operator | If origin = destination, straight from receive → out for delivery |
| DeliveryConfirmed | Operator | COD: collected cash must be recorded and ≥ due before delivery completes |
| DeliveryFailed | Operator | Reason mandatory (recipient unavailable, wrong address, refused, phone unreachable, other) |
| Retry | Operator | Failed parcel stays at destination branch; retry allowed |
| AdminCancel | Admin | Only while rules allow; after delivery/cancellation no changes |

## 5. COD delivery rule

A COD delivery can be completed only when the collected cash is recorded and is
not less than the amount due (delivery charge + product amount). Delivery
confirmation requires the COD collection step.

## 6. Terminal states

`Delivered` and `Cancelled` are terminal: no further transitions allowed.

## 7. Tracking events

Every movement must be recorded with date, time, place and actor. Tracking events
are append-only and never edited or deleted (see [03 · Database Design](03-database-design.md),
[06 · Auth & Security](06-auth-security.md)).
