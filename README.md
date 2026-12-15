# lurq

The public site for lurq, an independent audit service for reinforcement learning tasks. Six static HTML pages share local fonts, artwork and navigation. The homepage explains the audit through a moving illustration and an interactive example. No site dependencies or build step.

## Preview

Run `node research/preview.mjs` and open http://127.0.0.1:4321. Serve only the files listed in that script. The project root contains private planning material in `.work/`. Never serve it directly or include it in a release.

## Check

```sh
node research/qa.mjs
node research/qa.mjs hero
node research/qa.mjs phone
node research/shots.mjs desk
node fixture.js
```

The QA and screenshot commands write to `.work/qa/` and preserve existing `screenshots/`. The full pass uses twelve widths from 320 to 1920 pixels. For focused checks use phone, desk, lap or wide. Playwright is read from the sibling lurq checkout. The default browser is the local macOS Playwright headless shell. Set PLAYWRIGHT_PATH to the Playwright entry file and CHROME_PATH to its browser executable to override these paths.

## Contents

| File | Purpose |
| --- | --- |
| index.html | The offer, courtyard audit, interactive painting on small screens, test replay, scorecard, verdicts and pricing |
| main.js | Maze scoring, painting annotations and demo controls |
| motion.js | Animated paths, changing wireframe, scroll effects and motion controls |
| fixture.js | Standalone date-parser checks for browser or Node |
| method.html | Proposed holdout design, comparison tools and measurements |
| research.html | Research note on a grader that rewards a constant answer |
| verify.html, verify.js, sample.json | Local signature and task hash checks for the sample |
| terms.html, privacy.html | Website terms and privacy notice for review before publication |
| styles.css | Shared type, palette, layout, interaction states and phone styles |
| research/ | Reference notes and local preview and QA utilities |
| PLAN.md | Historical design notes, superseded by the current site and product brief |

## Motion

The desktop hero illustrates a grading error with an architectural model in `assets/training-maze.jpg`. The dashed route passes through the required orange gate. The animated route bypasses it and still earns credit at the blue exit. The illustration is scripted. “Try the demo” opens the executable date example. The pause button next to the affiliations stops the illustration and the logo strip together. Reduced motion shows the final scene and a single static logo row. The `hero` check covers seven desktop sizes and the animation controls.

On desktop, scroll from the hero to [the audit walkthrough](http://127.0.0.1:4321/#overview). The stone model and `assets/maze-study.jpg` use the same projection. Both gates stay aligned during the zoom. Two routes run against the original and revised rules. The radio buttons highlight a route, and both results stay visible. Reduced motion and the script-free layout put the illustrations in their own sections. The small-screen layout keeps the existing painting. See [design sources and rationale](research/notes/desktop-audit.md).

The two canvas illustrations pause when off screen, when the document is hidden and when the visitor uses the adjacent control. Each process heading changes the geometry of the wireframe. The painting and branching SVG respond to scroll. The reduced-motion view shows the finished artwork. Without JavaScript, the page keeps the opening SVG, example results, native disclosures and links.

## Evidence and publication

- The desktop target row lists the proposed release thresholds. Four rows under `#scorecard` are deliberately unmeasured. Lock the task set and publish hashes before comparing tools. For each measured row, replace the spanning cell with three cells in header order. Publish counts with denominators, unchecked cases by group and a link to the recorded evidence. Update the run status, method and tense together. Keep targets distinct from results.
- The browser exercise is a small deterministic fixture. It does not run a model or an audit engine. The two controls run actual JavaScript functions.
- The two signed examples cover the date parser (`verify.html`) and the illustrated routes (`verify.html?example=maze`). Each has its own disposable demo key. Only public keys are stored. Keep the embedded date example in verify.html in sync with sample.json. The maze sample lives in the maze-report element in verify.html and can be downloaded from the verifier. Re-run and sign the corresponding example if its inputs or results change. These keys only serve the demo.
- The checker is in development. Inquiries open a prefilled email to contact@lurq.run. The logo strip describes individual users, including a founder of a Y Combinator company. The affiliations were confirmed for public use. No institution is presented as a customer or sponsor.

- The terms and privacy notice are drafts. Review the operator details, hosting and email retention practices, applicable rights, specific service terms and pricing before publication. The public pages describe the included code. Recheck them if hosting adds analytics or other scripts.

## Credits

- Georges de La Tour, *The Cheat with the Ace of Diamonds*, about 1636, Musée du Louvre.
- Caravaggio, *The Cardsharps*, about 1594, Kimbell Art Museum.

Both are public domain, via Wikimedia Commons.

The wordmark is set in Commit Mono (Eigil Nikolajsen, SIL Open Font License 1.1), subset to four letters.

Hanken Grotesk, EB Garamond and Fragment Mono are served locally. Their Open Font Licenses are in assets/fonts/.

## Logo sources

The homepage displays these locally hosted SVGs from Wikimedia Commons in monochrome.

- [NVIDIA](https://commons.wikimedia.org/wiki/File:NVIDIA_logo.svg)
- [Google](https://commons.wikimedia.org/wiki/File:Google_2015_logo.svg)
- [Walmart](https://commons.wikimedia.org/wiki/File:Walmart_logo_%282025;_Alt%29.svg)
- [Netflix](https://commons.wikimedia.org/wiki/File:Netflix_2015_logo.svg)
- [Y Combinator](https://commons.wikimedia.org/wiki/File:Y_Combinator_logo.svg)
- [Northeastern University](https://commons.wikimedia.org/wiki/File:Northeastern_Wordmark.svg)
