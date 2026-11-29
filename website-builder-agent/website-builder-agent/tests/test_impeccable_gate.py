import tempfile
import unittest
from pathlib import Path

from utils.impeccable_gate import BUNDLE, run_scan, split_findings

SCAN = [
    {"tag": "H2", "cls": "hs-head", "findings": [{"type": "unbalanced-heading", "detail": "last of 3 lines is 27%"}]},
    {"tag": "BODY", "cls": "", "findings": [{"type": "overused-font", "detail": "inter 64%"}]},
    {"tag": "BODY", "cls": "", "findings": [{"type": "overused-font", "detail": "inter 64%"}]},
]


class ImpeccableGateTests(unittest.TestCase):
    def test_blocking_and_advisory_are_split_and_deduplicated(self):
        issues, flags = split_findings(SCAN, where="mobile")
        self.assertEqual(len(issues), 1)
        self.assertIn("mobile: impeccable unbalanced-heading on h2.hs-head", issues[0])
        self.assertEqual([f["type"] for f in flags], ["overused-font"])

    def test_empty_scan_is_clean(self):
        self.assertEqual(split_findings(None), ([], []))

    def test_bundle_is_vendored_with_licence(self):
        self.assertTrue(BUNDLE.is_file())
        self.assertIn("Apache", (BUNDLE.parent / "LICENSE").read_text(encoding="utf-8"))

    def test_real_detector_finds_a_skipped_heading(self):
        try:
            from playwright.sync_api import sync_playwright
            pw = sync_playwright().start()
            browser = pw.chromium.launch(headless=True)
        except Exception:
            self.skipTest("Playwright/Chromium not available")
        try:
            with tempfile.TemporaryDirectory() as root:
                page_file = Path(root, "p.html")
                page_file.write_text("<!doctype html><title>t</title><body><h1>Hei maailma</h1>"
                                     "<h3>Alaotsikko</h3><p>teksti</p></body>", encoding="utf-8")
                page = browser.new_page(viewport={"width": 1000, "height": 700})
                page.goto(page_file.as_uri())
                issues, _ = split_findings(run_scan(page))
        finally:
            browser.close(); pw.stop()
        self.assertTrue(any("skipped-heading" in i for i in issues), issues)

    def test_scroll_revealed_text_is_not_flagged_as_low_contrast(self):
        try:
            from playwright.sync_api import sync_playwright
            pw = sync_playwright().start()
            browser = pw.chromium.launch(headless=True)
        except Exception:
            self.skipTest("Playwright/Chromium not available")
        html = ("<!doctype html><title>t</title><body style='background:#0b0b0d;color:#fff;margin:0'>"
                "<h1>Hei</h1><div style='height:3000px'></div><h2 id=r style='opacity:.1;transition:none'>Paljastuu</h2>"
                "<script>new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting)x.target.style.opacity=1}))"
                ".observe(document.getElementById('r'))</script></body>")
        try:
            with tempfile.TemporaryDirectory() as root:
                page_file = Path(root, "p.html")
                page_file.write_text(html, encoding="utf-8")
                page = browser.new_page(viewport={"width": 1000, "height": 700})
                page.goto(page_file.as_uri())
                issues, _ = split_findings(run_scan(page))
        finally:
            browser.close(); pw.stop()
        self.assertFalse(any("low-contrast" in i for i in issues), issues)


if __name__ == "__main__":
    unittest.main()
