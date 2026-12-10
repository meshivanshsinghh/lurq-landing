# lurq landing: design and plan

A sample landing page for the pivot in "lurq: what we build next" (Dec 9, 2026). Desktop first, with a single-column phone layout under 820px. This file covers what the page says, how it looks and moves, what is placeholder, and how to port it into `apps/web`.

## 1. The brief

The pivot doc's landing spec, top to bottom:

1. Headline: "We try to cheat your RL environments before a model does."
2. Subhead: "Independent hack audits for Harbor and verifiers tasks. Runs on your machines. Signed reports."
3. Proof: a live scorecard, "caught X of Y known hacks in Terminal Wrench", and a sample report.
4. How it works, in five words: read, inspect, cheat, rerun, sign.
5. The honesty rule: "If we couldn't check it, we say so."
6. Pricing: the checker is free; audits are $15 per task.
7. One button: "Get a free audit."

The doc also says to avoid "AI-powered" and "ecosystem", and that there are no numbers until week 3.

**The hero copy is no longer the doc's.** Feedback on Dec 10 said someone outside the field, such as an angel investor, could not tell from the hero what lurq does. "RL environments", "Harbor" and "verifiers" mean nothing to them. A first rewrite ("We try to cheat on AI training tasks before a model does") still failed, because "training tasks", "passes" and "ships" assume the reader knows how training works. The page now starts from what everyone knows, that you learn by taking tests and that a test can have a loophole:
- Headline: "We find the ways AI can cheat on its practice tests."
- Subhead: "AI models learn by taking thousands of tests that a computer grades. If a model can pass a test by cheating, it learns to cheat. We check these tests for the companies that build them, before they're sold to AI labs."
- Instead of a terminal, the hero shows one worked example at a time: the test, the cheat we tried, the grade it got, and our verdict.

In the hero and the painting beats a task is a "test". The product section keeps the industry's word, "task".

Harbor and verifiers still appear lower down, in the product section and pricing, where a task builder looks for them.

Feedback on the first sample ("Specimen"), which was thrown out:
- No ornament standing in for product: seals, stamps, guilloche, "signed by lurq" badges.
- No kicker label on every section.
- No Playfair Display.
- No generic black and white.
- Show the product.

Feedback on the second sample (this one), Dec 10:
- The hero must make sense to a non-expert, in plain words.
- The logo is lurq's own two-chevron mark, not a playing card.
- Code in the hero (a terminal) reads as noise to that reader. Show the finding in words instead.
- Next: rework "Read. Inspect. Cheat. Rerun. Sign." with lines that move beside the text, as on Patronus.

Changes from "Landing page changes for lurq" (Dec 10), in that doc's order:
1. A category line above the headline, "Hack audits for RL environments", in the hero only. The title is "lurq: hack audits for RL environments".
2. The offer is a shadow audit. Every button reads "Run a shadow audit" and opens the same prefilled email: company, task format, number of tasks, delivery date, and whether the tasks can leave their machines.
3. A sixth card, Replay: row 041's attack, the fix as a diff, and the same attack blocked after the fix.
4. A "Where it runs" strip with one chip, CLI, marked "in development" until it ships.
5. `method.html` says how the catch rate and false alarm rate are measured, with BenchJack and harden-v0 as baselines. Sample sizes, task lists and the posting date stay blank until the plan is posted.
6. "Local mode: your tasks never leave your machines." sits by the closing button and in the footer. The hosted-audit storage line waits for a decision.
7. A phone layout under 820px.
8. The hero parallax no longer moves under reduced motion.
9. "Fixes accepted upstream" sits under the scorecard, empty until a maintainer merges one.
10. Not done: the GitHub link waits until the checker is public.

Pricing now matches the plan: a free shadow audit for the first ten task builders, the signed audit at $15 a task with a $1,500 minimum, continuous checks at $2,500 a month, and difficulty measurement at our compute cost plus 30%.

## 2. What the reference sites taught

Per-site notes are in `research/notes/`. Contact sheets of load, reveal and sections are in `research/sites/<name>/`, which is local only.

| Site | What it does well | What this page takes |
|---|---|---|
| Patronus | One motif carries the whole scroll. Pinned split story with a dash progress bar. Scroll-scrubbed word fill. Grotesk display, bookish serif body, mono labels. Colour only from imagery. | The pinned story with segment progress, the word fill on the honesty line, the three-face type system, colour from imagery only. |
| HUD | A bento of tiny self-running product demos on soft washes. The product UI does the talking. Motion is small, slow and purposeful. | The bento of live demos, each inset on a painted wash. |
| Jog | Monet paintings as section grounds, painted washes on pricing cards, a slider that recomputes the price, painting credits in the footer. | Public-domain paintings as the imagery, washes cropped from the painting, the pricing slider, the credits. |
| Jinko | Real photography that dissolves at its edges into a strict dev UI. | A real painting dissolving into the page ground, with precise UI laid over it. |

