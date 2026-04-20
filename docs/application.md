# Ígéret Követő — Application Specification

**Version**: 1.0
**Date**: 2026-04-20
**Status**: Authoritative — do not modify without cross-team alignment

---

## 1. Purpose and Scope

Ígéret Követő (Promise Tracker) is a public political accountability website tracking the TISZA party's governance commitments during Hungary's 2026–2030 government period.

The site serves two audiences:
- **Citizens (public)**: Browse, filter, and follow the implementation status of hundreds of political promises extracted from the 240-page TISZA government program, as well as statements made by individual politicians.
- **Administrator (private)**: A single authenticated user who creates, updates, and manages all promise records and their statuses in real time as events unfold over the 4-year governance period.

The application is designed to evolve heavily over 4 years. The schema, feature set, and content will grow continuously. Architecture decisions must prioritize maintainability and incremental evolution over premature optimization.

---

## 2. Core Entities

### 2.1 Promise

The central entity of the application. Represents one trackable commitment.

| Field | Type | Description |
|---|---|---|
| `id` | Convex ID | Auto-generated |
| `title` | string | Short, display-ready title (max 120 chars) |
| `description` | string | Full description of the promise (markdown supported) |
| `status` | enum | Current implementation stage (see 2.2) |
| `sourceType` | enum | `"program"` or `"statement"` |
| `category` | string | Thematic category (e.g., "Education", "Healthcare", "Economy") |
| `politician` | optional string | Name of politician if sourceType is "statement" |
| `programReference` | optional string | Page/section reference in the 240-page government program |
| `createdAt` | number | Unix timestamp |
| `updatedAt` | number | Unix timestamp |
| `tags` | string[] | Optional free-form tags for filtering |

### 2.2 Promise Status (Enum)

Ordered stages representing the implementation lifecycle:

1. `not_started` — Promise acknowledged, no action taken
2. `in_progress` — Implementation is underway
3. `completed` — Promise fully fulfilled
4. `failed` — Promise explicitly broken or abandoned
5. `delayed` — Implementation delayed beyond expected timeline
6. `partial` — Partially fulfilled

### 2.3 Source Types

- `program` — Derived from the written TISZA government program (240 pages). Authoritative, document-traceable.
- `statement` — Public statement by a named TISZA politician (press conference, interview, social media, etc.)

### 2.4 Status Update (Audit Log)

Each time a promise status changes, a status update record is created. This provides a visible timeline on the promise detail page.

| Field | Type | Description |
|---|---|---|
| `id` | Convex ID | Auto-generated |
| `promiseId` | v.id("promises") | Reference to the promise |
| `previousStatus` | enum | Status before this update |
| `newStatus` | enum | Status after this update |
| `note` | string | Human-readable explanation of the change |
| `evidenceUrl` | optional string | URL to supporting news article or document |
| `updatedAt` | number | Unix timestamp |

---

## 3. Page Structure

### 3.1 Public Pages (unauthenticated)

#### `/` — Homepage / Promise List
- Displays all promises in a filterable, searchable list
- Filter controls: status, category, sourceType, tags
- Search: full-text search on title and description
- Each promise shows: title, status badge, category, sourceType indicator
- Real-time updates: status changes by the admin are reflected live without page refresh
- Pagination or infinite scroll for large datasets

#### `/promise/[id]` — Promise Detail Page
- Full promise display: title, description, status, sourceType, category, politician (if applicable), programReference (if applicable)
- Status timeline: ordered list of all status updates with notes, evidence links, and timestamps
- Real-time: status updates appear live

#### `/about` — About Page
- Static page explaining the project purpose, methodology, and how promises are tracked
- No dynamic data

### 3.2 Admin Pages (authenticated — Clerk)

#### `/admin` — Admin Dashboard
- Overview: total promises by status (count cards)
- Quick access to recently updated promises
- Link to manage all promises

#### `/admin/promises` — Promise Management
- Table of all promises with inline status badges
- Actions: create new promise, edit existing, delete

#### `/admin/promises/new` — Create Promise
- Form to create a new promise record
- Fields: title, description, status, sourceType, category, politician, programReference, tags

#### `/admin/promises/[id]/edit` — Edit Promise
- Same form as create, pre-populated with existing data
- On save: updates the promise and creates a status update record if status changed

#### `/admin/promises/[id]/updates` — Manage Status Updates
- List of all status updates for this promise
- Form to add a new status update (note, evidenceUrl, newStatus)
- Delete individual updates

