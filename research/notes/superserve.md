# Superserve (superserve.ai)

## 1. One-line read
Dark, square-cornered, terminal-native infra page where the craft is in proof animations: a benchmark that races, a highlighter that marks the claim, a stack that assembles. The look is common; the motion earns it.

## 2. Palette
- #141414 ground, #1C1C1C raised surface, rgba(255,255,255,.08) hairlines and fills
- #EAEAEA headings, rgba(255,255,255,.65) body, rgba(255,255,255,.45) muted second clause
- #B2FAB4 mint accent (CTA fill, hero line 2, highlighter, isometric slabs) with #0A2B0C text on it
- #7CC4FA blue (URLs in the terminal), ~#DCC959 amber (flags in the terminal, sampled, approximate)
- Category tints on chip borders: blue (compute), violet (storage), amber (networking)

## 3. Type
- Instrument Sans 500. H1 95.04px / -4.28px (-0.045em) / 91.2px (0.96). H2 72px / -2.88px (-0.04em) / 72px (1.0). Body 16px.
- Geist Mono for eyebrows (uppercase, tracked: "POWERING AGENTS AT", "BENCHMARK"), the install command, benchmark labels, layer sublabels ("UNDER EVERY MACHINE'S DISK").
- Headlines use three tones: white clause, gray clause, mint emphasis ("Virtual machines / for long-running agents", "built for requests. Agents need machines that remember_").

## 4. Layout and grid
- Nav: one bordered segmented bar (logo | Docs Pricing Blog | GitHub 531 | Login | Book a demo), ~1024px, square corners.
- Hero centered: boxed YC badge, h1, 2-line sub, then a terminal command box and a mint block button side by side at equal height (~72px). Logo row at the bottom behind a hairline with a mono label.
- Page framed by vertical dashed guide lines ~80px in from each edge.
- Each section opens on a hairline rule: colored square plus mono eyebrow at left, small circle at right. Then h2 left half, body right half, content full width.
- Feature rows: category label (icon plus mono) left, four bordered chips right. Zero radius everywhere.

## 5. Graphic language
- Hero background: dot grid (~44px pitch) plus large dark chevron/bracket shapes converging on the headline.
- Isometric layer stack: dark metal slab, green NVMe slab with diagonal hatching, mint and dark cubes for sandboxes, dotted leader lines to labels.
- Benchmark bars drawn as rows of vertical tick marks with an arrowhead tip, finished state marked by a ring.
- Terminal snippet with syntax colors, small line icons in chips, ring-of-dashes logo mark (large at the footer).
- No canvas, no video (counts 0); 38 SVGs.

## 6. Motion inventory
- Load: 0 to 0.4 s white (nothing painted). ~0.5 s dark ground plus nav. ~0.6-0.7 s badge fades. ~0.8 s h1 fades (both lines, starting dim). ~0.9-1.0 s sub. ~1.0-1.1 s terminal and CTA (CTA starts desaturated). ~1.1-1.2 s background chevrons fade in. ~1.4-1.5 s logo row. About 100-150ms stagger, whole sequence ~1 s.
- Technique: keyframes fade-in, slide-up (opacity plus 16px), fade-in-up (20px). Frames show mostly opacity; any translate was too small to confirm.
- "machines that remember_": headline and body appear, Pause/Resume/Fork row fades ~0.3 s later, then the last word types in at ~1.5 s and ends on a mint underscore (cursor-blink 1000ms infinite, hard switch at 50/51%).
- Benchmark: tick bars race from the left. Superserve is finished at once (0.41s, ring). Others finish in order and print time and multiplier (0.68s 1.7x ... 1.44s 3.5x). Finish times look roughly real-time to the labels (guess). Around 0.6 s the words "really fast" get a mint highlighter wipe, left to right, ~0.3 s. A Replay button reruns it.
- Testimonials: card fades in, then key sentences get the same highlighter, advancing word by word over ~1 s.
- Isometric stack assembles bottom-up: base slab, then NVMe slab, then cubes drop on, ~200ms apart, each label appearing as its layer lands.
- Ambient: only cursor-blink was running at capture. Many other keyframes are defined (flow-*, orbit, morph, draw, twinkle, float) but none were active; possibly unused (guess).
- Hover: no visible change during the cursor sweep.

## 7. Steal this
1. Benchmark that plays at real speed. Build: on IntersectionObserver, each bar's width transitions linearly with duration = measured latency x k (k = 1 for real time); print the value on transitionend; tick look = repeating-linear-gradient(90deg, currentColor 0 1px, transparent 1px 4px) revealed by width or a mask; add Replay.
2. Highlighter on the one phrase that matters. Build: span with background: linear-gradient(accent, accent) no-repeat 0 0 / 0% 100%; transition background-size 300ms ease-out to 100%; box-decoration-break: clone so it wraps lines; per-word delays for the word-by-word version.
3. Typed last word plus accent cursor. Build: render the headline, hide the final word, append characters on a timer (or steps() clip), end on a blinking underscore.
4. Diagram that assembles in dependency order. Build: stacked SVG groups with opacity plus translateY(-12px) transitions, 200ms stagger, labels keyed to the same delays.

## 8. Avoid
- Dark ground, mint accent, mono eyebrows: the default dev-infra look of the moment, owned by nobody.
- Hero is static after load; the chevrons are decoration without meaning.
- Generic icon chip grids for features.
- The 0.4 s white flash before the dark paint.
