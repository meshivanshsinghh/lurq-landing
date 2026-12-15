# research

How the reference sites move, and the check for this page.

| Path | What |
|---|---|
| `capture.mjs` | Records each site with Playwright: a video of load plus a human-paced scroll, contact sheets cut from the video, and a fingerprint of libraries, CSS features and fonts |
| `capture-log.txt` | One line per site from the last capture run |
| `sites/<name>/` | `hero.jpg`, `sheet-load.jpg`, `sheet-reveal.jpg`, `sheet-sections.jpg`, `fingerprint.json`, and `raw/` (video and per-viewport stills) |
| `notes/<name>.md` | The written read of each site: palette, type, layout, graphic language, motion inventory, what to steal |
| `qa.mjs` | Checks all six pages, both graders, sample verification, responsive layouts and motion controls |
| `../.work/qa/` | QA captures stored locally |
| `shots.mjs` | Runs the same checks and saves full-page captures in `../.work/qa/` |

`sites/` and `../.work/` are gitignored. The captures are screenshots of other companies' sites, kept for reference only; don't publish them.

## Reading the sheets

| Sheet | Frames |
|---|---|
| `sheet-load.jpg` | 0.2, 0.5, 0.8, 1.2, 1.6, 2.1, 2.8, 3.6 and 4.6 s after first contentful paint |
| `sheet-reveal.jpg` | 0.15, 0.45 and 1.0 s into each of the first three scroll steps, so reveals are caught mid-flight |
| `sheet-sections.jpg` | One settled still per viewport, for the first nine viewports |

## Known gaps in the capture

- **openhack, graypass.** No candidate URL loaded, so there is no capture. The user's screenshots were the only source.
- **phoneharness.** `phoneharness.com` is a parked "Coming Soon" page, not the Phone Harness project (`github.com/ShawnPana/phone-harness`).
- **jinko.** First paint was detected about 20 s into the recording, so the load sheet may show a settled page rather than the intro. The note leans on the section sheets and the user's screenshots.
- **Notes.** They exist for eight sites: ageospatial, flashdrive, hud, jinko, lark, maritime, patronus and superserve. Jog has sheets but no note; PLAN.md section 2 summarises what it contributed.

## Rerun

```sh
node research/capture.mjs            # every site, about a minute each
node research/capture.mjs hud exa    # only these
node research/qa.mjs                 # this page
```

Both scripts borrow Playwright from `../lurq/node_modules` and its headless Chromium from `~/Library/Caches/ms-playwright`. The contact sheets need `ffmpeg` on the PATH.
