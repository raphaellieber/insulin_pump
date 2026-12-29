# בוחרים משאבת אינסולין

A Hebrew website that helps people with diabetes learn about insulin pumps and choose one together with their clinic. **This is a prototype: every patient in it is invented, and the medical content and rules have not been clinically approved.**

Start with the [decision and practice guide](docs/decision-journey.md) for the current release, including the four-device lab, unranked questionnaire, clinic workflows and clinical review holds.

Read the [patient education and usability review](docs/patient-review/README.md) for the original findings, mobile screenshots and tasks to test with patients. The [release notes](docs/pilot-release.md) describe the fixes.

See the [pilot release notes](docs/pilot-release.md) for sign-in, rollout controls and clinical review holds. The [implementation plan](docs/implementation-plan.md) describes the proposed public, patient and staff experiences. The [feedback register](docs/feedback-register.md) tracks the detailed requests and questions for clinical review.

## Run it

```
npm install
npm run dev
```

The first start creates a local database in `.data/` with invented patients. Staff usernames and the demo password are in `src/lib/db/seed.ts`. `npm run db:reset` starts over (stop the site first).

Start at `/start` or `/lab` without signing in. The default pilot uses examples in the browser. Set `PILOT_LOGIN=required` to exercise the account workflow with fictional records. From a fictional patient record under `/staff`, issue an activation link or QR code. Provide the separate username too. Set a password and sign in at `/patient/login`. The technical reference is under `/staff/knowledge`.

## Carbohydrate calculator

Open the [calculator](https://insulinpump.vercel.app/carbs) or [photo exercises](https://insulinpump.vercel.app/carbs/practice) without signing in. The [calculator notes](docs/carbs.md) cover Ministry of Health data, recipes, assisted input, local storage and clinical review. To exercise the actual OCR and photo models, run `node scripts/check-food-photos.mjs http://localhost:3000` against a running site with network access.

## Check it

- `npm run release:check` runs the build, unit tests, migration rehearsal and Edge tests, including staff exercises and the new journeys
- `npm run clinical:review` lists unresolved reviews. Add `-- --require` to fail if any are pending
- `npm run check`: types, rule tests and a production build
- `npm run db:rehearse` replays the migration journal in a disposable schema and rolls back. Set `REHEARSAL_DATABASE_URL` to a disposable PostgreSQL instance to include the registry load check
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

## Device practice and animated chapters

The public practice routes use only fictional examples. They never pair with a device, read real glucose, calculate a dose or transmit a command. Guided meals use a preset value. The MiniMed exercise starts close to that value to keep the number of presses manageable. An optional experiment after the meal lesson compares two fictional sensor histories as time and insulin sensitivity change.

Freestyle starts with a [virtual patient](docs/virtual-patients.md). The amount of fictional carbohydrate affects the glucose curve. At meal review, food alone is the default. A virtual bolus is a separate choice, also available independently in the patient panel. The paired comparison repeats the same background delivery, food and activity without boluses. Mass, sensitivity and digestion presets are teaching examples. Never use the model to choose a dose or predict an individual's response.

The [manufacturer simulator review](docs/manufacturer-simulators.md) records which demos we could test, regional differences to check and the comparisons behind our controls. In free practice, use the Hebrew control guide above the device to highlight home screen features. Each model also links to its manufacturer's simulator page.

**Training** opens by default. Patients can choose any of eight lessons per model, hide hints, step back or retry. Each lesson ends with an optional review and a link to the next unfinished lesson. Staff can demonstrate one step at a time in each chapter. Demonstrated paths are kept separate from independent completion.

**Freestyle** opens directly at `/pumps/minimed-780g/practice#free` or from either mode switch. A staff chapter starts with its example already loaded. Users can explore other controls without following that chapter's sequence. Switching modes pauses the inactive exercise and preserves each model's place while the page is mounted. A checkpoint lasts until leaving that Freestyle view. Reloading clears practice progress.

The shared clock adds a fictional sample every five simulated minutes. Choose 1×, 50× or 200×, pause or advance by hand. Automatic events repeat daily. Starting a scripted rise, fall or custom trace ends the physiology run. Save a checkpoint first to return to the same virtual patient. The monitor can inspect up to 24 hours, with missing readings excluded from percentages. The model omits manufacturer dosing algorithms and clinical alarm timing. The simulator pauses playback in a hidden tab.

- The screen state and guidance are in `src/lib/instrument.ts`. The instrument controls are in `src/components/instrument.tsx` and `src/app/instrument.css`. The physical profiles are drawn in `pump-shape.tsx`.
- The meal and automation scenes in `screen-story.tsx` reuse the instrument view and advance with the narration. The remaining daily-life scenes use `pump-scene.tsx`. Direct links support a chapter fragment, for example `/pumps/tandem-mobi/practice#sleep`.
- Compare behavior with the exact version available locally before clinical review. The mockups use selected screens from the following references. They are original illustrations and omit some menu items. Time, battery, readings and graphs are illustrative. The example for signal loss jumps ahead in time.

| Model | Interface reference |
|---|---|
| Omnipod 5 | [Israeli technical guide](https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf), chapters 3 and 17 |
| MiniMed 780G | [Guardian 4 US guide](https://www.minimed.com/content/dam/documents/en-us/MiniMed-780G-system-user-guide-with-Guardian-4-sensor.pdf.coredownload.inline.pdf), pump basics and SmartGuard |
| t:slim X2 | [7.10.4](https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf), chapters 3, 8 and 31 |
| Tandem Mobi | [7.9 Israel](https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf), chapters 3, 4 and 8 |

## Online

Use the [deployment and regression guide](docs/engineering-remediation.md) before upgrading any hosted installation. On Vercel, leaving `APP_MODE` unset serves public examples only. This ignores inherited database URLs and hides the feedback form. To collect feedback or enable fictional accounts, configure `APP_MODE=demo`, a separate migration identity and a restricted server login. The open demo can use Neon's Vercel integration in place of the two logins. Use a dedicated preview database for previews.

Clinical builds require `APP_MODE=clinical`, `DEMO_DATA=off`, a separate database and current approvals. **Clinical use remains on hold.** Switching flags cannot convert a demo database into a clinical one.

Set `APP_URL` to the public address for links and QR codes if it differs from the Vercel address. SMS and email are previews only.
