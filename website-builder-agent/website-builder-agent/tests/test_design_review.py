import tempfile
import unittest
from pathlib import Path

from utils import design_review as dr

META = '<meta name="kaurivo-palette" content="mood: calm; scene: lake at dusk; ground: #0b1f2a; accent: #e8a33d">'


def sec(cls, pad, words, media=False, tag="SECTION", tall=False):
    return {"cls": cls, "tag": tag, "pad": pad, "words": words, "media": media, "tall": tall}


class DesignReviewTests(unittest.TestCase):
    def test_cramped_and_wordy_sections_block(self):
        issues, _ = dr.density_issues([sec("hero", 120, 20, True), sec("about", 24, 60), sec("long", 120, 200)],
                                      desktop=True, where="desktop")
        self.assertEqual(len(issues), 2)
        self.assertIn("cramped", issues[0])
        self.assertIn("200 words", issues[1])

    def test_calm_page_passes_and_text_streak_is_flagged(self):
        calm = [sec("hero", 120, 12, True), sec("a", 120, 40, True), sec("b", 120, 40)]
        self.assertEqual(dr.density_issues(calm, desktop=True), ([], []))
        _, flags = dr.density_issues([sec("a", 120, 40), sec("b", 120, 40), sec("c", 120, 40)], desktop=True)
        self.assertEqual(flags[0]["category"], "text_only_streak")

    def test_static_first_view_blocks(self):
        self.assertTrue(dr.motion_issues({"animations": 0, "videos": 0, "canvases": 0}))
        self.assertEqual(dr.motion_issues({"animations": 2, "videos": 0, "canvases": 0}), [])

    def test_mostly_static_sections_are_flagged(self):
        self.assertTrue(dr.motion_flags([3, 0, 0, 0]))
        self.assertEqual(dr.motion_flags([3, 1, 0, 2]), [])
        self.assertEqual(dr.motion_flags([0, 0]), [])

    def test_palette_needs_reasoning_and_flags_cream(self):
        self.assertTrue(dr.palette_issues("rgb(11, 31, 42)", (0.7, 0.15, 70), "<html></html>")[0])
        issues, flags = dr.palette_issues("rgb(245, 237, 231)", (0.6, 0.15, 10), META)
        self.assertEqual(issues, [])
        self.assertEqual(flags[0]["category"], "cream_ground")
        self.assertTrue(dr.palette_issues("rgb(0, 0, 0)", None, '<meta name="kaurivo-palette" content="x">')[0])

    def test_motion_script_sees_a_css_animation_and_a_static_page(self):
        try:
            from playwright.sync_api import sync_playwright
            pw = sync_playwright().start()
            browser = pw.chromium.launch(headless=True)
        except Exception:
            self.skipTest("Playwright/Chromium not available")
        pages = {"moving": "<style>@keyframes z{to{transform:scale(1.1)}}img{animation:z 20s linear infinite}</style>"
                           "<img alt='' width=200 height=100 src='data:image/gif;base64,R0lGODlhAQABAAAAACw='>",
                 "static": "<h1>Hei</h1>"}
        try:
            with tempfile.TemporaryDirectory() as root:
                got = {}
                for name, html in pages.items():
                    f = Path(root, name + ".html")
                    f.write_text("<!doctype html><title>t</title><body>" + html, encoding="utf-8")
                    page = browser.new_page()
                    page.goto(f.as_uri())
                    got[name] = page.evaluate(dr.MOTION_SCRIPT)
        finally:
            browser.close(); pw.stop()
        self.assertEqual(dr.motion_issues(got["moving"]), [])
        self.assertTrue(dr.motion_issues(got["static"]))


if __name__ == "__main__":
    unittest.main()
