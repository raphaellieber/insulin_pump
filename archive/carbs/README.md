# Archived: carbohydrate calculator

Raphael asked on 30 December 2026 to take the calculator off the website and keep it. Nothing here is built, tested or served. Commit `ddc59ab` is the last version of the site that included it.

## What is here

Every file sits under its original path, so `archive/carbs/src/app/carbs/page.tsx` was `src/app/carbs/page.tsx`.

| What | Where |
|---|---|
| Calculator, recipes, dictation, label and plate scanning | `src/app/carbs` |
| Six photo exercises | `src/app/carbs/practice`, `src/lib/carb-examples.ts` |
| 125 foods from the Ministry of Health, calculation and text parser, with tests | `src/lib` |
| Food pictures, plate model features and worker | `public/carbs`, `src/app/carbs/images` |
| Data import, model preparation and browser tests | `scripts` |
| Notes on sources, calculation, privacy and artwork | `docs/carbs.md` |
| Hebrew source handout and the message that went with it | `output/pdf` |

## Bringing it back

The simplest way is to revert the commit that created this folder (`git log --diff-filter=A -- archive/carbs/README.md` finds it). That restores the files, the home page card, the links to the simulators, the packages and the tests together.

If the site has changed too much for that:

1. Move the files back to their original paths.
2. `npm install tesseract.js@^7.0.0 onnxruntime-web@^1.24.3 @tesseract.js-data/heb@^1.0.0 @tesseract.js-data/eng@^1.0.0`
3. Run `node scripts/prepare-carbs.mjs` before `dev` and `build`, as `package.json` did, and ignore `public/carbs/runtime/` in git.
4. Take the site links from `git show ddc59ab:<path>`: the card in `src/app/page.tsx` and `home.module.css`, `#meal-<id>` in the simulator, the microphone header in `next.config.ts`, and the entries in `src/lib/feedback.ts` and `src/lib/review-*`.

A dietitian has not yet checked the foods, portions and examples. That is still needed before patients use it.
