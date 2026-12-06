# 08 · API Design

## 1. Conventions

- Base path: `/api/v1` (existing Express setup).
- Response envelope: `{ success: true, data }` / errors via global handler.
- Validation: Zod schemas on request payloads.
- Auth: Better Auth session context; protected routes use session user.

## 2. Endpoint plan

### Public / visitor
| Method | Path | Purpose | Priority |
|---|---|---|---|
| GET | `/api/v1/branches` | List branches (public) | Must (exists) |
| GET | `/api/v1/branches/:id` | Branch detail | Should |
| POST | `/api/v1/tracking/lookup` | Track by Tracking ID | Must |
| POST | `/api/v1/calculations/fee` | Delivery fee calculation | Must |

### Auth (Better Auth)
| Method | Path | Purpose |
|---|---|---|
| POST | `/api/v1/auth/sign-up/email` | Customer registration |
| POST | `/api/v1/auth/sign-in/email` | Credential login |
| POST | `/api/v1/auth/sign-out` | Logout |
| POST | `/api/v1/auth/reset-password` | Forgot/reset password |
| GET | `/api/v1/auth/session` / Google callback | OAuth session |

### Customer
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/customers/me` | Profile |
| PATCH | `/api/v1/customers/me` | Update profile |
| GET | `/api/v1/customers/me/parcels` | My parcels (search/filter) |
| GET | `/api/v1/customers/me/parcels/:id` | Parcel detail + timeline |
| POST | `/api/v1/customers/me/parcels/:id/cancel` | Cancel booking |
| GET | `/api/v1/customers/me/payments` | Payment history / pending bookings |

### Payments
| Method | Path | Purpose |
|---|---|---|
| POST | `/api/v1/payments/checkout` | Create pending booking + SSLCommerz checkout (supports resume) |
| POST | `/api/v1/payments/verify` | Gateway confirmation handling (IPN/callback) |
| GET | `/api/v1/payments/:id` | Payment status |

### Branch operator (branch-scoped)
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/operators/me/parcels` | Branch parcel list views (at branch, incoming, booked here, destined here) |
| POST | `/api/v1/operators/me/parcels/:id/actions/receive` | Receive at origin / incoming |
| POST | `/api/v1/operators/me/parcels/:id/actions/send` | Send to destination |
| POST | `/api/v1/operators/me/parcels/:id/actions/out-for-delivery` | Out for delivery |
| POST | `/api/v1/operators/me/parcels/:id/actions/deliver` | Confirm delivery + COD collection |
| POST | `/api/v1/operators/me/parcels/:id/actions/fail` | Record failed delivery (reason) |
| POST | `/api/v1/operators/me/parcels/:id/actions/retry` | Retry delivery |

### Admin
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/admin/dashboard/stats` | Management dashboard totals |
| CRUD | `/api/v1/admin/branches` | Branch management |
| CRUD | `/api/v1/admin/operators` | Operator management |
| PATCH | `/api/v1/admin/users/:id/status` | Suspend / deactivate / reactivate |
| GET | `/api/v1/admin/parcels` | Parcel oversight |
| POST | `/api/v1/admin/parcels/:id/cancel` | Cancel where rules allow |
| GET | `/api/v1/admin/payments` | Payment monitoring |

## 3. Design notes

- Operator/admin actions enforce branch ownership server-side.
- Cancellation eligibility enforced by state machine ([05](05-parcel-lifecycle.md)).
- COD collection validated server-side (collected ≥ due).

## 4. Related documents

- [04 · System Architecture](04-system-architecture.md)
- [06 · Auth & Security](06-auth-security.md)
