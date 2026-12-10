# Lark (getlark.ai)

## 1. One-line read
Warm, editorial and calm, close to Stripe-press: a Georgia headline over a sand-dune photo, with a live-updating test-run table as the hero proof. It feels trustworthy and human rather than "AI", mostly through restraint.

## 2. Palette
- #FFFDFC warm off-white ground, #FFFFFF cards
- #181818 ink (headings, also the footer ground), #3D3D3D body, #6B6B6B and #919191 muted
- #3F47E0 indigo accent (logo, primary CTA, big stat numeral, eyebrow squares, "repairing")
- #2F9A5C green ("passed")
- #FBF3F0 blush panel behind feature visuals (sampled)
- Sand photo warm grays (~#A5A397 midtone)

## 3. Type
- Georgia (a system serif, per the fingerprint) 400. H1 56px / -1.12px (-0.02em) / 61.6px (1.1). H2 40px / -0.4px (-0.01em) / 44px. Feature titles ~22px Georgia.
- Inter for body and UI (~15-16px). Fragment Mono for eyebrows ("SELF-HEALING", "TRUSTED BY ENGINEERING TEAMS AT"), run IDs, terminal and code.
- Hero stat "12,405" is a heavy indigo sans at ~80px.
- Pairing logic: serif = voice, mono = machine, sans = interface.

## 4. Layout and grid
- 1200px column bounded by full-height 1px vertical rules (x ~120 and ~1320) hanging from the nav's bottom rule.
- Hero centered: YC badge, h1, 2-line sub, then a wide photo band (~1160x320) with the stat on the left and a floating white table card on the right. CTAs sit below the band, not above it.
- Logo wall: 4x2 full-color logos.
- Features: boxed section, centered h2, then rows with text left (bottom-aligned to its visual) and the visual right on a blush panel holding white UI cards (runs table, terminal, code file, browser plus phone checkout).
- FAQ as a split box; dark footer band with a serif CTA ("Tests should write themselves. Now they do.").
- Low density, lots of air.

## 5. Graphic language
- One photograph (sand dunes) as texture; everything else is realistic UI mockups.
- Small indigo squares as bullets before mono eyebrows.
- No illustration, no vector art (10 SVGs, 2 paths), no canvas or video.

## 6. Motion inventory
- Load: blank warm page until ~0.8 s (nav and one stray logo), then the entire hero appears in a single frame at ~2.2 s with no fade. Likely Framer hydration or a font swap (guess). No choreography.
- Hero ambient, a scripted live feed:
  - ~2.8 s: "Order webhook" goes running to repairing (indigo)
  - ~4.4 s: "Checkout flow" goes to passed with "38s", and the counter ticks 12,404 to 12,405 in the same frame
  - ~6.8 s: "Mobile order placed" goes to summarizing
  - Small spinners rotate next to in-progress states
- Scroll: fingerprint shows Framer WAAPI animations (400ms x4 on divs). Visible: feature panels seem to fade their tint from neutral to blush over ~0.5 s; nothing slides, scales or blurs.
- CSS flags list view-timeline, scroll-timeline and view-transition, but no scroll-linked motion was visible in the captures.
- Hover: no change seen during the cursor sweep.

## 7. Steal this
1. Hero proof as a live log. Rows change state on a cadence and the headline counter increments when a row passes, so the number feels earned. Build: rows array with a scripted state timeline; one setInterval (or a CSS timeline) drives status chips and spinners; counter uses tabular-nums; aria-live off so screen readers are not spammed.
2. Natural photo as the stage for UI. A warm texture photo behind a crisp white card gives warmth at zero illustration cost. Build: object-fit: cover image band, card with a soft shadow, stat in the accent color on the photo.
3. Ruled column frame. Hairlines from nav to footer define the page; sections are boxes inside it. Build: container with 1px left and right borders, sections with border-top, no shadows.
4. Three-voice type system: serif for claims, mono for machine facts, sans for UI.

## 8. Avoid
- ~2 s blank page then a hard pop: the weakest first impression of the four.
- Georgia as the display face is pleasant but default; it has no ownership.
- Full-color logo wall is the loudest thing on the page.
- Feature rows leave large empty left columns (text pinned to the bottom), which reads unfinished at 1440px.
