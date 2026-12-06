# 06 · Auth & Security

## 1. Authentication approach

- **Better Auth** with email/password and Google login.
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
