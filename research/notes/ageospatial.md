# Ageospatial (ageospatial.com)

## 1. One-line read
Cinematic then forensic: a black LIDAR point-cloud film with a red Golden Gate, followed by a light "evidence board" where one bridge scene is annotated chapter by chapter. Scramble-decoded headlines make every sentence feel computed.

## 2. Palette
- #000000 hero ground, #202123 dark panel (product video area)
- #F3F3F1 light ground for the rest of the page, #FFFFFF cards and chips
- Black ink, with text at 82% and 62% black (82% and 92% white on dark)
- #DC0018 signal red (keywords, highlighted regions, bridge, hub node, CTA arrows)
- Source-chip category tints (sampled from JPEG, approximate): mauve ~#C0709E, teal ~#5FA89F, violet ~#8E6FD8, blue ~#27459F, olive ~#A79A4E
- Gold heat glow inside the hero film (~#F5C47F)

## 3. Type
- "sansFont" (custom, looks like a neo-grotesk, guess) 500. H1 74.88px / -4.12px (-0.055em) / 77.9px (1.04). H2 37.44px / -2.06px (-0.055em) / 38.9px (1.04). Very tight tracking at every size.
- "monoFont" for nav ("BOOK DEMO"), labels ("TRUSTED BY:", "SCROLL") and chips (Aerial, Satellite...). Uppercase and tracked in the nav, sentence case in chips.
- Headline pattern: black sentence, one red noun phrase, punctuation back in black ("for every decision.").

## 4. Layout and grid
- Hero: full-bleed video, headline top-left (not centered), 4-line sub, a trust and backers bar along the bottom split by a vertical rule.
- Nav: logo left; right, a bordered segmented control (mute | BOOK DEMO | menu). On light sections the nav gains a hairline bottom border.
- Sections: left-aligned headline at top, visual full-bleed below.
- Pinned scrollytelling chapter: one scene, overlays change per step.
- Flow diagram: chip clusters left, bezier curves converge on one red node ("One record"), fan out to outputs right.
- Ending: Insurance / Finance split by a vertical rule, outlined rectangular buttons with red arrows. Near-zero radius throughout.

## 5. Graphic language
- Point-cloud video (2 video elements) with several scenes: bridge built from red points, coastline with a gold heat region, thin white annotation lines drawn inside the film.
- Light chapter: engraved or stippled grayscale render of the bridge and hills; red fills mark the subject of each question (fort building, landslide and flood zones, deck).
- Callout chips ("Age · 89 yr +", "Deck 5/9 · Fair +") on 1px leader lines.
- Product UI video shown in 3D perspective; mono icon chips; bezier flow lines with particles; red hub with a halo ring. 82 SVGs, 246 paths.

## 6. Motion inventory
- Load: 0 to 0.4 s white. ~0.4 s black, nav, logo strip. ~0.5 s film starts on terrain; the red bridge builds inside the film from ~1.4 s.
- Headline scramble-decode ~1.2 to 2.1 s: characters resolve left to right with a 2-4 glyph random tail ("Physiqhi j", "for every decietsk"); the red word resolves last. Sub-copy decodes ~2.1 to 2.8 s. A heroCopyShown keyframe flips visibility hidden to visible (prevents a pre-JS flash). The film cuts to a new scene at ~6 s.
- Ambient: logo ribbon DRU2ZW_ribbonTravel 30000ms linear infinite, translate(-50%), edges faded with mask-image. msSViq_breathe: opacity to .82 over 2880ms on an image.
- Flow diagram: particles _4fk71a_travel 2160ms (offset-distance 0 to 100% within the first 40%, about 860ms; fade in by 5%; hidden 41-100%). Hub uses _ring (scale .75 to 1.9, opacity .9 to 0) and _breath (scale 1.08 at 12%) on the same 2160ms period, so arrivals and pulse stay in lockstep.
- SCROLL arrow _scrollNudge: two 4px nudges in the first 28%, then rest.
- Every headline reruns the scramble when it enters (~0.8-1 s per line), red keywords included; chip labels scramble too ("Floog sk" to "Flood zone · VE").
- Product video card enters in a strong 3D tilt and flattens as it rises (animation-timeline is in the CSS flags; scroll-linked is a guess).
- Pinned bridge chapters (5 questions), ~1.5 s per transition: old headline and chips fade (~0.3 s), the red highlight collapses to a dot, the scene goes neutral gray, the new headline scrambles in, chips pop in one by one with scrambling labels, new red zones fill. A red segment under the SCROLL button advances per chapter.
- Nav swaps dark to light when the light ground reaches it.
- Hover: nothing observed during the sweep (the film kept playing).

## 7. Steal this
1. Scramble-decode, used sparingly. Build: per line, at tick t, chars below t x rate are final, the next 3 are random glyphs, the rest hidden; ~30ms per char; run once on IntersectionObserver; prefers-reduced-motion gets a plain fade.
2. One scene, many chapters. Build: sticky container ~500vh tall; step = floor(progress x N) sets data-step; overlays (red fill paths, chips, headline) transition on that attribute; a progress segment shows position.
3. Particles that arrive on the beat. Build: offset-path: path(...) on each SVG curve, one shared period, negative animation-delay to stagger, hub ring ping on the same period.
4. Callout chips on leader lines: mono "Label · value +" chips with 1px leaders pinned to the exact feature.

## 8. Avoid
- Scramble on every heading and chip turns into noise; mid-flight text ("decietsk") reads as a bug in any screenshot.
- White flash before a black hero; first meaningful paint depends on video.
- Golden Gate as stand-in for "infrastructure" is a cliche.
