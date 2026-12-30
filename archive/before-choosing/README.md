# Archived: "Is a pump right for me now?" and "Family and companions"

The clinical expert asked on 30 December 2026 to remove both from the home page, and Raphael agreed to take the pages off the site and keep them. Nothing here is built, tested or served. Each file sits under its original path. Commit `23186d0` is the last version of the site that included them.

| What | Where |
|---|---|
| `/start`: whether a pump suits me now, daily life questions, what matters to me | `src/app/start`, `src/components/priorities.tsx` |
| `/family`: comparing the answers of the wearer and a companion | `src/app/family` |

To bring them back, move the files to their original paths and take the links from `git show 23186d0:src/app/page.tsx` and `git show 23186d0:src/app/layout.tsx`, the page names from `src/lib/feedback.ts` and `src/lib/review-register.ts`, and the browser checks from `scripts/e2e-journey.ts`.
