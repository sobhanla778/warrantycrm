# Coverage — Warranty Management CRM

A multi-tenant SaaS CRM for tracking customers, products, warranties, and
service claims, with automatic expiry alerts and a reporting dashboard.

- **Backend**: Node.js, Express, PostgreSQL, Prisma ORM, JWT auth
- **Frontend**: React (Vite), Tailwind CSS, Recharts
- **Multi-tenancy**: shared database, every row scoped by `tenantId`,
  enforced in middleware — no tenant can ever read or write another
  tenant's data through the API
- **Roles**: `TENANT_ADMIN`, `MANAGER`, `AGENT`

---

## 1. Project structure

```
warranty-crm/
├── backend/     Express API + Prisma schema
└── frontend/    React dashboard (Vite)
```

## 2. Local setup

### Prerequisites
- Node.js 18+
- A PostgreSQL database (local install, Docker, or a free instance from
  Render / Supabase / Neon)

### Backend

```bash
cd backend
cp .env.example .env
# edit .env — set DATABASE_URL to your Postgres connection string,
# and set JWT_SECRET to a long random string (openssl rand -base64 48)

npm install
npx prisma migrate dev --name init   # creates tables
npm run seed                         # optional: loads demo data
npm run dev                          # starts on http://localhost:4000
```

Demo login after seeding: company slug `acme-electronics`, email
`admin@acme.test`, password `Password123!`.

### Frontend

```bash
cd frontend
cp .env.example .env
# edit .env if your API isn't on localhost:4000

npm install
npm run dev   # starts on http://localhost:5173
```

Open `http://localhost:5173` — register a new company workspace or use
the seeded demo login above.

---

## 3. How multi-tenancy works

Every tenant-owned table (`customers`, `products`, `warranties`, `claims`,
`notifications`, `users`) has a `tenantId` column. On every authenticated
request, `requireAuth` middleware decodes the JWT and attaches
`req.user.tenantId`. Every controller query filters `WHERE tenantId =
req.user.tenantId` — the tenant ID is **never** taken from the URL or
request body, which is what prevents one company from reading or editing
another company's records (a class of bug called IDOR — insecure direct
object reference).

Login is scoped by a company slug because a user's email is only unique
*within* a tenant, not globally, which lets two different companies both
have an `admin@company.com` user without collision.

## 4. Warranty status & expiry alerts

A warranty's `status` is normally *computed*, not manually set:
- `ACTIVE` — more than `WARRANTY_EXPIRY_WARNING_DAYS` (default 30) days
  remain
- `EXPIRING_SOON` — inside that window
- `EXPIRED` — end date has passed
- `VOID` — only ever set explicitly by a user (e.g. warranty revoked)

A cron job (`src/services/warrantyExpiry.job.js`) runs daily at 06:00
server time, re-evaluates every warranty, and — whenever a status
actually changes — creates an in-app notification and emails the
tenant's admins (if SMTP is configured; otherwise it just logs).

## 5. Roles & permissions

| Action | TENANT_ADMIN | MANAGER | AGENT |
|---|---|---|---|
| View data / dashboard | ✅ | ✅ | ✅ |
| Manage customers, products, warranties, claims | ✅ | ✅ | ✅ |
| Invite / deactivate teammates | ✅ | ❌ | ❌ |

Extend `requireRole(...)` in `backend/src/middleware/rbac.js` on any
route to tighten this further (e.g. restrict claim deletion to admins).

---

## 6. Deploying to production

### Backend → Render (or Railway/Fly, same idea)

1. Push this repo to GitHub.
2. In Render: **New +** → **Blueprint**, point it at the repo — it will
   read `backend/render.yaml` and provision a free Postgres database and
   a web service automatically, generating `JWT_SECRET` for you.
3. After the first deploy, update the `CORS_ORIGINS` env var to your
   real frontend URL.
4. Render runs `npx prisma migrate deploy` on every deploy (see the
   `startCommand`), so schema changes ship automatically.

If you'd rather deploy manually without the blueprint: create a Postgres
instance, create a Node web service pointed at `backend/`, set the env
vars from `.env.example`, and set the start command to
`npx prisma migrate deploy && node src/index.js`.

A `Dockerfile` is also included in `backend/` if you'd rather deploy to
Fly.io, a VPS, or any container platform.

### Frontend → Vercel

1. Import the repo in Vercel, set the **root directory** to `frontend`.
2. Framework preset: Vite. Build command `npm run build`, output dir `dist`.
3. Set the environment variable `VITE_API_URL` to your deployed backend's
   URL plus `/api`, e.g. `https://warranty-crm-api.onrender.com/api`.
4. Deploy. `vercel.json` is already set up to handle client-side routing.

### After first deploy
- Register your real company workspace at `/register` on the live
  frontend — this is your first `TENANT_ADMIN` account.
- Invite teammates from the **Team** page.
- Optionally run `npm run seed` against production only if you want
  throwaway demo data — not recommended for a real launch.

---

## 7. What to build next (not included in v1)

- Customer-facing self-service portal (submit a claim without staff)
- File attachments on claims (photos of a defect, receipts)
- CSV import/export for bulk warranty registration
- Audit log of who changed what
- Per-plan usage limits tied to `tenant.plan`

The schema (`backend/prisma/schema.prisma`) and route structure are set
up so each of these is an additive change, not a rewrite.
