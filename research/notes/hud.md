# hud (hud.ai)

## 1. One-line read
Calm, editorial infra site: a photoreal floating island under a bookish serif headline, then a crisp light bento of tiny self-running product demos. It feels trustworthy because the product UI does the talking and the motion is small, slow and purposeful.

## 2. Palette
- `#fafafa` ground (lab 98.26), page and bento cell base.
- `#0c090c` ink, near-black with a faint purple cast; also the solid "Sign up" / "Start building" pills.
- `#79697b` and `#a89ea9` secondary and tertiary text: mauve-tinted grays, not neutral gray (fingerprint lab values).
- `#0a0a0a` to `#160f17` dark band behind "Infrastructure for aligning AI..." (mirrored island photo under a dark scrim).
- `#f54900` accent orange: revenue bars, "+$12,000" figures, warning badges.
- Bento washes: `#00a63e` (green), `#e7000b` (red/pink), `#155dfc` (blue) each at 6% alpha as soft gradient fills per cell; blue also for verified badges.

## 3. Type
- farnham-headline (serif, Font Bureau style): hero "The platform for building RL environments" (about 64px by eye, bold, tight leading) and section titles like "QA your tasks automatically". Not an h1 tag (fingerprint h1 is null).
- Geist 600: h2 "Infrastructure for aligning AI to the real world" at 40px / 42px leading / -1.4px tracking (about -0.035em). Card titles about 22px Geist medium.
- Geist 16px body; Geist Mono for `$ pip install hud` and code lines in the mocks.
- Pairing: warm serif for the emotional lines, tight grotesk for the technical claim, mono only where a user would type.

## 4. Layout and grid
- Hero: centered stack (serif headline, 2-line gray sub, dark pill CTA + mono "pip install" chip with copy icon), island image filling the lower 60%, three big live counters (Task runs, Environments built, Inference calls) sitting on the image bottom.
- Section 2: island photo flipped vertically and darkened, so the hero visually "reflects" into a dark statement band. Faint vertical hairlines frame a 1200px column.
- Bento: 1200px framed box, 2 columns (wide left, narrow right), cells separated by 1px rules with small "+" crosshair marks at every intersection. Each cell has a title, one-line gray sub, and a white UI card inset into a pastel gradient wash.
- Then a centered serif section with a horizontally drifting row of feature cards, again with crosshair corners.
- Density is medium: generous gutters, small 13 to 15px UI text inside mocks.
- Nav: logo + 3 menus left, Contact / Log in / Sign up pills right. It was absent while the dark band filled the top and back (frosted white) over the bento; whether that is hide-on-scroll or contrast-triggered is a guess.

## 5. Graphic language
- One hero image (AI-render style floating landmass). A canvas effect paints drifting patches of halftone dots with RGB-split fringes across the island (seen at 2.8 s, 3.2 s, 4.0 s, before any cursor input). 3 canvases, 2 videos in DOM.
- Everything else is faux product UI built in HTML: skeleton bars, status icons (check, warning, error), avatars, a browser chrome card ("datavendor.ai"), a bar chart with pale-to-saturated orange bars.
- 90 SVGs, mostly Lucide-like 16px line icons. Keyframes `blueprint-draw` (stroke-dashoffset) and `blueprint-rise` exist, implying line-drawing diagrams elsewhere (not seen in captures).

## 6. Motion inventory
- Load (page paints about 1.1 s into video): island + counters first (counters show a stale value, 4,831,034, then jump to 10,028,991 within 0.3 s). Headline fades/rises in by about 1.2 s, sub at about 1.5 s, CTA row at about 1.8 to 2.1 s. Fingerprint: `heroRise` 700ms on 3 spans + 1 div (stagger about 300 ms). Nav right-side pills render last (placeholders at 1.0 s).
- Counters: odometer roll. Each digit is its own column sliding vertically; the last 1 to 2 digits tick every few hundred ms forever, so the numbers feel live. Keyframe `number-flash` (scale 1.1, opacity 0.3, color primary) also defined.
- Halftone glitch: ambient, irregular, about 0.4 to 1 s per patch. Cursor coupling not visible (no cursor drawn in the recording).
- Scroll reveals: dark-band sub lines appear line by line (line 1 faint at +0.15 s, both in by +0.45 s), consistent with `sd-blurIn` (opacity 0, blur 4px) and `sd-slideUp` (4px). Bento rows enter with `bento-rise` 360ms (translateY 4px), `bento-fade` 240ms.
- Bento self-demos (all CSS keyframes, effect easing reported as linear, real curves likely inside keyframes): "Create environments" cycles tabs Community / SDK / Harbor with a `bento-env-timer` 4000ms scaleX underline; SDK tab types `$ hud init my-env --template blank` then green progress bars fill; "Inspect traces" moves a magnifier SVG along a path (`bento-trace-lens` 4800ms infinite) with `bento-trace-pop/flag`; "Review" flips a Revision badge to Verified and appends an activity line (`bento-review-settle` 4000ms); revenue list bars loop (`bento-rev-bar` 6000ms).
- QA cards: `marquee` translate 0 to -33.33% (list tripled), edges faded with mask-image; `scroll-fade-reveal-t/b` keyframes driven by `animation-timeline` (scroll-driven edge fades on scroll areas).
- Libs: none (no GSAP, Framer, Lenis). Next.js + pure CSS keyframes, Tailwind animate (`enter`/`exit`), Radix accordion.

## 7. Steal this
- Live odometer counters: render each digit in an overflow-hidden 1ch column holding 0 to 9 stacked; set `translateY(-n * 1em)` with a 400 to 600ms ease-out transition; increment the low digits on a jittered setInterval. Tabular-nums required.
- Bento cells as tiny looping demos, not screenshots: HTML mock + one CSS keyframe timeline per cell (4 to 6 s loop), with a scaleX progress bar showing the loop clock. Pause with IntersectionObserver when off screen.
- Crosshair grid: draw 1px rules on the grid container and place 9px "+" marks (two 1px pseudo-elements) at each cell corner. Cheap, reads as "engineered".
- Text reveals with blur 4px to 0 + 4px rise, staggered per line about 150 to 300 ms. Small distances are what make it feel expensive.

## 8. Avoid
- The AI-render landscape is generic and off-brand for a dev tool; the halftone glitch over it reads as decoration with no meaning.
- Stale counter value flashing before hydration (4.8M then 10M) undercuts the "live" claim. SSR the real number.
- Four pastel washes in one bento drift toward template look; one tinted cell would carry more.
