# 04 · System Architecture

## 1. Reference architecture

```mermaid
flowchart TD
    subgraph Browser
        UI["Next.js App (TypeScript, shadcn/ui)"]
    end
    subgraph Server["API server (Node.js, Express.js, TypeScript)"]
        AUTH["Better Auth"]
        API["REST API /api/v1"]
        SVC["Services / domain logic"]
        MW["Zod validation + error handling"]
    end
    DB[("MongoDB")]
    SC["SSLCommerz"]
    EXT["Google OAuth"]

    UI -- "HTTPS / JSON" --> API
    API --> AUTH
    API --> MW
    MW --> SVC
    SVC --> DB
    API --> SC
    AUTH --> EXT
```

## 2. Component responsibilities

- **Next.js (`web/`)**: responsive UI, shadcn/ui components, client-side auth
  session handling, tracking/fees UI, branch selection.
- **Express (`api/`)**: REST API mounted under `/api/v1` (existing pattern:
  `modules/<name>/<name>.routes|controller|service|model(.interface)`).
- **Better Auth**: credential + Google auth, session lifecycle, password reset.
- **Mongoose models**: Branch, User, Parcel, Payment, TrackingEvent.
- **Zod**: request/response validation.
- **Global error handler**: centralized error responses.

## 3. Module roadmap (api)

Existing: `branch`. Planned: `auth`, `users`, `parcels`, `payments`, `tracking`,
`admin`, plus operator-scoped parcel actions (branch isolation).

## 4. Cross-cutting concerns

- Server-side permission checks on every action (never trust client role flags).
- Public vs. authenticated routes separated (tracking, fee calculation, auth).
- Error format consistent via global handler; success `{ success, data }`.
- Config via env (`api/src/config/env.ts` pattern); no secrets in code.

## 5. Key flows

- Auth: Better Auth sign-in/sign-up/reset/session → attaches user context.
- Payment: booking → SSLCommerz checkout → gateway confirmation → parcel paid.

See [07 · Payment Architecture](07-payment-architecture.md) and
[06 · Auth & Security](06-auth-security.md).
