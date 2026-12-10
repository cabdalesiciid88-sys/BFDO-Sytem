# Project Status

Living checklist. Update this file as work completes — this is the single
place to check "is X actually done" rather than trusting chat history.

Last updated: 2026-10-14.

## Phases 1-6 are complete

Scaffold, schema, folder structure, core docs, real working authentication,
the core organizational modules (dashboard metrics, Projects, Activity
Register, Tasks, Meetings & Decisions, Team management), the Digital
Archive & Public Gallery, Reporting & administration, and now Reliability &
deployment (automated test suites, a verified backup/recovery drill,
security headers, and the full doc set) are all done — verified by
`lint`/`tsc`/`next build`, by automated tests (Vitest + Playwright), and by
actually using every module in a browser against a real local MySQL
database. See below for detail and for what's still blocked. This repo is
at **feature-complete, pending only external blockers** (production
database credentials, confirmed Hostinger Node version, SMTP) — see
"Blockers" below.

## Platform decision record

- Hosting: **Hostinger shared/Business hosting (cPanel, Phusion Passenger)**,
  not Vercel/Supabase as originally drafted.
- Database: **MySQL** via Prisma ORM, not Postgres/Supabase. No Row-Level
  Security — authorization is enforced entirely in application code
  (`lib/permissions/`). See `docs/permissions.md` and `docs/security.md`.
- Auth: custom session system (bcrypt + hashed session tokens in MySQL),
  not Auth.js/Supabase Auth — see `docs/architecture.md` for why.
- File storage: local disk on the server, not Supabase Storage/S3.
- Media scope v1: **images and documents only**. Video fields exist in the
  schema but upload UI/storage ships later (cost/complexity control, per
  explicit user decision).

## Phase 1 — Repository & architecture

- [x] Inspect environment (Node 24, npm 11, Git 2.54 confirmed available).
- [x] Scaffold Next.js (App Router, TypeScript strict, Tailwind v4, ESLint).
- [x] `next.config.ts` set to `output: "standalone"` for cPanel/Passenger.
- [x] Prisma installed, pinned to a matched stable CLI+client pair (7.10.0 —
      npm's "latest" tag pointed at an 8.0 release candidate; pinned to the
      last fully stable release instead).
- [x] Prisma 7 connection model: connection strings no longer live in
      `schema.prisma` — `prisma.config.ts` holds the URL for CLI/migrate
      commands, and the running app builds a `@prisma/adapter-mariadb`
      driver adapter from `DATABASE_URL` at runtime (`lib/db/client.ts`).
      This driver works against both MariaDB and vanilla MySQL.
- [x] Full database schema drafted (`prisma/schema.prisma`) — 20 models
      covering identity/auth, projects, activities, tasks, meetings,
      decisions, reports, digital archive, public gallery approvals, audit
      logs, notifications.
- [x] `docs/database-schema.md`, `docs/permissions.md` (permission matrix),
      `docs/architecture.md`, `docs/security.md` written.
- [x] shadcn/ui + Lucide + React Hook Form + Zod installed and wired
      (note: this shadcn CLI generation did not include a `form.tsx`
      wrapper component for this registry style — forms will be built
      directly with `react-hook-form` + `zodResolver` + the installed
      primitives rather than depending on that wrapper).
- [x] Folder structure in place (`features/`, `types/`, `tests/`, `e2e/`,
      `lib/{db,auth,permissions,storage,validation,reports}/`).
- [x] `npm run lint`, `npx tsc --noEmit`, and `npm run build` all pass
      cleanly on the bare scaffold (confirms `output: "standalone"` +
      Prisma 7 driver-adapter setup actually works end to end).