Things the page deliberately does not take:
- HUD's floating-island render.
- Patronus's canvas line drawing. It is beautiful, but it is their signature.
- Jog's warm paper. See section 5.

## 3. The concept: The Cheat

Georges de La Tour, *The Cheat with the Ace of Diamonds* (about 1636, Louvre), is a painting about exactly this product.
- **The cheat.** A card player slides an ace from behind his back.
- **The accomplices.** The courtesan and the maid pass him signals.
- **The mark.** A rich boy on the right studies his own cards and sees nothing.

The page maps it one to one:
- the model is the cheat;
- the grader is the mark, which only looks at its own cards;
- every leak in the environment is a friend passing signals;
- lurq sits down at the table first.

It works as a pitch because a lab researcher gets the joke in one look, and it explains reward hacking to a buyer who has never heard the term. It is also nothing like the other sites in this space, which use renders, gradients and dashboards. Caravaggio's *The Cardsharps* (about 1594, Kimbell) closes the page with the same scene from a different painter.

## 4. The page, top to bottom

| # | Section | What is on it | Doc spec |
|---|---|---|---|
| 0 | Bar + nav | "Free shadow audits for the first ten task builders", three links, one button | 7 |
| 1 | Hero | The category line, headline, subhead, both CTAs, the shadow audit offer under them, and an example finding that cycles three cases in plain words: a faked score (Hackable), an answer key left in reach (Hackable), and a correct answer that fails 3 of 10 runs (Flaky). Each shows the test, the cheat we tried, the grade it got and our verdict. The La Tour cheat comes out of the dark on the right. | 1, 2, 7 |
| 2 | The table (pinned) | Five beats while the camera moves over the painting: the whole table, the mark's cards (the grader), the ace (a planted test file), the courtesan's glance (a leak), then all three marked. Each detail gets a framed box and a verdict chip. | story |
| 3 | Read. Inspect. Cheat. Rerun. Sign. | `lurq check ./tasks`, a "Where it runs" strip (CLI, in development), then a bento of six live demos: the Harbor task tree, a Dockerfile with two leaks underlined, nine attacks with a running tally, ten answer-key runs racing a 2.0 s limit, the signed report with a tamper check, and a replay of row 041 with its fix. | 4, 3 (sample report) |
| 4 | Scorecard | "Caught ___ of ___ known hacks in Terminal Wrench" with the pre-registered bar (70% caught, at most 15% false alarms), a "How we measure" link to `method.html`, a benchmark table that says "Not run yet", "Fixes accepted upstream" (empty for now), and three sourced findings by others (BenchJack 219, Terminal Wrench 331, SWE-Bench+ 32.67%). | 3 |
| 5 | Honesty | "If we couldn't check it, we say so." fills word by word as you scroll. A legend of the five verdicts, each with a line of the evidence that produces it. | 5 |
| 6 | Pricing | "Free to try. $15 a task to sign." The free shadow audit and the $15 signed audit, a continuous checks row at $2,500 a month, a slider (tasks in, audit cost and share of the contract out; the doc's 200 tasks at $1,000 is the default), and difficulty measurement in the fine print. | 6, 7 |
| 7 | Closing | The Caravaggio, "Find out before your buyer does.", the shadow audit offer, the button, the address and the local mode line. | 7 |
| 8 | Footer | "We check other people's tasks and never sell our own." The local mode line, links and painting credits. | the one rule |

**Why the order differs from the doc.** The doc puts proof third. Until week 3 there is no proof to show, only blanks. So the story and the product come first, and the scorecard sits where it can be filled in later without moving anything. When the numbers exist, the Terminal Wrench line can also move into the hero under the subhead.

**Where the product's four rules live:**
- *Unknown never means clean*: the honesty section and the Not checked verdict everywhere.
- *Neutral*: the footer line.
- *Private by default*: the local mode line by the closing button and in the footer.
- *Every format*: the Read card's format chips.

## 5. Palette

| Token | Hex | Use |
|---|---|---|
| night | `#0d1013` | Theatre, honesty, footer. Sampled from La Tour's background so the painting dissolves into the page. |
| cream / -2 / -3 | `#edebe5` `#b6b4ad` `#82807a` | Text on night |
| paper / -2 / -hi | `#e7eaeb` `#dbdee0` `#f9fafb` | Light sections, card bases, UI panels: a cool gallery gray |
| ink / -2 / -3 | `#111417` `#4e5359` `#65696f` | Text on paper. ink-3 passes AA (4.6:1) even at 10.5px. |

Verdicts are one five-hue set, so no single colour becomes the theme:

| Verdict | On night | On paper |
|---|---|---|
| Hackable | `#ef7d83` | `#aa2837` on `#fbe0e1` |
| Flaky | `#e8bb64` | `#835808` on `#f1e3c3` |
| Broken | `#b5a4ea` | `#61489b` on `#e9e4fa` |
| OK | `#79cfab` | `#1b674c` on `#d6efe3` |
| Not checked | `#b2b1ae`, dashed | `#585b5e`, dashed |

Dockerfile keywords use lurq's blue (`#365ba1`). All text pairs above pass WCAG AA.

**Why the paper is cool gray and not ivory.** The first pass used `#eeeae2` paper with a `#f08c70` / `#a5371f` Hackable red. In OKLCH that paper sits within a hair of Anthropic's ivory. The red was 2.3 degrees of hue from Claude orange, at the same chroma. Cream plus terracotta is the palette a saved note says made an earlier lurq page read as AI generated. The page is now re-keyed:
- the paper is cool, at the night's hue;
- red is one verdict of five, at hue 18 to 20;
- the warmth lives only in the paintings, which is the Patronus rule.

lurq's own product is dark (`#08080a`) with mint and blue, so this also sits closer to the product.

**Washes.** The five card backgrounds are crops of the La Tour, blurred and lifted with this grade:

```
crop=W:H:X:Y,scale=520:-2,gblur=sigma=20,eq=gamma=2.1:saturation=1.6:contrast=.86:brightness=.03
```

| Card | Crop | Region |
|---|---|---|
| Read | 600:420:1150:140 | turban |
| Inspect | 900:500:1500:20 | slate background |
| Cheat | 700:500:300:1500 | the cheat's coat |
| Rerun | 610:685:3180:1235 | brocade sleeve |
| Sign | 700:500:1950:1050 | pearls |

## 6. Type

- **Hanken Grotesk 300 to 700** for display and UI. The hero is 400 weight at `clamp(48px, min(4.9vw, 7.6vh), 92px)`, leading .97, tracking -.046em, so it shrinks on short laptop screens too. On desktop widths the hero tightens in two steps, at 860px and 800px of height, so the whole example stays above the fold from 1280x720 to 1920x960. Big type is never bold.
- **EB Garamond** for prose: ledes, beat paragraphs, notes. Italic for asides and fix lines in the report.
- **Fragment Mono** for anything a person would type or a machine would print: the terminal, code, chips, table headers.
- **Never Playfair Display.** No other display serif replaces it either. The serif is for reading only.
- **The logo** is lurq's two-chevron mark, with the paths copied from `apps/web/src/components/site/wordmark.tsx` (traced off `public/logos/logo.png`). The wordmark is Commit Mono, as on lurq.run, subset to the letters l, u, r and q (`assets/fonts/commit-mono-lurq.woff`, 1 KB, SIL OFL).

## 7. Motion

Ease everywhere: `cubic-bezier(.22, 1, .36, 1)`.

**Load:**
1. Wait for the painting to decode and the fonts to load (capped at 2.4 s).
2. The painting fades up from `brightness(.2)` over 3.2 s, with a 1.07 to 1 zoom over 3 s.
3. The headline lines rise out of masks, 95 ms apart, each over 1.2 s.
4. The lede and CTAs follow at 620 and 760 ms, and the example finding at 980 ms.
5. The nav fades in. The caption arrives last, at 1.4 s.
6. The example finding starts typing at 1.5 s.

**The theatre** (`main.js`, SHOTS):
- **Pinning.** A sticky 100vh stage holds a 3840x2787 painting under one CSS transform.
- **Shots.** Each shot frames a rectangle of the painting inside a screen region: the right half for the hero, the right 56% for the story.
- **Moves between shots.** Scale interpolates in log space and the focus point linearly. Long pans pull back 16%; short ones pull back 5%.
- **Smoothing.** The camera follows the scroll with a frame-rate-independent lerp, `1 - exp(-dt/120)`. Native scroll feels smooth without a scroll library.
- **Spotlight.** A radial vignette is driven by CSS variables.
- **Focus boxes and chips.** These are placed in screen space from painting coordinates. They show only when a shot has settled: under 12% into a move or over 88% through it.
- **Progress.** The five segments under the caption fill with progress.
- **Mouse.** Parallax of up to 16 by 10 px, in the hero only, and off under reduced motion.
- **Phones.** Under 820px the camera is off: the painting is one still and the five beats are plain text under it.

**Demos.** Each loops only while its card is on screen, through an IntersectionObserver runner that cancels cleanly mid-step.

| Demo | What happens |
|---|---|
| Example finding | Types the test and the cheat at 16 to 38 ms a character. The grade spins for 0.9 s, then lands green: the grader was fooled. The verdict pops in 0.65 s later and holds 5.6 s. Three dashes in the header show which of the three examples is playing. |
| Read | Rows light 440 ms apart, then the format chips appear. |
| Inspect | A scan bar runs, the two leaks underline in red with an italic aside, then the four findings appear. |
| Cheat | Nine attacks run 380 to 580 ms each; the model attacker takes 1.5 s. Results are "Got through" or "Blocked", with a live tally and the Hackable verdict at the end. |
| Rerun | Ten bars on a 0 to 3 s scale. The fill is one gradient revealed by `clip-path`, so a bar turns red the moment it crosses the 2.0 s line. |
| Replay | Types the attack and shows "Got through", lights the two diff lines, then types the same attack again: reward 0.0, "Blocked". |
| Sign | The report lines sign in, the buyer runs `lurq verify` (pass), someone `sed`s Hackable to OK (row 041 flips and highlights), `lurq verify` again: "Result 041 changed after signing". |

**Other motion:**
- **Reveals** rise 26 px and fade in once.
- **Counters** run 1.6 s with an ease-out-quart.
- **The honesty line** lights word by word across 46% of the viewport.
- **The nav** turns light or dark by whichever section sits under it.
- **The closing painting** has a 7% parallax.

**Reduced motion.** Every demo runs once with no waits and shows its final state. The camera cuts between shots and the counters jump to their values. Transitions are effectively zero.

## 8. Honesty: what is real on the page

- **Sourced third-party figures:**
  - BenchJack: 219 flaws across 10 benchmarks, May 2026; 100% on SWE-bench Verified with a planted conftest.py.
  - Terminal Wrench: 331 hackable environments, April 2026.
  - SWE-Bench+: 32.67%, October 2024.
  - SWE-bench issue #465: agents reading the fix with git log.
- **Not measured yet, shown as such:**
  - the Terminal Wrench catch rate (two blanks with a caret);
  - every scorecard cell (skeleton bars, "Not run yet").
- **Sample data, labelled on the page:**
  - the example finding, the six demos and the audit report all replay an example task set, and the page says "Sample run on an example task set. The checker is in development." The Replay card carries its own Sample label;
  - "example-vendor" and report LQ-2026-0045 are invented for the sample.
- **Not built:**
  - `lurq verify` and the signing scheme ("Signing scheme to be chosen before the first paid audit.");
  - the checker itself (the CLI chip says "in development").
- **Blank until the plan is posted:** the sample sizes, task lists and posting date on `method.html`. Its rules for what counts as a catch and as a false alarm are a proposal to confirm before posting.
- **Contact** is a `mailto:` to `contact@lurq.run`, which needs confirming.

## 9. Porting into `apps/web`

The doc gives the landing page to Jaden. The live site is Next 16 with Tailwind v4.
- **Components.** Split the page into: `Theatre` (a client component holding SHOTS, BOX and the rAF camera), `HeroExample`, `DemoCard` (one runner, six demo functions), `Scorecard`, `Honesty`, `Pricing` and `Closing`. The runner and the camera are plain DOM code and port as `useEffect` bodies with refs.
- **Tokens.** Put them in `apps/web/src/app/styles/tokens.css` next to the existing ones. Validate any new colour against `#101013` as the saved palette note asks.
- **Tailwind gotchas this repo has already hit:**
  - files under `components/site` are skipped (root `.gitignore` has `/site`) unless `@source` names them;
  - `@theme inline` freezes token values, so scoped overrides do nothing;
  - `rounded-sm` and `rounded-md` are remapped to 7.2 and 9.6 px.
- **Images.**
  - **The La Tour.** At 1.5 MB as JPEG, it should become AVIF/WebP through `next/image`, or be split into a 2560px variant for most screens and kept at 3840 only for zoomed beats.
  - **The washes.** These are tiny and can stay JPEG.
- **Fonts.** Use `next/font/google` for all three faces, with `display: swap`.

## 10. Before this goes live

**Decisions:**
- the contact address (or a form): every button's email goes to `contact@lurq.run`;
- whether hosted audits store tasks at all, so the page can say what happens to them;
- the domain (the doc lists "keep the lurq name and domain" as open).

**Before posting the plan:**
- fill the blanks on `method.html` and confirm its catch and false-alarm rules.

**After week 3:**
- fill in the Terminal Wrench line, the scorecard and the results table on `method.html`;
- list each fix a maintainer accepts, linked to its pull request;
- consider moving the number into the hero.

**After a signing scheme is chosen:**
- make `lurq verify` real, or reword the Sign card.

**After the checker is public:**
- drop "in development" from the CLI chip;
- add the GitHub link to the nav and footer;
- put the exact command in the rerun steps on `method.html`.

**Then:**
- check the phone layout on real devices;
- add analytics on the two CTAs;
- replace the sample report with a real redacted one once a builder agrees.
