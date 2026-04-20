# Ígéret Követő — Project Backlog

## Progress Summary

| Metric | Value |
|---|---|
| Total Tasks | 68 |
| Completed | 0 |
| Remaining | 68 |
| Completion | 0% |

---

## Iteration 0: Project Foundation

**Goal**: A running Next.js 15 + Convex + Clerk + Tailwind v4 project with zero placeholder features.
**Status**: 🔲 Not Started
**UI Required**: No

### Tasks

- [ ] FOUND-01: Scaffold Next.js 15 project with TypeScript, App Router, src/ directory
- [ ] FOUND-02: Upgrade to Tailwind CSS v4 (CSS-first config)
- [ ] FOUND-03: Initialize Convex project and connect to Next.js
- [ ] FOUND-04: Install and configure Clerk for Next.js
- [ ] FOUND-05: Connect Clerk auth to Convex via JWT template (auth.config.ts)
- [ ] FOUND-06: Configure middleware to protect /admin/* routes
- [ ] FOUND-07: Install shadcn/ui and add initial components (Button, Badge, Input, Card, Table)
- [ ] FOUND-08: Create root layout with ConvexProviderWithClerk
- [ ] FOUND-09: Create placeholder pages for /, /about, /promise/[id], /admin, /admin/promises, /sign-in
- [ ] FOUND-10: Create CLAUDE.md with project architecture notes

### Acceptance Criteria

- `npm run dev` starts without errors
- `/` renders (placeholder acceptable)
- `/admin` redirects to `/sign-in` when unauthenticated
- `/sign-in` renders Clerk sign-in UI
- `npx convex dev` shows "Connected" with no schema errors
- TypeScript compiles with zero errors

---

## Iteration 1: Convex Schema and Data Model

**Goal**: Define and deploy the full database schema in Convex with seed data.
**Status**: 🔲 Not Started
**UI Required**: No

### Tasks

- [ ] SCHEMA-01: Define `promises` table in convex/schema.ts with all fields and indexes
- [ ] SCHEMA-02: Define `statusUpdates` table with foreign key to `promises`
- [ ] SCHEMA-03: Write `getPromises` query with filter support (status, category, sourceType)
- [ ] SCHEMA-04: Write `getPromiseById` query
- [ ] SCHEMA-05: Write `createPromise` mutation (admin-only)
- [ ] SCHEMA-06: Write `updatePromise` mutation (admin-only, creates statusUpdate on status change)
- [ ] SCHEMA-07: Write `deletePromise` mutation (admin-only)
- [ ] SCHEMA-08: Write `getStatusUpdatesByPromiseId` query
- [ ] SCHEMA-09: Write `addStatusUpdate` mutation (admin-only)
- [ ] SCHEMA-10: Write `deleteStatusUpdate` mutation (admin-only)
- [ ] SCHEMA-11: Seed script with 5–10 sample promises across categories and statuses

### Acceptance Criteria

- Schema deploys to Convex cloud without errors
- All queries return correctly typed results
- Protected mutations reject unauthenticated callers with `ConvexError`
- Seed data visible in Convex dashboard

---

## Iteration 2: Public Homepage (Promise List)

**Goal**: A real, functional public homepage displaying all promises with filters.
**Status**: 🔲 Not Started
**UI Required**: Yes — ui-designer must design homepage before implementation begins

### Tasks

- [ ] HOME-01: UI design — homepage (ui-designer required before implementation)
- [ ] HOME-02: Implement `PromiseCard` component (title, status badge, category, sourceType)
- [ ] HOME-03: Implement `PromiseList` container connected to `getPromises` Convex query
- [ ] HOME-04: Implement filter panel (status, category, sourceType multi-select)
- [ ] HOME-05: Implement search input wired to query
- [ ] HOME-06: Implement URL-querystring-driven filter state
- [ ] HOME-07: Implement loading and empty states
- [ ] HOME-08: Verify real-time reactivity

### Acceptance Criteria

- All promises from the database render on the homepage
- Filters narrow results correctly
- URL updates when filters change and survives page reload
- New promise created in admin appears without page refresh

---

## Iteration 3: Promise Detail Page

**Goal**: A public detail page showing full promise info and status history timeline.
**Status**: 🔲 Not Started
**UI Required**: Yes — ui-designer must design detail page before implementation begins

### Tasks

- [ ] DETAIL-01: UI design — promise detail page (ui-designer required before implementation)
- [ ] DETAIL-02: Implement `PromiseDetail` component with all fields
- [ ] DETAIL-03: Implement `StatusTimeline` component (ordered list of status updates)
- [ ] DETAIL-04: Implement `/promise/[id]` routing with dynamic Convex query
- [ ] DETAIL-05: Implement loading skeleton and 404 state
- [ ] DETAIL-06: Verify real-time: new status update appears live

### Acceptance Criteria

- `/promise/[id]` shows full promise data
- Status timeline shows all updates ordered by time
- Adding a status update in admin appears on detail page without refresh

---

## Iteration 4: Admin Dashboard

**Goal**: A fully functional admin CRUD interface for promises and status updates.
**Status**: 🔲 Not Started
**UI Required**: Yes — ui-designer must design admin dashboard before implementation begins

### Tasks

- [ ] ADMIN-01: UI design — admin dashboard (ui-designer required before implementation)
- [ ] ADMIN-02: Implement admin layout with navigation
- [ ] ADMIN-03: Implement `/admin` overview page with status count cards
- [ ] ADMIN-04: Implement `/admin/promises` promise table
- [ ] ADMIN-05: Implement `/admin/promises/new` create form
- [ ] ADMIN-06: Implement `/admin/promises/[id]/edit` edit form
- [ ] ADMIN-07: Implement promise delete with confirmation dialog
- [ ] ADMIN-08: Implement `/admin/promises/[id]/updates` status update management
- [ ] ADMIN-09: Implement add status update form (note, evidenceUrl, newStatus)
- [ ] ADMIN-10: Implement delete status update action
- [ ] ADMIN-11: All admin mutations reject unauthenticated callers (verified)

### Acceptance Criteria

- Admin can create, edit, delete promises
- Admin can add and delete status updates
- Status changes auto-create an audit record
- Unauthenticated requests to mutations are rejected

---

## Iteration 5: Real-Time Polish and UX

**Goal**: Smooth real-time experience and UX quality pass.
**Status**: 🔲 Not Started
**UI Required**: No

### Tasks

- [ ] RT-01: Add optimistic updates on admin mutations
- [ ] RT-02: Add status badge color system and visual polish
- [ ] RT-03: Add toast notifications for admin actions
- [ ] RT-04: Add loading skeletons for all async data components
- [ ] RT-05: Responsive design pass on public pages
- [ ] RT-06: Error boundary and error UI for failed queries
- [ ] RT-07: Metadata and `<title>` tags for SEO on public pages

### Acceptance Criteria

- Admin mutations feel instant due to optimistic updates
- All async states have a loading UI
- Public pages render correct `<title>` per page

---

## Iteration 6: About Page and Static Content

**Goal**: Complete the public-facing content pages.
**Status**: 🔲 Not Started
**UI Required**: Yes — ui-designer must design about page before implementation begins

### Tasks

- [ ] ABOUT-01: UI design — about page (ui-designer required before implementation)
- [ ] ABOUT-02: Implement `/about` static page content
- [ ] ABOUT-03: Implement site header with navigation (Home, About)
- [ ] ABOUT-04: Implement site footer

### Acceptance Criteria

- `/about` renders with full content
- Navigation header present on all public pages
- Footer present on all public pages

---

## Iteration 7: Promise Batch Import

**Goal**: Allow the admin to bulk-import promises from a structured JSON file.
**Status**: 🔲 Not Started
**UI Required**: Yes — ui-designer must design import page before implementation begins

### Tasks

- [ ] IMPORT-01: Define import file format (JSON structure matching schema)
- [ ] IMPORT-02: Implement `importPromises` Convex action (validates and inserts batch)
- [ ] IMPORT-03: UI design — import page (ui-designer required before implementation)
- [ ] IMPORT-04: Implement `/admin/import` page with file upload
- [ ] IMPORT-05: Implement import preview (show what will be created before confirming)
- [ ] IMPORT-06: Implement import result summary (N created, M skipped)

### Acceptance Criteria

- Upload a valid JSON file and all promises appear in the database
- Invalid records are skipped with a visible error count
- Duplicate detection prevents double imports
