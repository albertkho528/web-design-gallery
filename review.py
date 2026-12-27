"""Run with python review.py [01 02 ...] from a checkout with Playwright Chromium."""
import argparse
import functools
import http.server
import json
from pathlib import Path
import threading
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent / "site"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            # A quick navigation can cancel speculative thumbnail downloads.
            pass

    def log_message(self, *_):
        pass


def test_routes(browser, origin, manifests):
    errors = []
    page = browser.new_page(reduced_motion="reduce")
    page.set_default_timeout(6000)
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append((r.url, r.status)) if r.status >= 400 else None)

    def intercept(route):
        url = route.request.url
        if url.startswith(origin) and route.request.method == "GET":
            route.continue_()
        else:
            errors.append(("Unexpected request", url))
            route.abort()

    page.route("**/*", intercept)
    for m in manifests:
        key = m["id"]
        folder = f"{origin}variants/{key}/"
        for width in [390, 1440]:
            page.set_viewport_size({"width": width, "height": 880})
            seen = set()
            for i, view in enumerate(m["routes"]):
                if view.get("requiresDraft"):
                    continue  # Reached through the task instead of a standalone link.
                target = view["path"]
                page.goto(folder + target)
                page.wait_for_timeout(100)
                content = " ".join(page.locator("body").inner_text().split())
                if not content or content in seen:
                    errors.append((key, target, width, "Empty or repeated route"))
                seen.add(content)
                if page.evaluate("document.documentElement.scrollWidth > innerWidth"):
                    errors.append((key, target, width, "Overflow"))
                invalid = page.evaluate("""() => [...document.links].filter(a =>
                  !a.getAttribute('href') || a.getAttribute('href')==='#' ||
                  a.origin!==location.origin ||
                  !a.pathname.startsWith(location.pathname.split('/').slice(0,3).join('/')+'/')
                ).map(a => a.href)""")
                if invalid:
                    errors.append((key, target, "Unexpected links", invalid))
                page.keyboard.press("Tab")
                if page.evaluate("document.activeElement===document.body"):
                    errors.append((key, target, width, "No keyboard target"))
                if i == 0 and m["scope"] == "Full website":
                    if not page.locator('footer, [role=contentinfo]').count():
                        errors.append((key, "Missing footer"))
            page.goto(origin + "#design-" + key)
            page.wait_for_selector("#viewer[open]")
            page.locator("#mobile" if width == 390 else "#desktop").click()
            for i, view in enumerate(m["routes"]):
                if view.get("requiresDraft"):
                    continue  # Reached through the task instead of a standalone link.
                if i:
                    page.select_option("#route", value=str(i))
                wanted = folder + view["path"]
                live = page.locator("#viewer iframe").element_handle().content_frame()
                live.wait_for_url(wanted)
                live.locator("body").wait_for()
                if page.evaluate("document.documentElement.scrollWidth > innerWidth"):
                    errors.append((key, "Gallery overflow"))
            page.locator("#viewer button:last-child").click()
            page.wait_for_selector("#viewer", state="hidden")
        print(key, len(m["routes"]), "views at two widths", flush=True)
    page.close()
    if errors:
        raise AssertionError(errors)


def main():
    args = argparse.ArgumentParser()
    args.add_argument("ids", nargs="*")
    args.add_argument("--chromium", help="Optional path to an installed Chromium executable")
    opts = args.parse_args()
    catalog = [json.loads(p.read_text()) for p in sorted((ROOT/"variants").glob("*/manifest.json"))]
    selected = [m for m in catalog if not opts.ids or m["id"] in opts.ids]
    assert selected and set(opts.ids) <= {m["id"] for m in selected}
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(QuietHandler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as api:
            browser = api.chromium.launch(executable_path=opts.chromium)
            test_routes(browser, f"http://127.0.0.1:{server.server_port}/", selected)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
