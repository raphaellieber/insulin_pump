# Engineering fixes and release procedure

These changes address the [13 findings from 29 December](engineering-review-2026-12-29.md). **Use fictional data only. Clinical use remains on hold.** This guide supersedes the environment and database instructions in the historical pilot notes.

## What changed and how to verify it

Numbers match the review. Database tests below live in `src/lib/db/records.test.ts`. Release tests live in `src/lib/release.test.ts`.

| Finding | Enforced behavior | Regression coverage |
|---|---|---|
| 1 | Clinical writes compare the submitted revision under lock. A conflict displays the saved facts and keeps the attempted edit. A no-op leaves the report current. | Database tests and `scripts/e2e.ts` with two staff tabs and an intervening questionnaire save |
| 2 | A confirmed model switch opens a new episode. Orders, connections, visits, plans and trial dates stay in the old history. Editing the reason for the same model keeps that episode. | Database and Edge tests, including delayed writes for the old episode |
| 3 | Hebrew dictation distinguishes a half portion from a mixed quantity. Preparation constrains the match. Ambiguity requires selection. OCR excludes percentages. Confirmation remains mandatory. | `meal-input.test.ts` and visible quantities and totals in `scripts/carbs-browser.ts` |
| 4 | New records require an explicit pregnancy response. Conflicting legacy fields prompt reconciliation and block reassessment and choice. Rule draft 6 retires older reports. | `matching.test.ts` covers validation and all four models |
| 5 | Clinical promotion checks the complete register. The application checks the built target and first expiry on new requests. | Release tests change the worker, vectors, preparation script and lockfile independently and advance the request clock across midnight |
| 6 | Demo databases stay marked after revocation. Seeding and fresh staff provisioning are separate operations. | Release and database tests, plus the legacy fixture in the migration rehearsal |
| 7 | The staff login transaction rechecks the account and serializes failures. Reissue and revocation include audit writes in the same transaction. | Concurrent failures, stale credentials and an injected audit constraint failure |
| 8 | Failed feedback and record writes log a fixed operation and random reference. The driver error stays out of these logs. | A synthetic marker in rejected inserts must be absent from every logged argument |
| 9 | One SQL task list feeds badges, counts and filters. Multiple tasks can coexist. The trial reminder begins on clinic day 25. | Database tests for deferral, ongoing care, unresolved support, stale results, visits and Jerusalem midnight |
| 10 | Submission and discussion precede choice. A stale decision form cannot silently attach a new assessment. Progress displays recorded steps only. | Database tests for draft, missed discussion, manual exception and superseded report, plus the standard Edge journey |
| 11 | Build precedes migration. The serving login has restricted grants. Preview credentials are separate. | Release and role tests, migration rollback and retry, retained legacy data and inserts using old columns |
| 12 | The server computes clinic-scoped counts and returns at most 25 summaries per page. | Database pagination and scope tests, plus the PostgreSQL load rehearsal |
| 13 | In MiniMed free practice, keyboard users can tab to sleep, wake and home controls. Shift+G and Shift+Escape also work within the pump. Calculator dialogs restore focus. | Edge tests for keyboard sleep, retained wake focus and Escape from dictation |

The manual exception in finding 10 applies only to a submitted version 1 questionnaire that has no report. A staff member with access to the record must document discussion, confirm manual review and provide a reason. The audit identifies the manual path. Clinic leadership should confirm this exception, the treatment of historical or unknown pregnancy status, and which open tasks should carry across a switch before adoption.

## Hosted environments

- **Public examples on Vercel** run when `APP_MODE` is unset. The build skips migrations, the server refuses database access and the feedback form stays hidden even if an integration injects a database URL. Remove unused credentials from the deployment environment. The local development default still uses PGlite.
- **Persistent feedback for public examples** requires `APP_MODE=demo` and the restricted database setup below. Leave `PILOT_LOGIN` and `DEMO_DATA` unset. This keeps clinic sign-in closed and avoids seeding accounts. In this mode only, production can use the `DATABASE_URL_UNPOOLED` supplied by Neon's Vercel integration instead of a separate login. Each site connection then starts in the `pump_runtime` role, and the owner needs `GRANT pump_runtime TO <owner> WITH SET TRUE, INHERIT FALSE` once. The owner address is present in the server environment, so this is for fictional data only. Setting `MIGRATION_DATABASE_URL` switches back to separate logins.
- **Hosted fictional accounts** require `APP_MODE=demo` and `PILOT_LOGIN=required`. To seed an empty demo database, explicitly set `DEMO_DATA=on` and supply a private `DEMO_PASSWORD` of at least 16 characters distinct from the local fixture password. Changing this secret does not rotate existing accounts. Withhold seeding variables after initialization.
- **Preview** uses a dedicated database and identities or no database. Exclude `DATABASE_URL`, `POSTGRES_URL` and `MIGRATION_DATABASE_URL` from preview settings. If using a database, set `PREVIEW_DATABASE_URL`, `PREVIEW_MIGRATION_DATABASE_URL` and `ISOLATED_PREVIEW=1` only after verifying the destination. Never copy production credentials to these variables.
- **Clinical** requires `APP_MODE=clinical`, `DEMO_DATA=off`, a dedicated PostgreSQL database outside preview and current approvals. `CLINICAL_RELEASE=1` alone is rejected. Direct builds enforce the gate too. The first expiry in Jerusalem withdraws new requests with HTTP 503. Previously loaded content may remain visible in an open tab. Rebuild after renewed approval.