### 3.3 Auth Pages

#### `/sign-in` — Clerk sign-in (single admin user)
Clerk-hosted sign-in page, configured for a single authorized user.

---

## 4. Feature Requirements

### 4.1 Real-Time Updates
- All public pages must reflect promise status changes immediately without requiring a page refresh
- Implemented via Convex's built-in reactive query system (no manual polling)

### 4.2 Filtering and Search
- Filter by: status (multi-select), category (multi-select), sourceType (single), tags
- Full-text search across title and description
- Filters must be URL-querystring-driven so filtered views are shareable/bookmarkable

### 4.3 Admin Authentication
- Single admin user only — no registration flow, no multi-user support
- Clerk handles auth; Convex verifies the JWT on every protected mutation/query
- All `/admin/*` routes are protected; redirect to `/sign-in` if unauthenticated

### 4.4 Status Audit Trail
- Every status change creates an immutable status update record
- The detail page shows the full history ordered chronologically
- Status updates cannot be edited — only deleted by the admin

### 4.5 Promise Import (Future Iteration)
- In a later iteration, a batch import mechanism will be built to load promises from a structured data file (CSV or JSON) derived from the government program
- Schema and admin UI must be designed to accommodate this from the start

### 4.6 Responsiveness
- Fully responsive across mobile, tablet, and desktop
- Public pages are the primary target; admin can be desktop-first

---

## 5. Technology Stack

### Frontend
- **Next.js 15** (App Router, TypeScript)
  - Chosen for: React Server Components, file-based routing, Vercel-native deployment
  - App Router enables mixing static and dynamic pages cleanly

### Backend
- **Convex**
  - Chosen for: real-time reactive queries (no polling), TypeScript-first schema, ACID mutations, zero-infrastructure backend
  - All data access goes through Convex queries and mutations
  - Schema defined in `convex/schema.ts`

### Authentication
- **Clerk**
  - Chosen for: native Convex integration via JWT templates, excellent Next.js middleware support
  - Single admin user, email/password or OAuth
  - Convex functions verify Clerk JWT via `ctx.auth.getUserIdentity()`

### Styling
- **Tailwind CSS v4**
  - Chosen for: utility-first, pairs well with shadcn/ui, v4 CSS-first config
- **shadcn/ui**
  - Chosen for: production-ready unstyled components, copy-paste pattern (no external dependency lock-in)
  - Components added incrementally via `npx shadcn add`

### Deployment
- **Vercel** — Next.js frontend (auto-deploy from main branch)
- **Convex Cloud** — backend (auto-deploy via `npx convex dev`)

---

## 6. Project Conventions

### File Structure
```
/
├── src/
│   └── app/
│       ├── (public)/              # Public route group
│       │   ├── page.tsx           # Homepage
│       │   ├── promise/[id]/page.tsx
│       │   └── about/page.tsx
│       ├── (admin)/               # Admin route group (protected)
│       │   └── admin/...
│       ├── sign-in/[[...sign-in]]/page.tsx
│       ├── providers.tsx
│       └── layout.tsx
├── components/                    # Shared React components
│   ├── ui/                        # shadcn/ui components
│   └── ...
├── convex/                        # Convex backend
│   ├── schema.ts
│   ├── promises.ts
│   ├── statusUpdates.ts
│   └── auth.config.ts
├── lib/                           # Shared utilities
├── docs/
│   ├── application.md             # This file
│   └── backlog.md                 # Product backlog (managed by product-owner)
└── public/
```

### Naming Conventions
- Convex functions: camelCase, verb-first (`getPromises`, `createPromise`, `updatePromiseStatus`)
- React components: PascalCase
- Route files: Next.js conventions (`page.tsx`, `layout.tsx`)
- CSS: Tailwind utilities only; custom tokens via CSS variables when needed

### Convex Patterns
- All public reads use `query` (reactive, cached)
- All writes use `mutation` (transactional)
- Protected mutations check `ctx.auth.getUserIdentity()` at the top and throw `ConvexError` if unauthenticated
- Indexes defined at schema time to support filter queries without full table scans

---

## 7. Out of Scope (Current Phase)

- Multi-user admin
- Comment system or public user submissions
- Email notifications or push alerts
- Multi-language support (Hungarian only)
- Scraping or automated promise detection from news sources
- Embedded charts or data visualization (deferred to later iteration)
