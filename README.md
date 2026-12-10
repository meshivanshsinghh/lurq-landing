# lurq landing (sample)

A desktop-first sample landing page for lurq's pivot: independent hack audits for RL environments. It is static HTML, CSS and JS, with no build step and no dependencies. The design and the plan are in [PLAN.md](PLAN.md).

## Run it

```sh
python3 -m http.server 4321
# open http://localhost:4321
```

## Check it

```sh
node research/qa.mjs          # all passes: desk (1440x900), lap (1470x830), wide (1920x960), calm (reduced motion)
node research/qa.mjs desk     # one pass
```

The check writes screenshots to `research/qa/`. It exits 1 on a console error, an uncaught exception or horizontal overflow. It borrows Playwright from `../lurq/node_modules`, so no install is needed here.

## Files

| Path | What |
|---|---|
| `index.html` | The page |
| `styles.css` | All styles; tokens at the top |
| `main.js` | The theatre camera, the hero terminal, the five product demos, reveals, the pricing slider |
| `assets/` | Two public-domain paintings (Wikimedia Commons), five washes cropped from the La Tour, and the wordmark font |
| `research/` | The study of the reference sites and the QA script; see [research/README.md](research/README.md) |
| `PLAN.md` | Concept, sections, palette, type, motion spec, what is placeholder, and how to port it into `apps/web` |

## What is not real yet

- **Scorecard numbers.** Blanks and skeletons until the week 3 run. The bar they must clear is already printed.
- **The terminal, the five demos and the audit report.** They replay an example task set, and the page says so.
- **`lurq verify`.** It isn't built, and no signing scheme has been chosen; the page says that too.
- **Contact.** It is a `mailto:` to `contact@lurq.run`. Confirm the address before anyone sees this.

## Credits

- Georges de La Tour, *The Cheat with the Ace of Diamonds*, about 1636, Musée du Louvre.
- Caravaggio, *The Cardsharps*, about 1594, Kimbell Art Museum.

Both are public domain, via Wikimedia Commons.

The wordmark is set in Commit Mono (Commit Mono authors, SIL Open Font License 1.1), subset to four letters.
