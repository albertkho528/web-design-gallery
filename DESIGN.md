# Design review

- Give each direction a distinct reading order, navigation model, visual hierarchy and interaction. Use the same project facts across directions.
- Keep team results in the plural. State the return model inputs, test window and benchmark. Distinguish volatility forecasts from strategy outcomes and label fictional lending assumptions.
- Credit INTI Kepri infrastructure and CMS to Vincent Yongky Pratama. Keep storefronts, prices and enquiries visibly illustrative.
- Use original local assets and relative paths. Keep each folder independently usable without network access. Never embed credentials, personal records or tracking.
- Use semantic controls, visible keyboard focus and adequate contrast. Respect reduced motion. Avoid scroll traps and horizontal page overflow.
- Test at 320, 390, 820 and 1440 px. Open every preview through the gallery and directly. Try keyboard activation, Escape, project navigation and demo completion. Check console output, links and requests.
- Refresh desktop.png and mobile.png after changes. Verify the preview toggle, filters, shortlist after reload and downloaded text. Confirm that removing a favorite updates the shortlist.

## Reviewing a batch

Run `node catalog.mjs --write` after editing manifests. Then run `node check.mjs` to validate the generated inventory and the verification ledger for each full site. The check requires four distinct routes, an interior image and recorded results for both widths.

With Python Playwright and Chromium installed, run `python review.py 01 02` for selected IDs or `python review.py` for all. Use `--chromium /path/to/chromium` for a system browser. The script serves local files on loopback, blocks nonlocal requests, checks routes directly and through the preview, and reports empty or repeated pages, layout overflow, console errors and broken local loads. It does not evaluate the quality of the content or complete a site's business process.

Separately follow each primary task from its entry point to its local result at both widths, including an invalid or empty state where applicable. Test the Back button, visible focus, error recovery, mobile navigation, reduced motion and a direct link to an interior. Record observations in the site ledger only after the task works. Original concepts remain labeled until they pass the complete review.

For a session-dependent summary set `requiresDraft` on the route. Reach the screen from its planner during the task test. The general browser sweep skips routes marked this way. A fresh URL must return to the planner or explain how to start.

Preserve the gallery's `_headers` file on Cloudflare Pages. The gallery asks proxies to pass through its HTML unchanged so that browsers only load the local application scripts. See [Cloudflare’s Web Analytics FAQ](https://developers.cloudflare.com/web-analytics/faq/). Check the response headers and console on the public hostname after publishing.
