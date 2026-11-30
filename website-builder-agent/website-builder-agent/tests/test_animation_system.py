"""Animation system: recipes render safely, designer picks by business, gate catches cheap motion."""
import unittest

from utils import animation_system as A

IT = [{"img": f"img/{k}.webp", "title": f"Yritys {k}", "href": f"#d{k}"} for k in range(5)]
PARAMS = {
    "card_stack": {"items": IT}, "carousel_3d": {"items": IT},
    "word_cascade": {"text": "Rakennamme kylpyhuoneen, joka kestää"},
    "wordmark": {"text": "Kaurivo", "sub": "Verkkosivut"},
    "object_pose": {"img": "img/a.webp", "caption": "Kohde"},
    "frame_story": {"video": "img/a.mp4", "poster": "img/a.jpg", "beats": [{"at": 0.1, "to": 0.4, "text": "Perusta"}, {"at": 0.5, "text": "Valmis"}]},
    "light_shift": {"text": "Valo muuttuu", "colors": ["#101010", "#c8a46a"]},
    "wipe_compare": {"before": "img/b.webp", "after": "img/a.webp"},
}
PAGE = lambda body: f"<style>{A.animation_css()}</style>{body}<script>{A.animation_js()}</script>"


class AnimationTests(unittest.TestCase):
    def test_every_recipe_renders_and_passes_gate(self):
        self.assertEqual(set(PARAMS), set(A.RECIPES))
        for r in A.RECIPES:
            with self.subTest(r=r):
                html = A.build_scene(r, PARAMS[r])
                self.assertIn(f'data-scene="{r}"', html)
                self.assertEqual(A.check_animation(PAGE(html)), [])

    def test_frame_sequence_mode(self):
        html = A.build_scene("frame_story", {"frames": "img/f/{n}.webp", "count": 40,
                                             "beats": [{"at": 0, "text": "A"}, {"at": .5, "text": "B"}]})
        self.assertIn('<canvas', html)
        self.assertIn('data-frames="img/f/{n}.webp"', html)
        self.assertEqual(A.check_animation(PAGE(html)), [])
        with self.assertRaises(ValueError):
            A.build_scene("frame_story", {"frames": "img/f.webp", "count": 40, "beats": [{"at": 0, "text": "A"}, {"at": .5, "text": "B"}]})

    def test_escapes_and_rejects_bad_urls(self):
        html = A.build_scene("word_cascade", {"text": "<script>x</script> hei"})
        self.assertNotIn("<script>x", html)
        with self.assertRaises(ValueError):
            A.build_scene("object_pose", {"img": "javascript:alert(1)"})
        with self.assertRaises(ValueError):
            A.build_scene("card_stack", {"items": IT[:2]})
        with self.assertRaises(ValueError):
            A.build_scene("nope", {})

    def test_designer_picks_from_business(self):
        plan = A.design_animation({"industry": "kylpyhuoneremontti", "has_before_after": True})
        self.assertEqual([s["recipe"] for s in plan][:2], ["frame_story", "wipe_compare"])
        studio = A.design_animation({"industry": "web studio", "project_count": 6})
        self.assertEqual(studio[0]["recipe"], "carousel_3d")
        plan = A.design_animation({})
        self.assertTrue(2 <= len(plan) + 1 and all(s["why"] for s in plan))
        for p in (A.design_animation({"industry": "rakennus", "has_product_image": True, "has_before_after": True, "project_count": 9}),):
            recipes = [s["recipe"] for s in p]
            self.assertLessEqual(len(recipes), 3)
            self.assertTrue(all(a != b for a, b in zip(recipes, recipes[1:])))

    def test_gate_catches_cheap_motion(self):
        bad = ('<section data-scene="x"></section><style>.a{transition:width .3s}</style>'
               "<script>setInterval(f,10);addEventListener('scroll',f)</script>"
               '<video data-scrub src="a.mp4"></video>')
        found = " ".join(A.check_animation(bad))
        for needle in ("reduced-motion", "setInterval", "passive", "--p", "layout properties", "muted", "poster"):
            self.assertIn(needle, found)
        self.assertEqual(A.check_animation("<p>no scenes</p>"), [])


if __name__ == "__main__":
    unittest.main()
