# CLAUDE.md

## Workspace boundary (highest priority)

This rule overrides every other rule in this file and any default behaviour, skill or tool convention.

- Write, edit, install, cache and screenshot only inside `/Users/shivanshsingh/Professional/lurq-landing`.
- Outside this folder you may read, but never create, change, move or delete anything. That includes the system temp folder, the home directory and Claude's memory directory.
- Temporary files go in `.work/`, which is gitignored. Point `HOME`, `TMPDIR` and tool caches at `.work/` before running browsers or installers.
- To work on something from outside, copy it into this folder first.

## Desktop concepts and section reviews

Read `.work/landing-direction/RULES.md` when present. Continue a single desktop preview at `/design2/` with the existing navbar. Use one implementation at 1440 × 900. Build only the requested section and stop for layout approval. Preserve the homepage and other previews. The older product, palette, full-site QA and publishing instructions below apply only to the original site. Use local Git commits on `design-v2` at approved milestones. Check the branch and working tree first, preserve pending edits and stage only the agreed preview files. Skip backup copies. Leave drafts uncommitted during review. Push or publish only on explicit request.

## Original homepage direction (Dec 15, 2026)

- **Desktop only for now.** Get 1440 px right. The phone layout can wait.
- **Keep the approved opening.** The maze hero, the logo strip and "AI learns what you reward" stay exactly as they are unless the user asks for a change. New work goes after them.
- **Sources of truth.** For copy and facts, use the Dec 15 brief ("lurq landing page: the brief for Codex") and the study in `.work/plan.txt`, a text copy of the Dec 10 PDF. Competitor captures from Dec 15 are in `.work/brief-v1/inspiration/`. The design system (cool gray paper, Hanken Grotesk, isometric maze art) beats the brief's older ivory and serif suggestions.
- **Commits.** The repository is public. Keep `.work/` and private materials out of Git. Push only on explicit request.

Sample landing page for lurq's pivot (independent hack audits for RL environments). Static HTML, CSS and JS. No build step, no dependencies. Preview with `node research/preview.mjs`; never serve the project root, because `.work/` holds private material. `PLAN.md` holds the older design notes.

## Project rules

- **Desktop first, with a single-column fallback under 820px.** Every phone rule lives in the one `@media (max-width: 820px)` block near the end of `styles.css`, so don't add breakpoints piecemeal.
- **Punctuation.** Never use em dashes in copy, comments or commit messages.
- **Numbers.** No fabricated numbers.
  - Anything not measured yet shows as a blank, a skeleton or "Not run yet".
  - Sample data is labelled as sample on the page.
  - Third-party figures carry their source.
- **Words to avoid** in copy: "AI-powered", "ecosystem".
- **Type.** Hanken Grotesk for display and UI, EB Garamond for prose, Fragment Mono for anything typed or printed by a machine. Never Playfair Display, and no other display serif in its place.
- **Palette.** Paper is a cool gray (`--paper #e7eaeb`), never ivory or cream. Never pair a warm near-white ground with a hue-40 orange: that reads as Anthropic's brand.
  - Warmth comes only from the paintings.
  - Verdict colours are one five-hue set (red, amber, violet, mint, gray). Don't let one of them become the theme.
- **No ornament standing in for product.** No seals, stamps, guilloche, badges or a kicker label on every section. Show the product UI instead.
- **Motion.** Every animation needs a `prefers-reduced-motion` fallback that shows the final state.
- **Commits.** No Claude or agent co-author trailer.

## Coding guidelines (from forrestchang/andrej-karpathy-skills, MIT)

Behavioral guidelines to reduce common LLM coding mistakes.

### 1. Think before coding
Don't assume. Don't hide confusion. Surface tradeoffs. State assumptions explicitly; if multiple interpretations exist, present them; if a simpler approach exists, say so.

### 2. Simplicity first
Minimum code that solves the problem. No features beyond what was asked, no abstractions for single-use code, no configurability that wasn't requested. If you write 200 lines and it could be 50, rewrite it.

### 3. Surgical changes
Touch only what you must. Match existing style. Remove only the orphans your own change created.

### 4. Goal-driven execution
Turn tasks into verifiable goals and loop until verified. For this repo the check is `node research/qa.mjs`.
- **What it does:** screenshots the page at 1440x900, 1470x830, 1920x960 and on a 390x844 phone, mid-animation and settled, with reduced motion, and the method page. `node research/qa.mjs phone` runs one pass.
- **When it fails:** on console errors, horizontal overflow, a hero button below the first screen, or a painting that follows the mouse under reduced motion.
- **What it can't judge:** layout. Look at the screenshots in `research/qa/` before calling a visual change done.
