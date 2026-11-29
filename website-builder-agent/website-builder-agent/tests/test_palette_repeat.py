import tempfile
import unittest
from pathlib import Path

from utils.color_system import COLOR_BRIEF, same_palette, site_accent
from utils.design_distinctness import assert_unique_against_output


def page(accent, word):
    return (f"<html><head><style>:root{{--ground:#ffffff;--ink:#111111;--accent:{accent}}}</style></head>"
            f"<body><main><section><h1>{word}</h1></section></main></body></html>")


class PaletteRepeatTests(unittest.TestCase):
    def test_accent_is_the_most_chromatic_colour(self):
        L, C, H = site_accent(":root{--a:#ffffff;--b:#1c24c4;--c:#777777}")
        self.assertGreater(C, 0.2)
        self.assertTrue(260 < H < 275)

    def test_close_hues_are_the_same_palette_far_hues_are_not(self):
        cobalt, navy, moss = (site_accent(x) for x in ("#1c24c4", "#2330c8", "#5b7a3a"))
        self.assertTrue(same_palette(cobalt, navy))
        self.assertFalse(same_palette(cobalt, moss))
        self.assertFalse(same_palette(None, cobalt))

    def test_gate_blocks_reused_accent_for_another_client(self):
        with tempfile.TemporaryDirectory() as root:
            other = Path(root, "kahvila")
            other.mkdir()
            other.joinpath("index.html").write_text(page("#1c24c4", "Kahvila"), encoding="utf-8")
            with self.assertRaisesRegex(RuntimeError, "Repeated brand palette"):
                assert_unique_against_output(page("#2330c8", "Sauna"), "sauna", root)
            assert_unique_against_output(page("#b5562a", "Sauna"), "sauna", root)
            assert_unique_against_output(page("#1c24c4", "Kahvila v2"), "kahvila", root)

    def test_brief_carries_mood_method_and_banned_pairs(self):
        for words in ("MOOD WORD", "editorial white x cobalt", "warm off-white x terracotta", "Never reuse another client"):
            self.assertIn(words, COLOR_BRIEF)


if __name__ == "__main__":
    unittest.main()
