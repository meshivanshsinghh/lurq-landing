# FlashDrive (flashdrive.com)

## 1. One-line read
Apple-grade dark product page where one object, a macOS folder filled with flickering pixel fire, sets the whole palette; every section below is a small looping product demo. It feels premium because the chrome is quiet graphite and all the heat lives in one gradient.

## 2. Palette
- `#0b0b0c` ground (also `#0d0c0b`, `#0a090a`); `#141416` to `#161618` card fill; `#282828` borders; white at 7% and 4% for inner panels and hairlines.
- `#fafafa` / `#edf2f4` ink; `#a1a1aa` and `#85858f` secondary text (zinc grays).
- Fire gradient, bottom to top (sampled): `#ffc230` yellow, `#ff9b2f` amber, `#ff7530` orange, `#d7285f` hot pink, `#951368` magenta. Used for the folder, the logo flag, the globe dots, the sandbox grid and the footer wordmark.
- Functional states from keyframes: `rgba(255,196,46,.38)` "fresh edit" flash, `rgb(31,95,208)` selection blue (the "Zero bytes" highlight).

## 3. Type
- Inter only, plus JetBrains Mono inside file mocks (csv rows, filenames).
- h1 "Shared drives were built for people. This one's built for agents." 70px / 72.8px / 500 / -3.15px (-0.045em). The first sentence is set smaller and gray as a kicker; "This one's built for agents." is the big line, with a white-to-gray vertical gradient on "for agents."
- h2 60px / 61.2px / weight 550 / -3px (-0.05em), color transparent: gradient text via background-clip with a moving sheen.
- Card titles about 18px medium, body 16px gray. Very tight negative tracking on display, normal on text.

## 4. Layout and grid
- Floating pill nav (logo flag + wordmark left, 4 links center, Log in + Start free right) inside a 1040px rounded bar.
- Hero: 2 columns, copy left (YC pill badge, kicker, 2-line headline, 2-line sub, outlined "Start free" + ghost "Book a demo"), folder object right with a warm radial glow. Three feature cards with skeuomorphic silver icon tiles directly under the fold.
- Body: one 1100px column of nested rounded cards (outer card with 16px padding, inner dark "screen", caption below). Rhythm: 1 wide card, 2-up, 1 wide, 3-up, then a 4x2 icon+text feature list, pricing split, FAQ accordion, closing CTA card, footer with giant wordmark.
- Generous radius (about 16 to 20px), very consistent inset-screen pattern.

## 5. Graphic language
- Hero object: realistic graphite macOS folder whose front panel is a low-res pixel fire (6 canvases; Rive is detected and likely drives it, guess).
- Dot-matrix everywhere: globe made of fire-colored dots with labeled location pins, the "977 sandboxes" grid of pixel bars, and the footer "FlashDrive" wordmark rendered as LED dots with a magenta-to-orange vertical gradient.
- Faux macOS UI: Get Info window, csv windows, agent app icons (Claude, Codex, Cursor, Gemini, Copilot, OpenCode, Ollama), a prompt bar with tabs (Knowledge base / CRM / Investor update).
- Skeuomorphic silver icon tiles in the hero cards; thin line icons in the feature list.

## 6. Motion inventory
- Load: nothing choreographed. The page is fully painted in the first frame (0 s); the only motion is the folder fire, which re-randomizes every frame or two (seen at 8 fps, 2.0 to 3.0 s) under a steady orange glow.
- Cursor sweep (4.8 s): no visible change in hero.
- Nav: a bright curved highlight sits on the pill's left edge once scrolled; keyframes `bs-glow-spin` / `bs-metal-flow` (animated `@property` angle on a conic-gradient) suggest a rotating light on the nav and Start free borders (partly a guess).
- Headings: `bs-sheen` 8000ms infinite on 3 h2s (background-position sweep across gradient text). `magic-word-light` + `magic-glint` (a 45deg rotating sparkle) exist for a highlighted word.
- Section demos (loops): globe pins pulse with rings (`ft-ripple` scale 0.85 to 1.9), arcs connect You / Dale / Claude Code and chips flip "Up to date" to "plan.md Synced"; csv windows slide together and merge (`mc-copy` 6400ms infinite, `mc-flash`, `mc-row-late`); a features.md doc drops onto the agent dock and selection moves between agents; prompt types "Make us a knowledge base like Notion." with a blinking caret (`tf-blink`), then docs fan out of the folder (`document-materialize`, `objects-poof`) and a "Found it" reply appears.
- Count-up: "977 sandboxes" counts 0, 250, 519, 672, 848, 977 over about 1 s while the dot bars fill bottom-up like an equalizer.
- Scroll reveals: keyframes `scene-arrive` (opacity .35, 26px), `content-arrive` (.15, 13px), `word-arrive` (.25, 8px, letter-spacing 0.04em to -0.025em), `page-turn` (rotateY -12deg). Non-zero start opacities plus the `animation-timeline` flag point to scroll-driven CSS; motion was too subtle to isolate in the captures.
- Libs: Next.js, Rive, pure CSS keyframes. No GSAP/Framer/Lenis.

## 7. Steal this
- One hero object as the color source: pick a single gradient, give it to one iconic object, and reuse it only for "data" (dots, counters, wordmark). Chrome stays neutral.
- Dot-matrix rendering of text and charts: draw on canvas with a dot grid (sample a text mask from an offscreen canvas, fill dots where alpha > 0, color by y with the gradient). Works for the footer wordmark and stats.
- Word arrival with tracking collapse: per-word spans animating opacity .25 to 1, translateY 8px to 0 and letter-spacing 0.04em to -0.025em over about 600ms ease-out. Reads like type "settling".
- Counter tied to a visual fill: increment the number in the same rAF loop that fills the grid, so number and graphic finish together.

## 8. Avoid
- Nested card inside card inside card everywhere gets monotonous; every section looks the same weight.
- The whole-page dark graphite + silver icon tiles look is a common 2025 SaaS template; without the fire it would be generic.
- Gradient text on every h2 plus a sheen loop is one effect too many.
