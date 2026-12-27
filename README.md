# Albert Kho · Design library

Responsive website studies for choosing a website direction. Search, filter by purpose, layout or interaction, compare up to three studies, then open an interactive preview and switch between 390 px and 1440 px. Use **Open tab** for a full-size view. Use **Interiors** to see verified inner pages when available. Save favorites, add notes to **Design brief** and download a text copy or a linked HTML brief. Both include your notes locally. Each preview link opens the public design from the start without sharing your notes or session choices.

## Run locally

Open `site/index.html` directly, or run `python3 -m http.server 8000 --directory site --bind 127.0.0.1` and visit http://127.0.0.1:8000/. No install or build is needed. In the portable archive, open the top-level `index.html`.

Favorites sync across tabs when browser storage is available. A storage warning means changes are temporary. For demos 11–20, a storage failure keeps numeric and boolean sample choices in the local page fragment during navigation. Public gallery links and design briefs omit these choices. File storage behavior varies by browser. Notes stay in memory until reload. Contact and pricing demos send nothing. The site uses no analytics, external fonts, API or database.

## Edit and test

Each `site/variants/NN/` folder contains a standalone page, its manifest and desktop and mobile PNGs. Edit that page directly. Edit its manifest and run `node catalog.mjs --write`. See [research and taxonomy](RESEARCH.md) for scope and verification requirements. The generated catalog works offline without requesting JSON.

Run `node check.mjs` to verify the inventory and local assets. For browser checks, follow [the design guide](DESIGN.md). The static publishing directory is `site` on `main`. A host can run `node check.mjs` from the repository root before publishing.

## Project context

Albert’s [portfolio](https://albertkho.com/) identifies the work and collaborators. The [Bitcoin course project](https://github.com/albertkho528/btc-risk-return-predictability) reports team research and simulated backtests. [Market Lab](https://marketlabcity.albertkho.com/) uses fictional scenarios. The examples are design studies. No package constitutes a quote or a client engagement.

## Scope and local state

The original portfolio occupies 01–20. IDs 21–40 explore commercial tasks, 41–60 cover learning and public information, 61–80 explore narrative and visual interactions, and 81–100 cover applications. IDs from 101 are reserved for sector collections. The gallery only counts entries that are present.

These examples use shared components and some shared task structures. For example, the visual studies introduce an interactive object, provide a guide and turn choices into an exportable record. Compare the subject, layout and result before choosing a direction. Distinct sites do not imply unique software engines.

Most demo data resets on reload. Portfolio journeys and the hospitality demos can use tab storage, and the habit tracker saves local checkmarks and routine labels. Use fictional details. A link opens a view, not a copy of a personal session. Finish any required selections before opening a confirmation screen. To clear saved data, use the browser’s site-data controls.

Edit the gallery homepage in `gallery.template.html`. Regenerate with `node catalog.mjs --write` after changing manifests, the template, CSS or gallery JavaScript. This refreshes the static directory and versions the three assets together.
