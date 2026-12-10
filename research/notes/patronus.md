# Patronus AI (patronus.ai)

## 1. One-line read
A research-journal page that tells one visual story: a single hand-drawn line becomes a topographic map, then a satellite photo, then branching rivers. It feels serious and literary because the type is quiet, the ground is paper, and one motif carries the whole scroll.

## 2. Palette
- `#eeeee6` ground (warm paper); `#e4e3da` alt band; `#ffffff` used for one band ("Every domain asks...").
- `#1d1d15` ink (olive-black), also the line color and the top announcement bar.
- `#4d4c4c` secondary text; `#c7c6bd` hairlines, inactive progress dashes, the pale "lag" shadow under lines.
- Accent comes only from imagery: false-color satellite red (about `#e0301a`, sampled by eye), teal ice, magenta/lime delta with a blue edge. No UI accent color at all.

## 3. Type
- Host Grotesk 400 for all display: h1 "A behavioral research lab for AI" 118px, leading 108.6px (0.92), tracking -5.31px (-0.045em). h2 51.8px, leading 1.04, tracking -1.56px (-0.03em). Regular weight at huge size, never bold.
- Source Serif for body and the hero sub ("We study where models fail and how to improve them.", about 20px).
- Geist Mono uppercase for tiny labels (NEW badge, ALIGNMENT, CODING, KNOWLEDGE WORK, paper venue tags).
- Pairing: light grotesk display + bookish serif text + mono metadata reads as "lab paper", not SaaS.

## 4. Layout and grid
- Hero: dark one-line announcement bar, minimal nav (logo left, 6 text links right), the line across the top third, giant 2-line headline bottom-left, serif sub + two underlined text links ("Research ->", "Contact ->") bottom-right on the same baseline. No buttons anywhere.
- Pinned split section: image panel about 62% left, text column right with heading, subhead, serif paragraph and a 4-segment dash progress indicator. Four steps swap the image and copy.
- Domains: horizontal accordion of 5 photo columns, the active one wide with title + serif line, inactive ones narrow with mono labels.
- Story band: short statements placed alternately right and left with huge vertical gaps; the line meanders between them.
- Featured research: 3 grayscale satellite thumbnails with hairline rules above each, wrapped by the drawn line like a bracket. Very low density overall (9187px page).

## 5. Graphic language
- One motif: a thick (about 12px) round-capped line with a grainy, speckled stroke texture, like ink on paper. Later lines are thinner, branch like rivers, and carry a pale gray offset copy that trails them.
- Generated contour maps (edge-detected terrain), satellite imagery in 3 treatments (grayscale, natural, false-color), nature photography for domains, candid team photos at the end.
- 12 canvases, 0 videos, only 17 SVGs: the line and contour work is almost certainly canvas (guess: WebGL or 2D canvas with a noise texture).

## 6. Motion inventory
- Load: page paints about 0.3 s. Ground shifts from cool `#edf0ed` to warm `#f1ede5` by about 1.0 s (sampled pixels; could be a preloader color). Headline, sub and links are already present, no text animation. The line draws on from a seed near center-right (first stroke visible at 0.45 s) and grows in both directions at once, reaching both viewport edges by about 2.0 s, decelerating at the end. After that it is static: a pixel diff across the cursor sweep (4.0 to 5.9 s) shows no movement.
- Scroll story (scrubbed, JS-driven; activeAnimations is 0 and no keyframes beyond `spin`): first scroll fades the hero text and the line becomes the top contour while more contour layers draw in; the canvas then docks into the left 62% panel as contours densify into an edge-detected image, which crossfades to a grayscale photo, then natural color, then false-color red, one per step.
- Copy in the pinned column crossfades per step (outgoing and incoming text briefly overlap, about 0.3 s); the active progress dash fills left to right.
- Domains: thumbnails enter grayscale as a short strip, then turn full color and grow tall; a line draws out from under the active card.
- Story band: river lines draw on as you scroll. "Each one rules something out." reveals word by word, each word going from gray `#c7c6bd` to ink (scroll-scrubbed).
- "Then one breaks through." sits on a false-color disc with a soft radial mask; the text shows a persistent offset ghost copy.
- Hover: a research card turned from grayscale to color with an underlined title (seen once when the pointer sat on it).
- Libs: Webflow + jQuery + custom bundles; no GSAP, Lenis or Three detected.

## 7. Steal this
- One-line motif that grows from the middle: store a path, animate two `stroke-dashoffset` halves (or a canvas path) outward from t=0.5 with ease-out over about 1.6 s. Add grain with an SVG `feTurbulence` + `feComposite` filter on the stroke.
- Abstraction ladder on scroll: line drawing to contour to grayscale photo to color to false color, in a sticky panel. Build as stacked layers with opacity scrubbed by scroll progress (CSS `animation-timeline: view()` or IntersectionObserver steps).
- Scroll-scrubbed word fill: split a sentence into word spans, map scroll progress to how many words are ink vs `#c7c6bd`. Cheap and very readable.
- Grayscale-until-engaged imagery: `filter: grayscale(1)` default, transition to 0 on hover or when the section is active, 400ms ease.

## 8. Avoid
- The ghosted double text on "Then one breaks through." reads like a rendering bug at a glance.
- Huge empty gaps between story lines feel like a broken page when scrolled at normal speed.
- No CTA weight at all: underlined links are elegant but nearly invisible as conversion points.
