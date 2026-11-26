"""Shared fixtures for the Kelinciku end-to-end tests.

The app loads React, ReactDOM and jsPDF from cdnjs. Tests serve those files from
node_modules instead, so they run offline and always use the pinned versions.
"""
import os
import pathlib
import subprocess

import pytest
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP = ROOT / "dist" / "index.html"
LIB = ROOT / "node_modules"
CDN_FILES = {
    "react.production.min.js": LIB / "react/umd/react.production.min.js",
    "react-dom.production.min.js": LIB / "react-dom/umd/react-dom.production.min.js",
    "jspdf.umd.min.js": LIB / "jspdf/dist/jspdf.umd.min.js",
}
PHONE = {"width": 390, "height": 844}
DESKTOP = {"width": 1280, "height": 900}


def _route(route):
    for name, path in CDN_FILES.items():
        if route.request.url.endswith(name):
            return route.fulfill(path=str(path), content_type="application/javascript")
    return route.abort()


@pytest.fixture(scope="session")
def browser():
    if not APP.exists():
        raise RuntimeError("dist/index.html is missing. Run `npm run build` first.")
    with sync_playwright() as pw:
        exe = os.environ.get("CHROME_PATH")
        b = pw.chromium.launch(executable_path=exe, args=["--no-sandbox"]) if exe else pw.chromium.launch()
        yield b
        b.close()


class App:
    """A fresh app page with its own storage, plus collected JavaScript errors."""

    def __init__(self, browser, hash_="", phone=False):
        size = PHONE if phone else DESKTOP
        self.ctx = browser.new_context(viewport=size, accept_downloads=True, is_mobile=phone, has_touch=phone)
        self.page = self.ctx.new_page()
        self.errors = []
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))
        self.page.on("console", lambda m: self.errors.append(m.text) if m.type == "error" and "ERR_" not in m.text else None)
        self.page.route("https://cdnjs.cloudflare.com/**", _route)
        self.page.route("https://fonts.googleapis.com/**", lambda r: r.abort())
        self.page.goto(APP.as_uri() + ("#" + hash_ if hash_ else ""))
        self.page.wait_for_selector(".demo-bar")

    def switch(self, name):
        """Use the demo account switcher, e.g. switch("Ibu Ratna")."""
        self.page.locator(".acct-btn").click()
        self.page.get_by_role("menuitem", name=name).click()
        self.page.wait_for_timeout(200)

    def main_text(self):
        return self.page.inner_text("main")

    def close(self):
        self.ctx.close()


@pytest.fixture
def app(browser):
    opened = []

    def make(hash_="", phone=False):
        a = App(browser, hash_, phone)
        opened.append(a)
        return a

    yield make
    for a in opened:
        assert not a.errors, f"JavaScript errors: {a.errors}"
        a.close()


def pdf_text(path):
    """Extract PDF text with pdftotext when available, otherwise pypdf."""
    try:
        return subprocess.run(["pdftotext", "-layout", str(path), "-"], capture_output=True, text=True, check=True).stdout
    except (FileNotFoundError, subprocess.CalledProcessError):
        from pypdf import PdfReader
        return "\n".join(p.extract_text() or "" for p in PdfReader(str(path)).pages)
