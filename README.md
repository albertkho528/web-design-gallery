# Albert Kho · Design library

Responsive website studies for choosing a website direction. Search, filter by purpose, layout or interaction, compare up to three studies, then open an interactive preview and switch between 390 px and 1440 px. Use **Open tab** for a full-size view. Use **Interiors** to see verified inner pages when available. Save favorites, add notes to **Design brief** and download a text copy.

## Run locally

Open `site/index.html` directly, or run `python3 -m http.server 8000 --directory site --bind 127.0.0.1` and visit http://127.0.0.1:8000/. No install or build is needed. In the portable archive, open the top-level `index.html`.

Favorites use browser storage when available. File storage behavior varies by browser. Notes stay in memory until reload. Contact and pricing demos send nothing. The site uses no analytics, external fonts, API or database.

## Edit and test

Each `site/variants/NN/` folder contains a standalone page, its manifest and desktop and mobile PNGs. Edit that page directly. Edit its manifest and run `node catalog.mjs --write`. See [research and taxonomy](RESEARCH.md) for scope and verification requirements. The generated catalog works offline without requesting JSON.

Run `node check.mjs` to verify the inventory and local assets. For browser checks, follow [the design guide](DESIGN.md). The static publishing directory is `site` on `main`. A host can run `node check.mjs` from the repository root before publishing.

## Project context

Albert’s [portfolio](https://albertkho.com/) identifies the work and collaborators. The [Bitcoin course project](https://github.com/albertkho528/btc-risk-return-predictability) reports team research and simulated backtests. [Market Lab](https://marketlabcity.albertkho.com/) uses fictional scenarios. The examples are design studies. No package constitutes a quote or a client engagement.