## Database upgrade

1. Verify the target, recovery copy and restore procedure. For PostgreSQL supply the restricted server login as `DATABASE_URL` or `POSTGRES_URL`. Supply the schema owner's direct connection as `MIGRATION_DATABASE_URL` only to the deployment job. Both addresses must identify the same database with different usernames. Keep credentials out of source control.
2. Have the database administrator create the dedicated `pump_runtime` NOLOGIN group and grant membership only to the application's restricted, inheriting server login. Use separate clusters or projects for different environments. The server login must have no ownership, administrative rights or RLS bypass. Do not grant this group to browser roles. The server accesses rows across clinics. Application queries enforce each staff member's clinic boundary.
3. Run `npm run build` before touching the database. On first installation or when grants change, run `npx tsx scripts/setup-db.ts --grant-runtime` after that successful build. It migrates, installs the group policies and grants in `src/lib/db/runtime-role.ts`, then verifies the runtime connection. Normal `npm run vercel-build` runs preparation and verification only after the build succeeds.
4. Migration `0005` puts existing device history in episode zero. It marks known legacy demo regions by their seeded name or staff emails. Inspect any renamed fixtures separately. Earlier ambiguous device changes cannot be reconstructed automatically. Review them before relying on that history. Drain older writers before allowing switches. An old application cannot interpret multiple episodes.
5. To retire a confirmed demo database, stop access first. With the demo configuration run `npx tsx scripts/setup-db.ts --retire-demo`. This disables staff and patient accounts and removes sessions and invitations. It preserves the demo designation and record history. Never promote the database in place.
6. For an authorized fresh clinical installation only, `npx tsx scripts/setup-db.ts --provision` accepts a one-time secret `INITIAL_STAFF_JSON` containing region, clinic, phone, name, username, email and password. Use a unique password of at least 16 characters. Remove the secret immediately. This creates one clinic staff account and confers no clinical approval.

If a deployment fails after migration, keep traffic off the new version and inspect the migration journal before retrying. Before any episode switches, the earlier writer can still insert rows using the defaults. After a switch, recover with an episode-aware build or restore a verified backup and reconcile subsequent writes.

## Repeatable checks

Use Node 24 and Edge. Run `npm run release:check` on fictional data. With no rehearsal URL, migrations run on PGlite. Set `REHEARSAL_DATABASE_URL` to a disposable PostgreSQL database for the load check. The rehearsal creates a temporary schema inside a rolled-back transaction. It measures a registry query and serialization on 1,503 patients and 60,001 events over 20 pages. Heap delta includes garbage collection effects. Neither query timing nor page JSON size represents end-to-end browser performance.

After a public examples rollout, run `node scripts/check-public-deployment.mjs` from the deployed revision. This opens the public pilot in a fresh Edge profile, permits only same-origin GET requests, compares the live review digest with this checkout, and checks account isolation, the two Hebrew meal examples and keyboard focus. An optional URL argument targets an equivalent staging build. Verify the commit status separately, since the review digest excludes deployment scripts and configuration.

Run `npm run clinical:review -- --require` separately. It must fail while any claim remains unresolved. Review the [decision guide](decision-journey.md) before recording an approval. The local tests do not verify hosted settings, backup recovery, clinical validation or Hebrew screen-reader output.

## Local results on 29 December 2026

- Node 24.18.0 on Windows passed `npm run release:check` with 186 tests in 21 files, production build, PostgreSQL migration rehearsal and all Edge journeys. The staff run completed 62 exercises on each of four devices. The PGlite rehearsal passed separately.
- PostgreSQL 17.12 reported an aggregate plan and 113.9 ms execution time under EXPLAIN ANALYZE. The 20 subsequent registry calls measured 110 ms at the 95th percentile. The largest serialized page was 4,851 bytes and the Node heap grew by 5,502,864 bytes during that run.
- Separate disposable PostgreSQL checks covered five simultaneous failed staff logins, role restrictions, refusal of demo promotion, account retirement and one-time provisioning. The OCR and two photo fixtures passed against the local build.
- The strict review command and direct clinical Next.js configuration both refused release with 183 items outstanding. Ten rule source checks reopened. No reviewer decisions were changed.
