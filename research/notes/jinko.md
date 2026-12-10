# Jinko (gojinko.com)

## 1. One-line read
Sunny lifestyle travel photography that dissolves into pixel blocks at its edges, set against a strict mono/square-cornered dev UI. It feels like "real world meets the machine": the pixel motif is literally the photo being read by an agent.

## 2. Palette
- `#f9f9f9` ground; `#ffffff` cards and the floating nav box.
- `#1e1e1e` ink and dark sections (also `#252525`, `#000000` for the center channel tile).
- `#b8a8a8` muted text, a warm pink-gray rather than neutral.
- `#ff8387` to `#f8e8e8` brand pink gradient (left to right) on primary buttons and Sign up; `#f8676e` for stray pixel squares and { BOOK } tags.
- `#7ed4ff` sky blue: pixel-art icons, active tab "/ FLIGHT", { SEARCH } tags. `#5dcb82` green for { POST-BOOKING }.
- Dark-section tints: `#3e4d50` teal and `#594544` rose tiles behind channel icons.

## 3. Type
- Work Sans 500 for headings. Fingerprint: h1 36px / 39.6px / -0.72px, h2 48px / 62.4px / -0.96px (both -0.02em). The visible hero headline reads about 62px by eye, so the reported h1 may be a different element or breakpoint.
- DM Mono 16px for all body copy, uppercase nav (SOLUTIONS, PRICING), uppercase buttons, stat labels (AIRLINES, HOTELS) and `{ SEARCH }` style tags with curly braces. Card paragraphs are justified mono, which opens visible rivers.
- Stats: Work Sans about 56px semibold numerals (800, 2.6M, 28K, 300) over mono caps labels.
- Pairing: friendly humanist grotesk for claims, mono for everything "system". Braces and slashes (`/ FLIGHT`, `/ HOTEL`) are used as typographic ornament.

## 4. Layout and grid
- Hero: full-bleed photo (sky + surfers), left-aligned headline, "BACKED BY Y COMBINATOR" micro-line, 2-line mono sub, two square buttons. Nav is a white floating box on the right; logo is a separate black rounded tile with the pink orb on the left. Dark announcement bar above.
- Sections are centered headings followed by: logo row, 4-up stats, phone mock + numbered steps (01 to 04) with tab row, 3 payment cards, dark split section with an icon tile grid, 3-column comparison table (Jinko column inverted to dark with a pink top rule), photo + accordion, revenue split, final full-bleed photo CTA, dark footer.
- Square corners everywhere except the phone mock and the logo tile; 1px hairline borders on cards and accordion rows. Medium density, wide 1280px container.

## 5. Graphic language
- Photography: warm, filmic lifestyle shots (surfers, lake, man in deck chair on a hill). Every photo has a mosaic border: blocks grow larger toward the edges and fade into the ground, with a few stray pink and pale squares floating outside the photo.
- Pixel-art icons (plane, hotel, car, train) in sky blue; pixel asterisk glyphs on tags; a soft pink-to-white radial "orb" as the logo and as the hub of the channel grid.
- Faint blurred pink glows in corners (behind the nav, bottom-right of sections).
- UI mocks in HTML: iPhone frame with iMessage chat, flight result cards with thumbnails and prices. 8 canvases (likely the mosaic photos), 36 images, almost no SVG.

## 6. Motion inventory
- Capture note: navAt is 20.0 s, but the recorder had already loaded the page at 0 s (a first pass that scrolled the whole page); the 20 s nav landed at the footer. The load below is read from video 0 to 2.4 s.
- Load: at 0 s the text, nav and buttons are already rendered over a blurred pink radial placeholder (no text animation). At about 0.15 s the hero photo appears as a coarse mosaic (sky about 24px tiles with visible seams, foreground about 40px blocks), then de-pixelates progressively; the subject resolves last and the image is sharp by about 1.65 s.
- Ambient: the pixelated edges keep re-shuffling (block sizes and positions differ frame to frame at 2.0 to 4.4 s and on the footer photo at 24 to 26 s). Cursor reaction could not be confirmed (no cursor in the recording).
- Scroll: content mostly appears already placed; the 4th stat ("300 TRAINS { COMING SOON }") seemed to arrive a beat after the first three (possible stagger, unconfirmed). `animation-timeline` flag is present, so some scroll-driven CSS exists, but no reveal was clearly visible.
- Defined but not observed (activeAnimations was 0): `chat-bubble-in` (opacity + 8px rise + scale .985), `showcase-step-in` 12px, `showcase-card-in` 14px, `showcase-selected-pulse` (0.98 to 1.01 to 1), `showcase-loader-slide` (shimmer bar -100% to 400%), `lucky-idle-pop-in` (overshoot: 14px to -4px to 0, scale .92 to 1.03 to 1), `lucky-idle-nudge` (plus or minus 3deg wiggle), `marquee` -50%. These imply the phone chat and a "feeling lucky" widget animate on interaction.
- Libs: Next.js + CSS keyframes + Mapbox GL (keyframes present); no GSAP/Framer/Lenis.

## 7. Steal this
- Pixel-dissolve image edges: draw the photo to a canvas, then for edge zones redraw at lower resolution (drawImage to a tiny offscreen canvas, scale up with `imageSmoothingEnabled = false`), block size rising with distance from center; re-randomize a few blocks every 300 to 500 ms. Gives a "data reading the world" feel without WebGL.
- Load as de-pixelation: start the mosaic at 40px blocks and step down (40, 24, 12, 6, 1) over about 1.5 s, resolving the focal subject last.
- Typographic ornament from syntax: `{ SEARCH }`, `/ FLIGHT`, `01` step numbers in mono, color-coded per category. Cheap, and very on-brand for a dev audience.
- Inverted "us" column in a comparison table: same grid, our column dark with an accent top rule.

## 8. Avoid
- Justified monospace paragraphs: big word gaps look broken.
- The cookie banner sits on top of the content in every capture; the first impression is a modal.
- Generic lifestyle stock photography carries most of the emotion; without the pixel treatment it would read as any travel brand.