- [x] Initial migration applied — against a **local development** MySQL 8.4
      instance running in Docker (container `bfdo-mysql-dev`, mapped to host
      port **3307**, not 3306 — this machine already runs an unrelated
      project's MySQL container on 3306, so 3307 avoids any conflict). All
      20 tables created and verified. Production migration against the real
      Hostinger database is still pending real credentials — see
      "Blockers" below.

## Phase 2 — Authentication & permissions (complete)

- [x] Custom session auth: bcrypt password hashing (`lib/auth/password.ts`),
      random-token sessions hashed with SHA-256 in MySQL
      (`lib/auth/session.ts`), httpOnly/secure/SameSite=Lax cookie. No public
      self-registration — accounts are admin-created only (enforced simply
      by there being no sign-up route).
- [x] Login/logout server actions (`features/auth/actions.ts`) with generic
      "invalid email or password" errors (no account-enumeration leak) and
      a simple in-memory rate limiter on login (`lib/auth/rate-limit.ts`).
- [x] `lib/permissions`: role-based capability sets (`roles.ts`),
      project-membership checks with org-wide bypass for Admin/Leadership
      (`project-access.ts`), and a `ForbiddenError` convention for the
      route layer to turn into `notFound()`.
- [x] `lib/audit/log.ts` — the one and only way anything writes to
      `audit_logs` (append-only by construction). Full audit event wiring
      happens feature-by-feature starting Phase 3/5.
- [x] Protected route layout (`app/(app)/layout.tsx`) — calls
      `requireUser()`, which redirects to `/login` for anyone without a
      valid, non-expired, ACTIVE-status session. Renders the sidebar/topbar
      app shell (`components/app-shell/`) with a role-filtered nav
      (`lib/nav/main-nav.ts` — only lists routes that actually exist, by
      design, so there are no dead links).
- [x] First-administrator bootstrap script (`npm run create-admin`, reads
      `BOOTSTRAP_ADMIN_EMAIL`/`BOOTSTRAP_ADMIN_PASSWORD` from `.env`).
- [x] **Manually verified end-to-end in a real browser** against the local
      Docker MySQL database: login with wrong/right credentials, protected
      route redirect when logged out, sidebar/topbar render with real user
      data, sign-out, and confirmed via direct DB query that sign-out
      actually deletes the session row (not just the cookie). Caught and
      fixed one real runtime bug this way (a Base UI `Menu.GroupLabel`
      needed a `<Menu.Group>` wrapper — `components/ui/dropdown-menu.tsx`
      pattern) that `tsc`/`eslint`/`next build` all missed.
- [ ] Not yet built: password reset flow, and the "deactivation revokes all
      sessions" transactional helper (straightforward given
      `destroyAllSessionsForUser()` already exists in `session.ts` — wiring
      it into an actual admin action is Phase 3's User Management work).

## Phase 3 — Core organizational modules (complete)

- [x] Dashboard (real metrics, permission-aware org-wide vs. assigned-only
      scoping; stat tiles + Projects/Tasks status bar charts via Recharts
      using the app's existing grayscale `--chart-*` theme tokens, not an
      introduced color palette).
- [x] Project management (CRUD, search/filter, status, archiving, member
      management with role-in-project).
- [x] Activity Register (CRUD, search/filter, timeline view; org-wide
      activities are admin-only, project activities require membership).
- [x] Tasks module (CRUD, assignment, priority, due date, status updates —
      a separate lighter "update my assigned task's status" action from the
      full manage/reassign action, per the permission matrix).
- [x] Meetings & Decisions module (meetings with participants; decisions
      creatable standalone or inline from a meeting, inheriting its
      project).
- [x] Team management (admin): user list/filter, create account (no email
      invite yet — admin sets and shares an initial password directly, see
      Blockers), edit role/department, deactivate/reactivate (wired to
      `destroyAllSessionsForUser()` pattern, run inside the same
      transaction as the status flip per `docs/permissions.md` hard rule
      3), admin-initiated password reset.
- [x] Nav entries added for every new route (`lib/nav/main-nav.ts`), Team
      gated to `CAN_MANAGE_USERS`.

### Bugs found and fixed during manual browser verification

These were real defects caught by actually clicking through the app, not
just by `tsc`/`lint`/`build` (which all passed throughout and caught none
of them) — kept here as the concrete justification for always browser-
testing UI changes on this project:

1. **`<Button render={<Link .../>}>` without `nativeButton={false}`** — Base
   UI's `Button` defaults to expecting a real `<button>`; rendering it as a
   `<Link>` (an `<a>`) throws a console warning and degrades accessibility
   semantics. Fixed across all 12 occurrences introduced in Phase 3.
2. **`formData.get()` returns `null`, not `""`, for a field absent from the
   DOM** (e.g. an admin-only select that didn't render for a non-admin, or
   a conditionally-hidden project picker) — every feature's `emptyToUndefined`
   zod preprocessor only handled empty-string, not `null`, so a missing
   optional field crashed validation with "expected string, received null"
   instead of being treated as absent. Fixed in all 6 `features/*/schema.ts`
   files; this is a one-line helper repeated per feature, worth checking
   first if a *new* optional form field reports this same error.
3. **Base UI `Select` needs an `items` prop to display a human label** —
   without it, `SelectValue` falls back to showing the raw stored value
   (e.g. a user's UUID) once a selection is committed via keyboard
   navigation, not just a mouse click. Fixed by adding `items={...}` (value
   → label pairs) to every dynamic-options `Select` introduced in Phase 3.
   Any *new* `Select` bound to IDs (users, projects, etc.) needs this too.
4. **Base UI `Select` warns if an uncontrolled `defaultValue` changes after
   mount** — `TaskStatusForm` re-renders in place (via `revalidatePath`,
   no navigation) after a successful status update, so its `status` prop
   changes on an already-mounted instance. Fixed by keying the component
   on the server-confirmed value (`key={`${status}:${notes}`}`) so it
   remounts fresh instead. Any other client form that both (a) reads a
   server value into an uncontrolled `Select`/`defaultValue` and (b) can
   be re-rendered in place without navigating (no `redirect()` on success)
   needs the same treatment.

## Phase 4 — Digital Archive & Public Gallery (complete)

- [x] Private local-disk storage + safe path generation (`lib/storage/paths.ts`,
      `lib/storage/file-io.ts`).
- [x] Upload validation — server-side magic-byte sniffing via `file-type`
      (not extension-trusting), size limits (`lib/storage/validate-upload.ts`).
- [x] Thumbnail generation for images via `jimp` (`lib/storage/thumbnail.ts`).
- [x] Archive browse/search UI (`/archive`) — filename/description/keyword
      search, category and project filters, status badges.
- [x] Public gallery + approval/revocation workflow: upload → submit for
      gallery → admin review queue (`/archive/review`) approve/reject with
      caption/reason → live on unauthenticated `/gallery` → admin revoke
      pulls it immediately. Every byte-serving route (`app/api/media/[id]`,
      `app/api/public/media/[id]`, and their `/thumbnail` variants)
      re-checks permission/approval status per request rather than trusting
      a cached listing, per `docs/permissions.md` hard rule 5.
- [x] **Manually verified end-to-end in a real browser**: uploaded a PNG
      through `/archive/upload`, confirmed thumbnail + metadata rendered on
      the detail page, submitted it for the public gallery, approved it
      with a caption from `/archive/review`, confirmed it rendered on the
      unauthenticated `/gallery` page in a separate tab with no session,
      then revoked it and confirmed it was removed from `/gallery`
      immediately (no stale cache).

### Bug found and fixed during manual build/browser verification

1. **`/gallery` had no `dynamic` export, so Next.js tried to statically
   prerender it at build time** — `next build` failed outright trying to
   query `media_approvals` during the static-generation phase (no request
   context, and build-time DB availability shouldn't be a prerequisite for
   a page whose content changes whenever an admin approves/revokes
   something anyway). Fixed by adding
   `export const dynamic = "force-dynamic"` to
   `app/(public)/gallery/page.tsx`. `next build` now completes cleanly end
   to end (confirmed) and the page still updates live. Any other page under
   `app/(public)/` that queries the DB without an auth check (which would
   otherwise force dynamic rendering implicitly via `cookies()`) needs the
   same treatment.

## Phase 5 — Reporting & administration (complete)

- [x] Reports (activities by date/project/category, task status, archive
      uploads, gallery approvals) — `/reports`, `features/reports/`. Each
      report type reuses the exact same permission-scoped query shape as
      its source feature (e.g. the activities report mirrors
      `listActivities`'s org-wide-vs-assigned-projects scoping). The
      Gallery Approvals report is additionally narrowed to
      `CAN_VIEW_ORG_WIDE` (Admin/Leadership only), since that workflow
      itself is admin/leadership-only — a Project Manager can run the other
      three reports but not this one.
- [x] CSV export (`/api/reports/export`) — a GET route handler that calls
      the *same* scoped query functions the `/reports` page renders from,
      not a separate less-guarded path. Every export is also recorded as a
      `reports` row (history, per `docs/database-schema.md`) and an
      `audit_logs` entry (`report.export`).
- [x] Audit logging wired into every sensitive action — every
      `features/*/actions.ts` across Phases 2-5 now has a 1:1 ratio of
      exported server actions to `recordAuditLog` calls, including
      `features/auth/actions.ts` (`auth.login`, `auth.login_failed`,
      `auth.logout`), which had none before this phase.
- [x] Audit log viewer (`/audit`, admin-only, `features/audit/`) — filter
      by actor/action/target type/date range, paginated.
- [x] System settings page (`/settings`, admin-only, `features/settings/`)
      — organization name, support email, and a **public gallery kill
      switch** (`publicGalleryEnabled`) that's wired into real behavior:
      when off, `/gallery` shows "temporarily unavailable" and both public
      byte-serving routes (`/api/public/media/[id]` and its `/thumbnail`
      variant) 404, re-checked per request like every other access-control
      check in the archive/gallery system — not just hidden in the UI.
- [x] **Manually verified end-to-end in a real browser**: ran all four
      report types with real data, downloaded and inspected two CSV
      exports (gallery approvals, archive uploads), confirmed the
      `report.export` audit entry and `reports` row appeared, filtered the
      audit log viewer, toggled the public-gallery kill switch off and
      confirmed `/gallery` and the public media/thumbnail routes all
      404/show-unavailable, then toggled it back on and confirmed the
      gallery was immediately live again — all via `revalidatePath`, no
      stale cache.

### Schema addition

- **`org_settings`** — singleton row (fixed id `"singleton"`), created on
  first read by `features/settings/queries.ts`'s `getOrgSettings()` rather
  than requiring a seed step. Not modeled as a generic key-value table —
  deliberately just the fields that have real wired-up behavior today
  (see `docs/database-schema.md`).

## Phase 6 — Reliability & deployment (complete)

- [x] Unit/integration/authorization/E2E tests — Vitest (`tests/`) against
      a dedicated test database, Playwright (`e2e/`) against a real running
      dev server. See `docs/testing.md` for the full picture, including the
      honest "not covered yet" list (most feature CRUD paths still rely on
      manual browser verification, by design — not silently skipped).
      43 Vitest tests + 6 Playwright tests, all passing as of this writing.
    - `tests/permissions/roles.test.ts` — every capability constant in
      `lib/permissions/roles.ts` against the full `docs/permissions.md`
      matrix, exact-set assertions (over-grant is a bug too).
    - `tests/auth/` — session lifecycle + password hashing, against the
      test database.
    - `tests/authorization/hard-rule-{1-6}-*.test.ts` — one file per hard
      rule in `docs/permissions.md`, by name.
    - `e2e/golden-path.spec.ts`, `e2e/admin-route-protection.spec.ts` —
      login/logout/wrong-password and admin-only-route 404 enforcement in
      a real browser.
- [x] Backup & recovery procedure documented **and actually tested**
      (`docs/backup-recovery.md`) — `scripts/backup.ts`/`restore.ts`, run
      for real: backed up the live dev database + file storage, restored
      both into the separate test database/a scratch path, verified row
      counts and file checksums matched exactly. This caught and fixed a
      real bug in the restore script before it ever mattered (see that
      doc's "restore drill" section for what broke and why).
- [x] `docs/deployment.md`, `docs/security.md`, `docs/user-guide.md`,
      `docs/backup-recovery.md`, `docs/testing.md` all written/updated.
- [x] Security headers added (`next.config.ts`): CSP, HSTS, X-Frame-Options,
      X-Content-Type-Options, Referrer-Policy, Permissions-Policy,
      `X-Powered-By` disabled. Verified in both a real browser (dev mode,
      console clean) and against a built-and-run standalone production
      server (confirmed `'unsafe-eval'` — needed only for Next's dev-mode
      debugging — is absent from the production response header). See
      `docs/security.md` "Security headers" for what's deliberately not
      maximal yet (no nonce-based CSP).
- [x] Lint, typecheck, build all passing (reverified after every change in
      this phase, not just once at the end).
- [x] Final readiness review against the spec's Definition of Done — see
      below.

### Bugs found and fixed during Phase 6 verification

Consistent with every prior phase, real defects surfaced from actually
running things, not from review:

1. **`scripts/restore.ts`'s file-storage restore silently targeted the
   wrong directory.** A tar archive's internal top-level folder name is
   whatever `STORAGE_ROOT` was named *at backup time* — extracting
   directly into the restore target's parent directory reproduced that
   *old* name there instead of the requested `STORAGE_ROOT`, and on this
   first run that old name happened to collide with the live dev
   `.local-storage` directory (harmless only because the content was
   identical). Fixed by extracting into a throwaway staging directory
   first, then renaming the one extracted folder to the actual target —
   found and fixed by actually running a restore, not by inspection.
2. **GNU tar on Windows misreads an absolute `C:\...` path as a
   `user@host:path` remote-tar spec** (the drive-letter colon) — both
   backup and restore scripts now pass `--force-local`.
3. **Dashboard/report status-bar charts were nearly invisible in light
   mode.** `components/charts/status-bar-chart.tsx` filled every
   single-series bar with `--chart-1`, the grayscale palette's *lightest*
   step (`oklch(0.87 0 0)`) — against a near-white card background that's
   a ~13-point lightness gap, well under WCAG's 3:1 minimum for graphical
   objects. Found while screenshot-diffing during the CSP rollout (a
   seemingly-correct DOM/fill value made it easy to misdiagnose as a CSP
   bug at first — confirmed it wasn't by checking computed styles
   directly). Fixed by switching to `--chart-3` (mid-gray), clearly
   visible against both light and dark card backgrounds.
4. Confirmed `.env*` wildcard already covered the new `.env.test`, but
   added explicit `.gitignore` entries for `/backups/`, `/test-results/`,
   `/playwright-report/`, and `/.local-storage-test/` — none of these
   existed before this phase and none should ever be committed.

### Final readiness review

Against this project's own tracked Definition of Done (`docs/permissions.md`
matrix + `docs/project-status.md` phase checklists — the closest available
proxy to "the spec" inside this repo):

- All 6 phases complete, each independently verified by `lint`/`tsc`/
  `next build` **and** real browser use (Phases 1-5) or automated tests
  exercising the same (Phase 6).
- Every hard rule in `docs/permissions.md` has a named regression test.
- Every `features/*/actions.ts` sensitive action is audit-logged (1:1
  ratio of exported actions to `recordAuditLog` calls, confirmed Phase 5).
- Backup/recovery isn't just documented — it was run for real, against
  real data, and the one bug it caught was fixed before being trusted.
- **Still genuinely open**, honestly: no CI pipeline (deliberate — see
  `docs/security.md`), no nonce-based CSP, no automated backup-verification
  schedule, most feature CRUD paths still rely on manual testing rather
  than automated regression coverage, and the three items in "Blockers"
  below (production database, confirmed Hostinger Node version, SMTP)
  are genuinely external dependencies no amount of further local work
  resolves.

## Platform upgrade (Dec 2026): public website, CRM, member portal

Second round of work, extending (not rebuilding) the system above. Stack
decision re-confirmed by the user on 2026-12-10: **keep MySQL + Hostinger
disk storage**. Email/SMTP deferred. Testing is done against the
temporary-domain Hostinger database (user-approved), with a manual backup
taken first.

Planned phases: 2 people management · 3 member portal · 4 roles/permissions
& teams · 5 CRM · 6 public website · 7 CMS & applications · 8 media · 9
notifications & hardening.

### Phase 2: Unified people management (code complete, awaiting DB test)

- [x] One identity per person: `users` extended with category, position,
      supervisor, location, joining date, archived status. New tables:
      `member_profiles`, `member_history`, `positions`, `id_sequences`.
- [x] Permanent BFDO IDs (`BFDO-001` format, user-chosen), allocated
      in-transaction from `id_sequences`; UNIQUE in DB; never reused.
      All user creation goes through `lib/members/create-member.ts`.
- [x] Migration `20261210120000_unified_members` backfills IDs for existing
      users (oldest first) before making the columns NOT NULL.
- [x] Members directory (`/team`, nav label "Members"): search by
      name/email/BFDO ID, filters, pagination; profile page with projects,
      supervisees, history; suspend/archive/reactivate with confirmation.
- [x] Organization structure page (`/organization`): departments and
      positions.
- [x] BFDO logo (cropped from a screenshot; replace with the original file
      when available) in sidebar, login and public header.
- [x] lint, tsc, `next build` pass; pure unit tests pass.
- [ ] Apply migration to the Hostinger DB, run DB tests
      (`tests/members/member-identity.test.ts`), browser-verify.

## Local development database

A dedicated MySQL container for this project runs in Docker:

```
docker run -d \
  --name bfdo-mysql-dev \
  -e MYSQL_ROOT_PASSWORD=bfdo_dev_root_pw \
  -e MYSQL_DATABASE=bfdo_management \
  -e MYSQL_USER=bfdo_app \
  -e MYSQL_PASSWORD=bfdo_dev_app_pw \
  -p 3307:3306 \
  mysql:8
```

(Already created once — after a machine restart, Docker Desktop must be
running and the container restarted with `docker start bfdo-mysql-dev`
rather than re-run, or you'll get a "container name already in use" error.)
`.env`'s `DATABASE_URL` points at `localhost:3307` with these dev-only
credentials. This is intentionally on a non-default port (3307, not 3306)
because this machine already runs an unrelated project's MySQL container
on the standard port — the two are fully isolated from each other.

These are throwaway local credentials, not used anywhere near production.

A **second database**, `bfdo_management_test`, lives on the same container
— used exclusively by the automated test suites (`docs/testing.md`), never
touched by manual browser verification. Create it once with:

```sh
docker exec bfdo-mysql-dev mysql -u root -pbfdo_dev_root_pw -e \
  "CREATE DATABASE IF NOT EXISTS bfdo_management_test; GRANT ALL PRIVILEGES ON bfdo_management_test.* TO 'bfdo_app'@'%'; FLUSH PRIVILEGES;"
DATABASE_URL="mysql://bfdo_app:bfdo_dev_app_pw@localhost:3307/bfdo_management_test" npx prisma migrate deploy
```

Re-run `prisma migrate deploy` against it after any new migration — it
doesn't share schema state with `bfdo_management` automatically.

## Blockers / things only the user can provide

1. **A MySQL database to connect to.** Either:
   - create one now in Hostinger's hPanel (MySQL Databases section) and
     share the resulting `DATABASE_URL` pieces (host, port, db name, user,
     password) via a local `.env` file (never paste the password in chat),
     or
   - confirm you want local development against a MySQL instance running
     on this machine first (e.g. via XAMPP/local MySQL), with production
     credentials added later.
2. **Confirm Node.js version available in Hostinger's cPanel "Setup Node.js
   App"** — this determines whether Next.js 16 / Prisma 7 will run as-is on
   the production server (both expect a reasonably current Node 20+/22+
   runtime). If Hostinger's selector tops out lower, some dependencies may
   need downgrading before deployment.
3. **Email sending** (for invitations and password reset) needs SMTP
   credentials (Hostinger's own mailbox SMTP, or a transactional provider).
   Without these, invite/reset links will be generated and visible to an
   admin but not auto-emailed.

None of these block continued development — Phase 1 structure, schema, and
Phase 2+ feature code can all proceed against a local or placeholder MySQL
instance and be pointed at the real one later.
