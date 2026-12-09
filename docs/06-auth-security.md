# 06 · Auth & Security

## Implementation status

The API uses Better Auth with its MongoDB adapter and email/password
authentication. Public registration always creates an active customer;
role/status/branch fields are not accepted from sign-up requests. Operators are
created through the admin-only API and must be assigned to one active branch.
The first admin is created only by the `api` seed command.

The protected API re-reads both the user and, for operators, the assigned
branch from MongoDB on each request. Admin status changes revoke every stored
session. The `/api/v1/auth/get-session` check also rejects inactive users.
Reusable owner and parcel-branch authorization helpers are available for the
parcel/payment modules; those modules and endpoints are not present in this
repository yet.

### Local setup

Copy `api/.env.example` to `api/.env`, set `DATABASE_URL`, and set a random
`BETTER_AUTH_SECRET` with at least 32 characters. To enable password recovery,
configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and optionally
`SMTP_FROM`; reset requests fail explicitly if SMTP is not configured. Set
`NEXT_PUBLIC_API_URL` in the web environment to the API origin (default:
`http://localhost:5000`).

Create the initial admin account with `npm run seed:admin` from `api`, providing
`ADMIN_EMAIL`, `ADMIN_PASSWORD` (at least 12 characters), and optionally
`ADMIN_NAME` in the environment. This seed operation is not an HTTP endpoint.

The frontend exposes customer-only registration, common email/password login,
forgot/reset password pages, a Next.js proxy guard, and client-side dashboard
checks. The API remains the authorization boundary. Google login is a
non-functional "Coming soon" placeholder and requires no OAuth credentials.

## 1. Authentication approach

- **Better Auth** with email/password; Google login is a UI placeholder until
  OAuth is configured.
- Password recovery flow required (public website Must item).
- Session handling via Better Auth; server-side session validation for API calls.

## 2. Roles & permissions

| Capability | Visitor | Customer | Operator | Admin |
|---|---|---|---|---|
| Public pages: landing, branches, fee calc, tracking, password reset | ✓ | ✓ | ✓ | ✓ |
| Customer self-service: profile, my parcels, cancel, payments | – | ✓ | – | – |
| Operator branch actions: own branch only | – | – | ✓ | ✓ |
| Admin oversight: all branches/parcels/payments/users | – | – | – | ✓ |

- Operators are staff accounts created by Admin; no public staff signup.
- Operator sees only parcels of its single branch (branch scoping).
- Account states are `active`, `suspended`, and `deactivated`.
- No user may reach another role's pages or data by manipulating a web URL
  (route guards + server-side permission checks).

## 3. Suspension rule

Admin suspend/deactivate takes effect immediately, even if the person is
currently logged in (session invalidation).

## 4. Security requirements (client, brief §10)

- Staff and customer data protected; secrets and payment credentials never
  visible to users.
- Every action checked for permission on the server.

## 5. Proposed security measures (technical recommendations)

- Server-side authorization on every endpoint.
- Rate limiting on auth endpoints; secure session cookie config; HTTPS in
  production; password strength policy.
- Immediate session revocation on suspension.

## 6. Privacy & data exposure

- Public tracking returns TID, status, dates, origin/destination area, current
  branch, movement history — never phone, email, street address, staff identity
  or payment details.
- Field-level redaction for public queries (see [02](02-requirements-analysis.md)).

## 7. Related documents

- [04 · System Architecture](04-system-architecture.md)
- [08 · API Design](08-api-design.md)
