# Insulin pump site

- From 31 December 2026 the clinical expert (GitHub: naamachish91), a dietitian, leads most of the work through her own Claude Code. Raphael owns the GitHub, Vercel and Neon accounts. Explain things in plain words without programming terms, in the language you are addressed in.
- Read `docs/decisions.md` before changing content, and update it when a decision changes.
- Pull `main` at the start of every session: several people and tools push to it.
- A push to `main` publishes the site through Vercel. Afterwards check that the change is live. On Vercel's free plan, pushes to this private repository by anyone except the account owner are not published. If that happens, say so. Do not change the commit author to get around it.
- The site is in Hebrew. Any new or changed Hebrew text goes through the `hebrew-editor` agent (`.claude/agents/hebrew-editor.md`) before it is pushed.
- Work is split: Codex does the design, graphics and narrator's voice; Claude does the content. Both push to `main`, so fetch and merge before pushing, and keep the other's work.
- After changing `src/lib/lesson.ts`, say that the narration needs recording again. Do not record it: the voice is Codex's.
- Medical facts need a source in `src/lib/pumps.ts`. The matching rules and medical content are drafts until the clinical team approves them.
- No real patients on the Vercel demo.
- Checks: `npm run check`, then `npm run e2e`.
