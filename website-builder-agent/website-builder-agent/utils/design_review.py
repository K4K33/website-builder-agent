"""Owner's quality floor, measured: calm spacing, copy only where it matters, a hero that moves, a reasoned palette.

Owner (30.11.2026): pages feel cheap when text and spacing are tight everywhere; quality sites put words only
where they matter and use space well; the opening should move by itself; colours must follow colour theory.
Everything here runs on the rendered page. `issues` go to the repair loop, `flags` to visual review.
"""
from __future__ import annotations

from utils.color_system import rgb_to_oklch

MIN_SECTIONS = 3          # fewer top-level sections is a fixture or a one-screen page, not a site
MIN_PAD_DESKTOP = 64      # px above/below a section that carries copy
MAX_WORDS_SECTION = 120   # one idea per section; more copy belongs on its own page
MAX_WORDS_HERO = 45
TEXT_ONLY_STREAK = 3

DENSITY_SCRIPT = """() => {
  const root = document.querySelector('main') || document.body;
  const secs = [...root.children].filter(e => /^(SECTION|ARTICLE|DIV|HEADER|FOOTER)$/.test(e.tagName)
    && e.getBoundingClientRect().height > 80 && getComputedStyle(e).display !== 'none');
  return secs.map(e => { const r = e.getBoundingClientRect(); let top = Infinity, bottom = -Infinity;
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) { if (!n.textContent.trim()) continue;
      const pe = n.parentElement, cs = getComputedStyle(pe);
      if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) < 0.05) continue;
      const g = document.createRange(); g.selectNodeContents(n); const t = g.getBoundingClientRect();
      if (!t.width) continue; top = Math.min(top, t.top); bottom = Math.max(bottom, t.bottom); }
    return {cls: (e.id || String(e.className).split(' ')[0] || e.tagName).slice(0, 40), tag: e.tagName,
      pad: top === Infinity ? 999 : Math.min(top - r.top, r.bottom - bottom),
      tall: r.height > innerHeight * 1.6,
      words: (e.innerText || '').trim().split(/\\s+/).filter(Boolean).length,
      media: !!e.querySelector('img,video,svg,canvas,picture,iframe') || /url\\(/.test(getComputedStyle(e).backgroundImage)}; });
}"""

SECTION_MOTION_SCRIPT = """() => {
  const root = document.querySelector('main') || document.body;
  const secs = [...root.children].filter(e => /^(SECTION|ARTICLE|DIV)$/.test(e.tagName) && e.getBoundingClientRect().height > 80);
  const anims = document.getAnimations();
  return secs.map(e => anims.filter(a => a.effect && a.effect.target && e.contains(a.effect.target)).length
    + e.querySelectorAll('video,canvas,[data-parallax],[data-drift]').length);
}"""

MOTION_SCRIPT = """() => {
  const inView = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };
  const anims = document.getAnimations().filter(a => (a.playState === 'running' || a.playState === 'finished') && a.effect && a.effect.target
    && inView(a.effect.target));
  const vids = [...document.querySelectorAll('video')].filter(v => !v.paused && inView(v));
  const cvs = [...document.querySelectorAll('canvas')].filter(inView);
  return {animations: anims.length, videos: vids.length, canvases: cvs.length};
}"""


def density_issues(sections, *, desktop: bool, where: str = "") -> tuple[list[str], list[dict]]:
    issues, flags = [], []
    pre = f"{where}: " if where else ""
    for i, s in enumerate(sections):
        if s["tag"] in ("HEADER", "FOOTER"):
            continue
        if s.get("tall"):  # pinned scroll stages pace their copy over the scroll length
            continue
        if desktop and s["words"] >= 25 and s["pad"] < MIN_PAD_DESKTOP:
            issues.append(f"{pre}section '{s['cls']}' is cramped: {s['pad']:.0f}px vertical padding with "
                          f"{s['words']} words; give copy sections at least {MIN_PAD_DESKTOP}px (use the 96-200px rhythm)")
        if i == 0 and s["words"] > MAX_WORDS_HERO:
            flags.append({"category": "hero_copy_heavy", "viewport": where,
                          "note": f"hero has {s['words']} words (limit {MAX_WORDS_HERO})"})
        elif i and s["words"] > MAX_WORDS_SECTION:
            issues.append(f"{pre}section '{s['cls']}' carries {s['words']} words (limit {MAX_WORDS_SECTION}); keep words "
                          "for the places that matter and let image, product, proof or whitespace carry the rest")
    run = 0
    for s in sections:
        run = run + 1 if (not s["media"] and s["words"] >= 30 and s["tag"] not in ("HEADER", "FOOTER")) else 0
        if run == TEXT_ONLY_STREAK:
            flags.append({"category": "text_only_streak", "viewport": where,
                          "note": f"{TEXT_ONLY_STREAK} text-only sections in a row near '{s['cls']}'; break with a visual moment"})
    return issues, flags


def motion_flags(sections_motion, *, where: str = "") -> list[dict]:
    """sections_motion: per top-level section, number of running/finished animations or moving layers."""
    if len(sections_motion) >= MIN_SECTIONS and sum(1 for n in sections_motion if n) * 2 < len(sections_motion):
        return [{"category": "few_moving_sections", "viewport": where,
                 "note": "fewer than half of the sections carry a moving layer; add drifting imagery, a pinned scene or a reveal"}]
    return []


def motion_issues(motion, *, where: str = "") -> list[str]:
    if motion and (motion["animations"] or motion["videos"] or motion["canvases"]):
        return []
    return [f"{where}: the first view is static; the opening must move by itself on load (slow photographic push-in, "
            "line-by-line headline reveal, slat or clip-path reveal, looping footage or a canvas scene), "
            "one authored moment, gentler under prefers-reduced-motion"]


def palette_issues(body_bg: str | None, accent, html: str) -> tuple[list[str], list[dict]]:
    """The palette must be reasoned (mood + scene noted in a meta tag) and not a timid beige default."""
    issues, flags = [], []
    low = html.lower()
    if 'name="kaurivo-palette"' not in low and "name='kaurivo-palette'" not in low:
        issues.append('missing <meta name="kaurivo-palette" content="mood: <one word>; scene: <object the colours '
                      'come from>; ground: #hex; accent: #hex"> - choose the palette by COLOUR THEORY before layout')
    else:
        note = low.split("kaurivo-palette", 1)[1][:300]
        if "mood" not in note or "scene" not in note:
            issues.append('kaurivo-palette meta must name the mood and the scene the colours come from')
    if body_bg:
        try:
            r, g, b = [int(float(x)) for x in body_bg[body_bg.index("(") + 1:body_bg.index(")")].split(",")[:3]]
            L, C, H = rgb_to_oklch((r, g, b))
            if L > 0.9 and 0.008 < C < 0.05 and 30 < H < 100:
                flags.append({"category": "cream_ground", "viewport": "",
                              "note": "cream/beige page ground is the AI default; keep only for a mood that needs it"})
        except (ValueError, IndexError):
            pass
    if accent is None or accent[1] < 0.06:
        flags.append({"category": "timid_accent", "viewport": "",
                      "note": "no confident accent colour (chroma under .08): use one clear primary"})
    return issues, flags
