# Insulin pump site

- The site is in Hebrew. Any new or changed Hebrew text goes through the `hebrew-editor` agent (`.claude/agents/hebrew-editor.md`) before it is pushed.
- Work is split: Codex does the design, graphics and narrator's voice; Claude does the content. Both push to `main`, so fetch and merge before pushing, and keep the other's work.
- After changing `src/lib/lesson.ts`, tell Raphael that the narration needs recording again. Do not record it: the voice is Codex's.
- Medical facts need a source in `src/lib/pumps.ts`. The matching rules and medical content are drafts until the clinical team approves them.
- No real patients on the Vercel demo.
- Checks: `npm run check`, then `npm run e2e`.
