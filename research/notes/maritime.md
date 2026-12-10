# Maritime (maritime.sh)

## 1. One-line read
Quiet, paper-light infrastructure site that feels engineered, not marketed: a huge light-weight Geist headline floats in a living halftone cloud field, and every explainer graphic is drawn in the same dot-matrix periwinkle, so the page reads like one printed technical manual.

## 2. Palette
- #F4F5F7 page ground, #FAFAFA hero panel, #FFFFFF cards, #D1D5DB hairlines
- #0B1220 ink (h1/h2), #1F2937 body, #4B5563 gray second line of headlines
- #2553C4 accent blue (emphasis line, lit grid cells, prices)
- ~#9AAEE0 periwinkle for dot-matrix illustrations (sampled from JPEG, approximate)
- ~#FF8A94 soft red for the "broken" case in diagrams (sampled, approximate); YC orange only in the badge

## 3. Type
- Geist only (fingerprint). H1 104px / 400 / -5.2px (-0.05em) / 98.8px (0.95). Regular weight at huge size is the signature; no bold headings anywhere.
- H2 36px / 400 / -0.9px (-0.025em) / 45px, always a couplet: claim in ink, consequence in gray or blue ("Agents are not web apps. / The cloud was not built for them.").
- Body 16px; card titles ~17px medium.
- Eyebrows and captions in a thin typewriter-like mono, uppercase, letterspaced ("ABOVE THE WATERLINE", "10% · THE VM"). Not in the loaded font list, so probably a system mono fallback (guess).

## 4. Layout and grid
- Hero: centered stack (badge, 2-line h1, 2-line sub, two CTAs, "Copy instructions for your agent" pill) inside a large rounded (~24px), bordered panel inset ~24px from the viewport. Nav sits outside on the gray ground.
- After scrolling, the nav is a floating white card (~895px wide, border, soft shadow) centered at the top.
- Sections: left-aligned two-tone h2, then bordered grids whose cells share 1px rules (no gaps, square corners): 3-up "why", 4x2 feature matrix, split diagram plus list.
- Illustration cells carry a mono caption strip ("Top: serverless, cut off  Below: your agent, still going").
- ~150px between sections, moderate density, one idea per section.

## 5. Graphic language
- Hero: full-bleed halftone dot field shaped like drifting clouds, black dots on near-white. 33 canvas and 4 video elements exist; which one renders the field could not be seen (guess: canvas halftone of a noise or cloud source).
- Isometric dot-matrix illustrations (cubes, servers, clock, chat bubble, lock) built from dots, not strokes. Red dots mark the failure case.
- Iceberg: faceted low-poly stipple render, gray peak above a blue waterline, labeled "10% · THE VM / 90% · EVERYTHING ELSE".
- Pricing: one server drawn as a grid of small gray squares, a few lit blue, with real numbers under it (1,107 agents, 29 awake).
- Small retro product vignettes: Windows-style desktop, phone, file tree, terminal, dashboard screenshot.

## 6. Motion inventory
- Load: 0.0 s halftone field already there, badge faint. ~0.1 s h1 at ~50% opacity and rising; ~0.2-0.3 s sub; ~0.4-0.6 s CTA row; settled ~0.8 s.
- Technique: CSS @keyframes hero-rise (opacity 0 to 1, translateY 1.5rem to 0), 1000ms, on badge, h1, p, CTA group, ~100ms stagger. Fingerprint says "linear" (per-keyframe value); frames look front-loaded, so likely an ease-out on the rule (guess).
- Ambient: the halftone clouds morph continuously (visibly different every 0.5 s) and the dots overlap text and buttons (mix-blend-mode is in the CSS flags, guess multiply).
- Logo marquee: logo-strip 48000ms linear infinite, translateX(0 to -50%) on a duplicated row.
- Pricing grid cells flip gray, light blue, blue every few hundred ms (agents waking and sleeping).
- Status dots: ma-breath (scale 1 to 2 while fading), ma-glow, ping; a tc-move loop of 58 s.
- CSS-only product films (ds-* and dd-* keyframes): fake cursor path via translate keyframes, typing via clip-path inset(0 100% 0 0) to inset(0), URL and page swaps via stepped opacity, row flash rgba(138,180,248,.28) to transparent, progress fill width 0 to 100%.
- Scroll: cards use wc-rise (opacity plus 12px rise, 900ms), but all were already running at load, so a reveal-on-scroll was not clearly seen.
- Iceberg: render crossfades from saturated deep blue to pale frost as the "The VM" item activates (2px ink left bar, description expands). Later the active item was "Usage and billing", so it steps with scroll or a timer (could not tell).
- Hover: the "Start building" ghost button shows a halftone dot fill under the cursor (seen in the sweep; could also be the field passing under a transparent button).

## 7. Steal this
1. One primitive for every diagram. Draw all concepts with dots on a grid, one hue for "works", one for "breaks". Build: SVG pattern of circles clipped by isometric shape paths, or render shapes to an offscreen canvas and sample into a dot grid.
2. Data-true ambient grid. Build: CSS grid of small divs, JS toggles a lit class on random cells every 300-600ms, lit count kept near a real stat printed below it.
3. CSS-only product film. Build: every element shares one duration (say 12 s) and places its events at percent stops on that timeline; typing = clip-path inset with steps(); cursor = translate keyframes. No JS, no video, crisp at any DPI.
4. Headline couplets: claim line in ink, consequence line in gray, same size and weight.

## 8. Avoid
- Halftone dots printed over the subcopy and ghost button hurt legibility ("Start building" was hard to read in hero.jpg).
- Hero trust stack (YC badge, two CTAs, agent pill, logo marquee) is the stock SaaS kit.
- The gray ghost CTA disappears into the field.
