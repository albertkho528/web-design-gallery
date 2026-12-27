# Albert Kho · Design library

Twenty responsive portfolio studies for choosing a website direction. Filter by style, audience or goal, then open an interactive preview and switch between 390 px and 1440 px. Use **Open tab** for a full-size view. Save favorites, add notes to **Design brief** and download a text copy.

## Run locally

Open `site/index.html` directly, or run `python3 -m http.server 8000 --directory site --bind 127.0.0.1` and visit http://127.0.0.1:8000/. No install or build is needed. In the portable archive, open the top-level `index.html`.

Favorites use browser storage when available. File storage behavior varies by browser. Notes stay in memory until reload. Contact and pricing demos send nothing. The site uses no analytics, external fonts, API or database.

## Edit and test

Each `site/variants/NN/` folder contains a standalone page, its manifest and desktop and mobile PNGs. Edit that page directly. Update the matching entry in `site/catalog.js` when changing the title, rationale, strengths, tradeoffs or filters. The catalog uses short shared filter terms while manifests describe the specific audience and visual direction.

Run `node check.mjs` to verify the inventory and local assets. For browser checks, follow [the design guide](DESIGN.md). The static publishing directory is `site` on `main`. A host can run `node check.mjs` from the repository root before publishing.

## Project context

Albert’s [portfolio](https://albertkho.com/) identifies the work and collaborators. The [Bitcoin course project](https://github.com/albertkho528/btc-risk-return-predictability) reports team research and simulated backtests. [Market Lab](https://marketlabcity.albertkho.com/) uses fictional scenarios. The examples are design studies. No package constitutes a quote or a client engagement.
