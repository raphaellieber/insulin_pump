# Insulin pump site

- The site is in Hebrew. Any new or changed Hebrew text goes through the `hebrew-editor` agent (`.claude/agents/hebrew-editor.md`) before it is pushed.
- After changing `src/lib/lesson.ts`, run `npm run narration` so the recordings match the text on screen.
- Medical facts need a source in `src/lib/pumps.ts`. The matching rules and medical content are drafts until the clinical team approves them.
- No real patients on the Vercel demo.
- Checks: `npm run check`, then `npm run e2e`.
