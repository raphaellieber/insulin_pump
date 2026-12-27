# בוחרים משאבת אינסולין

A Hebrew website that helps people with diabetes learn about insulin pumps and choose one together with their clinic. **This is a prototype: every patient in it is invented, and the medical content and rules have not been clinically approved.**

See the [pilot release notes](docs/pilot-release.md) for sign-in, rollout controls and clinical review holds. The [implementation plan](docs/implementation-plan.md) describes the proposed public, patient and staff experiences. The [feedback register](docs/feedback-register.md) tracks the detailed requests and questions for clinical review.

## Run it

```
npm install
npm run dev
```

The first start creates a local database in `.data/` with invented patients. Staff usernames and the demo password are in `src/lib/db/seed.ts`. `npm run db:reset` starts over (stop the site first).

Start at `/pumps` without signing in. From a fictional patient record under `/staff`, issue an activation link or QR code. Provide the separate username too. Set a password and sign in at `/patient/login`. The technical reference is under `/staff/knowledge`.

## Check it

- `npm run check`: types, rule tests and a production build
- `npm run db:rehearse` tests the account upgrade in a disposable schema and rolls back
- `npm run feedback`: prints the comments pilot users left on the site
- `npm run e2e`: walks through the whole process in Microsoft Edge (set `BROWSER=chrome` for Chrome), after a build

## Where things are

| What | Where |
|---|---|
| Pump facts, with a source for each | `src/lib/pumps.ts`, full notes in `research/pump-facts.json` |
| Automation, modes and source editions | `src/lib/systems.ts`, clinical detail in `src/lib/staff-knowledge.ts` |
| Daily life with each pump | `src/lib/guides/`, full notes in `research/guide-*.json`; drawings in `src/components/pump-scene.tsx` |
| Matching rules | `src/lib/matching.ts`, readable by staff at `/staff/rules` |
| Questionnaire | `src/lib/questions.ts` |
| Lesson text and everyday topics | `src/lib/lesson.ts` |
| Hebrew narration | Noam (Easygoing & Conversational), ElevenLabs v3, one file per scene in `public/audio/<scene>.mp3` |

The pump pages work the same way: scene texts are `scenes` in `src/lib/guides/<pump>.ts`, recordings go in `public/audio/<pump>/<scene>.mp3` (`omnipod-5`, `tandem-tslim`, `tandem-mobi`, `minimed-780g`; scenes `wear`, `meal`, `auto`, `water`, `sleep`, `change`, `power`). A pump gets narration when all seven scripts and files match `src/lib/recordings.json` at build time. A mismatch keeps the animation silent.

When a scene's text changes, replace its matching MP3 and check it against the on-screen text. After checking all changed files, run `npm run audio:index` to lock the new pairs. Keep the elevenlabs.io credit in the lesson title and audio metadata.

On Windows, `npm run narration` creates local speech previews in `test-results/windows-narration/` and leaves the published recordings untouched.

## Online

Set these on the host:

- `DATABASE_URL`: a PostgreSQL database (`POSTGRES_URL` also works). The demo uses Neon, with its **pooled** address; on Supabase use the **Transaction pooler** address. Without it only the public pages work. The build applies migrations and adds the demo data to an empty database.
- `DEMO_PASSWORD`: replaces the demo password. Read only when the demo data is first added.
- `DEMO_DATA=off`: never adds demo data. Use this for any real database.
- `APP_URL`: the public address used in links and QR codes, if it differs from the Vercel address.

SMS and email are previews only; nothing is sent.
