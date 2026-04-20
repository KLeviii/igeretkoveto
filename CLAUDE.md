# Ígéret Követő — CLAUDE.md

## Project

Political promise tracker for Hungary's TISZA party (2026–2030 governance).
Tracks ~hundreds of promises from the 240-page government program + individual politician statements.
Content and features evolve heavily over 4 years.

Full spec: `docs/application.md`
Project backlog: `docs/backlog.md` (managed by product-owner agent only)

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript) |
| Backend | Convex (real-time reactive queries) |
| Auth | Clerk (single admin user) |
| Styling | Tailwind CSS v4 (CSS-first, no tailwind.config.ts) |
| Components | shadcn/ui (in `src/components/ui/`) |
| Deployment | Vercel + Convex Cloud |

## Key Directories

```
src/
  app/
    (public)/            # Public routes — no auth required
    (admin)/             # Admin routes — Clerk-protected via middleware
    sign-in/             # Clerk sign-in page
    layout.tsx           # Root layout with Providers
    providers.tsx        # ClerkProvider + ConvexProviderWithClerk
  components/
    ui/                  # shadcn/ui components
  middleware.ts          # Protects all /admin/* routes
convex/
  schema.ts              # Database schema (defined in Iteration 1)
  auth.config.ts         # Clerk JWT configuration for Convex
docs/
  application.md         # Full application specification
  backlog.md             # Project backlog
```

## Auth Pattern

- `src/middleware.ts` protects all `/admin/*` routes via `clerkMiddleware`
- Redirects unauthenticated users to `/sign-in`
- Convex mutations check `ctx.auth.getUserIdentity()` at the top and throw `ConvexError` if null
- Only one admin user — no registration flow

## Real-Time Pattern

- All public data reads use Convex `query` (reactive, auto-updates)
- Do NOT add manual polling, setInterval, or WebSocket code
- Convex handles real-time push automatically

## Convex Patterns

- Reads: `query` functions in `convex/*.ts`
- Writes: `mutation` functions, always validate args with Convex validators
- Admin-only mutations: check `ctx.auth.getUserIdentity()` first
- Indexes defined at schema time — use `.withIndex()` not `.filter()` for performance
- Status changes in `updatePromise` must create a `statusUpdates` record automatically

## Environment Variables

Required in `.env.local` (never committed):

```
NEXT_PUBLIC_CONVEX_URL=          # From Convex dashboard after npx convex dev
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/admin
NEXT_PUBLIC_CLERK_AFTER_SIGN_OUT_URL=/
CLERK_JWT_ISSUER_DOMAIN=         # Clerk frontend API domain for Convex auth
```

## Manual Setup Required (One-Time)

1. **Convex**: Run `npx convex dev` → log in → create project "igeretkoveto" → `NEXT_PUBLIC_CONVEX_URL` is added to `.env.local`
2. **Clerk**: Create account → create app → copy keys to `.env.local`
3. **Clerk JWT Template**: In Clerk dashboard → JWT Templates → New → name it exactly `"convex"` → set `CLERK_JWT_ISSUER_DOMAIN` to the issuer URL shown
4. **Vercel**: Connect GitHub repo, add all env vars from `.env.local`

## Development

```bash
# Terminal 1
npm run dev

# Terminal 2 (required for Convex)
npx convex dev
```
