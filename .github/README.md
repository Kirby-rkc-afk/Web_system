# GitHub Actions CI

## Workflows

### `.github/workflows/ci.yml`
Runs on every push/PR to `main`:

1. **Typecheck & Lint** (`typecheck-and-lint` job)
   - `npm run typecheck` — TypeScript compilation check (strict mode)
   - Lint currently skipped (needs `@typescript-eslint` config)

2. **Build** (`build` job, runs after typecheck passes)
   - `npm run build` — Full Next.js production build including Prisma generate

## Required Repository Secrets

Go to **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Description | Example |
|--------|-------------|---------|
| `DATABASE_URL` | Supabase pooled connection string (port 6543) | `postgresql://postgres.xxx:password@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true` |
| `DIRECT_URL` | Supabase direct connection string (port 5432) | `postgresql://postgres.xxx:password@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres` |
| `AUTH_SECRET` | 32+ byte random hex string for JWT signing | `a1b2c3d4e5f6...` (generate with `openssl rand -hex 32`) |

## Required Repository Variables

Go to **Settings → Secrets and variables → Actions → Variables → New variable**:

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_APP_URL` | Production URL for email links | `https://bagoliya.vercel.app` |

## Optional: Add Lint Later

To enable ESLint with TypeScript support:

```bash
npm i -D @typescript-eslint/parser @typescript-eslint/eslint-plugin
```

Then update `eslint.config.mjs` to use the TypeScript parser.

## Vercel Integration

Vercel auto-deploys on push to `main`. This CI runs **before** Vercel deploy, catching:
- TypeScript errors
- Build failures
- Missing environment variables

If CI passes → Vercel deploy will succeed.