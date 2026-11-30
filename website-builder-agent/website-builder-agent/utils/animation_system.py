"""Kaurivo animation system: designer (what to move) + builder (how to move it).

Learned from the owner's reference videos (docs/KAURIVO_ANIMATION_PRINCIPLES.md):
one scroll position drives everything. A tall scene holds a sticky stage; the
runtime turns scroll into a smoothed progress `--p` (0..1); each recipe is a
pure CSS function of `--p`, so many different animations share one engine and
one set of guarantees (transform/opacity only, lerp-smoothed, reduced-motion
layout, no timers, no inner scrolling).

designer: design_animation(profile) -> storyboard (recipes + reasons)
builder:  build_scene(recipe, params) -> html;  animation_css() / animation_js()
gate:     check_animation(html) -> list of problems (empty = passes)
"""
from __future__ import annotations

import re
from html import escape

RECIPES = ("shatter_swap", "card_stack", "carousel_3d", "frame_story", "wordmark", "object_pose",
           "light_shift", "word_cascade", "wipe_compare")

ANIMATION_BRIEF = """ANIMATION DESIGN (utils.animation_system; principles from the owner's reference videos):
- ONE dominant motion per scene, driven by scroll position, not by timers. The visitor's scroll IS the playhead:
  a 300-500vh scene holds a sticky stage and progress 0..1 decides everything inside it.
- The motion tells the business's own story: process (plot -> frame -> finished), product posed by scroll,
  the work itself passing through (front pages as a pinned stack, projects on a rotating ring), or a change
  (before/after wipe, palette moving with the mood). Never decoration that tells nothing.
- Pick a recipe from the business, not from taste: frame_story (scrubbed process video/frames with a short
  word per beat), card_stack (pinned stack of real pages/projects), carousel_3d (ring of items turning),
  object_pose (one object moves/rotates/scales between poses), wordmark (giant name that resolves),
  light_shift (background colour follows the beats), word_cascade (a statement revealed word by word),
  wipe_compare (before/after).
- Smooth: progress is lerped (about .12 per frame), only transform and opacity move, scenes never scroll
  internally, a direct click still works on whatever is shown. Overlay words are 1-3 words, set large.
- Rhythm: 2-3 scenes per page, no two identical recipes in a row, quiet static sections between them.
- Research first: for a trade, search how the work really goes (process_research_queries / research_process), extract
  the steps (STEP_EXTRACTION_PROMPT), keep only the 3-5 most VISIBLE, concrete ones (pick_visible_steps: tools, materials,
  matter changing; drop planning, measuring, curing, paperwork) and show them large and detailed with storyboard_from_steps:
  one still or clip per step from the SAME camera and room, alternating wide shot and close detail.
- Always: prefers-reduced-motion shows the same content as a static layout; videos are muted, playsinline,
  have a poster and a pause control when they loop; keyframe-dense video (ffmpeg -g 1) for scrubbing."""

_URL = re.compile(r"(https://|#|/|\./|[A-Za-z0-9_\-]+/|[A-Za-z0-9_\-]+\.)[^\s\"'<>]*")
_COLOR = re.compile(r"#[0-9a-fA-F]{6}")
_NUM = re.compile(r"-?\d{1,3}(\.\d{1,2})?(vw|vh|%|deg|px)?")


def _t(v, limit=200) -> str:
    text = " ".join(str(v or "").split())
    if not text:
        raise ValueError("empty text")
    return escape(text[:limit], quote=True)


def _u(v) -> str:
    url = str(v or "").strip()
    if not _URL.fullmatch(url) or url.lower().startswith(("javascript:", "data:")):
        raise ValueError("unsafe or missing url")
    return escape(url, quote=True)


def _n(v, default="0") -> str:
    s = str(v if v is not None else default)
    if not _NUM.fullmatch(s):
        raise ValueError(f"bad number {s!r}")
    return s


def _scene(recipe: str, inner: str, *, vh: int, label: str, css_vars: str = "") -> str:
    return (f'<section class="sc sc-{recipe}" data-scene="{recipe}" style="--vh:{int(vh)};{css_vars}" '
            f'aria-label="{_t(label, 120)}"><div class="sc-stage">{inner}</div></section>')


def _items(items, need=3):
    items = [i for i in (items or []) if i.get("img") and i.get("title")]
    if len(items) < need:
        raise ValueError(f"need at least {need} items with img and title")
    return items[:8]


def _card(i: dict, style: str = "") -> str:
    link = f'<a class="sc-link" href="{_u(i["href"])}" aria-label="{_t(i["title"])}"></a>' if i.get("href") else ""
    return (f'<figure class="sc-card"{style}><img src="{_u(i["img"])}" alt="{_t(i.get("alt") or i["title"])}" '
            f'loading="lazy" decoding="async"><figcaption>{_t(i["title"], 80)}</figcaption>{link}</figure>')


def card_stack(p: dict) -> str:
    items = _items(p.get("items"))
    cards = "".join(_card(i, f' style="--i:{k}"') for k, i in enumerate(items))
    return _scene("card_stack", f'<div class="sc-stack" style="--n:{len(items)}">{cards}</div>',
                  vh=100 + 90 * len(items), label=p.get("label", "Työnäytteet"))


def carousel_3d(p: dict) -> str:
    items = _items(p.get("items"), 4)
    cards = "".join(_card(i, f' style="--i:{k}"') for k, i in enumerate(items))
    return _scene("carousel_3d", f'<div class="sc-ring" style="--n:{len(items)}">{cards}</div>',
                  vh=100 + 70 * len(items), label=p.get("label", "Tekemisemme"))


def word_cascade(p: dict) -> str:
    words = _t(p.get("text"), 220).split()
    spans = "".join(f'<span style="--i:{k}">{w}</span> ' for k, w in enumerate(words))
    return _scene("word_cascade", f'<p class="sc-words" style="--n:{len(words)}">{spans}</p>',
                  vh=100 + 14 * len(words), label=p.get("label", "Lupaus"))


def wordmark(p: dict) -> str:
    sub = f'<p class="sc-sub">{_t(p["sub"], 140)}</p>' if p.get("sub") else ""
    return _scene("wordmark", f'<div class="sc-mark" aria-hidden="true">{_t(p.get("text"), 24)}</div>'
                  f'<h2 class="sr">{_t(p.get("text"), 24)}</h2>{sub}', vh=220, label=p.get("label", "Nimi"))


def object_pose(p: dict) -> str:
    poses = {k: _n(p.get(k, d)) for k, d in (("x0", "-30vw"), ("x1", "20vw"), ("r0", "-18deg"),
                                               ("r1", "12deg"), ("s0", "0.8"), ("s1", "1.15"))}
    style = ";".join(f"--{k}:{v}" for k, v in poses.items())
    caption = f'<p class="sc-cap">{_t(p["caption"], 120)}</p>' if p.get("caption") else ""
    return _scene("object_pose", f'<img class="sc-obj" style="{style}" src="{_u(p.get("img"))}" '
                  f'alt="{_t(p.get("alt") or "Kohde")}" decoding="async">{caption}', vh=260, label=p.get("label", "Kohde"))


def frame_story(p: dict) -> str:
    beats = p.get("beats") or []
    if len(beats) < 2:
        raise ValueError("frame_story needs at least 2 beats")
    spans = "".join(f'<span class="sc-beat" style="--a:{_n(b.get("at"))};--b:{_n(b.get("to", 1))}">{_t(b["text"], 40)}</span>'
                    for b in beats[:8])
    if p.get("frames"):  # image sequence: no seeking, smooth on every device
        pattern = str(p["frames"])
        if "{n}" not in pattern:
            raise ValueError("frames needs {n} in the pattern")
        w, h, cnt = int(p.get("width", 960)), int(p.get("height", 540)), int(p.get("count", 0))
        if cnt < 2:
            raise ValueError("frames needs count >= 2")
        _u(pattern.replace("{n}", "001"))  # validates the url shape
        video = (f'<canvas class="sc-scrub" data-frames="{escape(pattern, quote=True)}" data-count="{cnt}" '
                 f'width="{w}" height="{h}" role="img" aria-label="{_t(p.get("label", "Työn vaiheet"), 120)}"></canvas>')
    else:
        video = (f'<video class="sc-scrub" data-scrub src="{_u(p.get("video"))}" poster="{_u(p.get("poster"))}" '
                 f'muted playsinline preload="auto" tabindex="-1" aria-hidden="true"></video>')
    return _scene("frame_story", video + f'<div class="sc-beats" aria-live="off">{spans}</div>',
                  vh=360, label=p.get("label", "Työn vaiheet"))


def light_shift(p: dict) -> str:
    stops = [c for c in (p.get("colors") or []) if _COLOR.fullmatch(str(c))]
    if len(stops) < 2:
        raise ValueError("light_shift needs at least 2 #rrggbb colors")
    style = f"--c0:{stops[0]};--c1:{stops[1]};--c2:{stops[2] if len(stops) > 2 else stops[1]}"
    return _scene("light_shift", f'<h2 class="sc-line">{_t(p.get("text"), 120)}</h2>', vh=240,
                  label=p.get("label", "Tunnelma"), css_vars=style)


def wipe_compare(p: dict) -> str:
    imgs = "".join(f'<img class="sc-{k}" src="{_u(p.get(k))}" alt="{_t(p.get(k + "_alt") or k)}" decoding="async">'
                   for k in ("before", "after"))
    return _scene("wipe_compare", f'<div class="sc-wipe">{imgs}</div>', vh=240, label=p.get("label", "Ennen ja jälkeen"))


def _rnd(i: int, salt: int) -> float:
    return ((i * 2654435761 + salt * 40503) % 1000) / 1000  # deterministic: same page, same fall


def shatter_swap(p: dict) -> str:
    """The old image breaks into tiles that fall away over bare concrete; the new image (same camera) is then
    laid tile by tile, floor first. Both images must share one camera angle and room."""
    cols, rows = int(p.get("cols", 8)), int(p.get("rows", 5))
    if not (3 <= cols <= 12 and 3 <= rows <= 8):
        raise ValueError("cols 3-12 and rows 3-8")
    before, after = _u(p.get("before")), _u(p.get("after"))
    tiles = []
    for r in range(rows):
        for c in range(cols):
            i = r * cols + c
            d = round((r / (rows - 1)) * .7 + _rnd(i, 1) * .3, 3)          # top falls first
            e = round((1 - r / (rows - 1)) * .8 + _rnd(i, 2) * .2, 3)      # floor is laid first
            dx, dy, rot = round((_rnd(i, 3) - .5) * 30), round(_rnd(i, 4) * 10 - 5), round((_rnd(i, 5) - .5) * 70)
            pos = f"--c:{c};--r:{r}"
            tiles.append(f'<i class="sc-t n" style="{pos};--e:{e}"></i>')
            tiles.append(f'<i class="sc-t o" style="{pos};--d:{d};--dx:{dx};--dy:{dy};--rot:{rot}"></i>')
    beats = p.get("beats") or []
    spans = "".join(f'<span class="sc-beat" style="--a:{_n(b.get("at"))};--b:{_n(b.get("to", 1))}">{_t(b["text"], 40)}</span>'
                    for b in beats[:8])
    inner = (f'<div class="sc-sh" style="--cols:{cols};--rows:{rows};--imo:url({before});--imn:url({after})" role="img" '
             f'aria-label="{_t(p.get("alt") or "Vanha tila puretaan ja uusi rakennetaan samasta kulmasta", 160)}">'
             f'{"".join(tiles)}</div><div class="sc-beats">{spans}</div>')
    return _scene("shatter_swap", inner, vh=420, label=p.get("label", "Purku ja uudelleenrakennus"))


BUILDERS = {"shatter_swap": shatter_swap, "card_stack": card_stack, "carousel_3d": carousel_3d, "frame_story": frame_story,
            "wordmark": wordmark, "object_pose": object_pose, "light_shift": light_shift,
            "word_cascade": word_cascade, "wipe_compare": wipe_compare}


def build_scene(recipe: str, params: dict) -> str:
    if recipe not in BUILDERS:
        raise ValueError(f"unknown recipe {recipe!r}; choose from {RECIPES}")
    return BUILDERS[recipe](params or {})


def animation_css() -> str:
    # every moving property is transform or opacity (wipe_compare uses clip-path, cheap and still compositor-friendly)
    return """.sc{position:relative;height:calc(var(--vh,300)*1vh)}.sc-stage{position:sticky;top:0;height:100vh;overflow:hidden;display:grid;place-items:center}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.sc-stack{position:relative;width:min(92vw,1100px);aspect-ratio:16/10}
.sc-card{position:absolute;inset:0;margin:0;border-radius:14px;overflow:hidden;will-change:transform;
 --k:clamp(0,calc(var(--p)*(var(--n) - 1) - (var(--i) - 1)),1);--d:clamp(0,calc(var(--p)*(var(--n) - 1) - var(--i)),1);
 transform:translate3d(0,calc((1 - var(--k))*105%),0) scale(calc(1 - .06*var(--d)));opacity:1}
.sc-card:first-child{--k:1}.sc-card img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.sc-card figcaption{position:absolute;left:18px;bottom:14px;font:600 14px/1.2 system-ui,sans-serif;color:#fff;text-shadow:0 1px 8px #000a}
.sc-card::after{content:"";position:absolute;inset:0;background:#000;opacity:calc(.5*var(--d));pointer-events:none}
.sc-link{position:absolute;inset:0;z-index:2}
.sc-carousel_3d .sc-stage{perspective:1800px}.sc-ring{position:relative;width:min(24vw,300px);aspect-ratio:4/5;transform-style:preserve-3d}
.sc-ring .sc-card{inset:0;transform:rotateY(calc((var(--i)/var(--n) - var(--p))*360deg)) translateZ(min(30vw,400px));backface-visibility:hidden;opacity:1}
.sc-ring .sc-card::after{opacity:0}
.sc-words{margin:0;max-width:18ch;font:600 clamp(36px,7vw,110px)/1.02 Georgia,serif;text-wrap:balance}
.sc-words span{display:inline-block;opacity:clamp(.12,calc(var(--p)*(var(--n) + 3) - var(--i)),1);transform:translate3d(0,calc((1 - clamp(0,calc(var(--p)*(var(--n) + 3) - var(--i)),1))*.35em),0)}
.sc-mark{font:700 clamp(80px,22vw,380px)/.9 Georgia,serif;letter-spacing:calc((1 - var(--p))*.25em);transform:scale(calc(1.25 - .25*var(--p)));opacity:calc(.15 + .85*var(--p));white-space:nowrap}
.sc-sub{position:absolute;bottom:12vh;margin:0;opacity:clamp(0,calc((var(--p) - .6)*4),1)}
.sc-obj{width:min(46vw,520px);height:auto;transform:translate3d(calc(var(--x0)*(1 - var(--p)) + var(--x1)*var(--p)),0,0) rotate(calc(var(--r0)*(1 - var(--p)) + var(--r1)*var(--p))) scale(calc(var(--s0)*(1 - var(--p)) + var(--s1)*var(--p)))}
.sc-cap{position:absolute;left:6vw;bottom:10vh;margin:0;font:600 clamp(20px,3vw,44px)/1.1 Georgia,serif;opacity:clamp(0,calc((var(--p) - .35)*3),1)}
.sc-scrub{width:min(96vw,1280px);max-height:88vh;height:auto;object-fit:cover;border-radius:12px;background:#000}
.sc-beats{position:absolute;inset:0;pointer-events:none}
.sc-beat{position:absolute;left:6vw;bottom:9vh;font:italic 600 clamp(32px,6vw,96px)/1 Georgia,serif;color:#fff;text-shadow:0 2px 24px #000a;
 opacity:clamp(0,min(calc((var(--p) - var(--a))*12),calc((var(--b) - var(--p))*12)),1);transform:translate3d(0,calc((var(--a) - var(--p))*40vh),0)}
.sc-light_shift,.sc-light_shift .sc-stage{background:color-mix(in srgb,var(--c0) calc((1 - var(--p))*100%),var(--c1))}
.sc-line{margin:0;max-width:16ch;font:600 clamp(36px,7vw,110px)/1.02 Georgia,serif;color:#fff;mix-blend-mode:difference;transform:translate3d(0,calc((.5 - var(--p))*12vh),0)}
.sc-wipe{position:relative;width:min(92vw,1100px);aspect-ratio:16/10}.sc-wipe img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:12px}
.sc-after{clip-path:inset(0 calc((1 - var(--p))*100%) 0 0)}
.sc-sh{position:relative;width:min(94vw,calc(84vh*1.5));aspect-ratio:3/2;overflow:hidden;border-radius:12px;
 background:#8d8a84 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.8' numOctaves='3'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .3 0 0 0 0 .3 0 0 0 .35 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E")}
.sc-t{position:absolute;left:calc(var(--c)*100%/var(--cols));top:calc(var(--r)*100%/var(--rows));width:calc(100%/var(--cols) + .6px);height:calc(100%/var(--rows) + .6px);
 background-size:calc(var(--cols)*100%) calc(var(--rows)*100%);background-position:calc(var(--c)*100%/(var(--cols) - 1)) calc(var(--r)*100%/(var(--rows) - 1));will-change:transform,opacity}
.sc-t.o{background-image:var(--imo);--t:clamp(0,calc((var(--p) - .04)*3.8 - var(--d)*.8),1);
 transform:translate3d(calc(var(--dx)*var(--t)*1vw),calc(var(--dy)*var(--t)*1vh + var(--t)*var(--t)*80vh),0) rotate(calc(var(--rot)*var(--t)*1deg));opacity:calc(1 - clamp(0,calc((var(--t) - .75)*4),1))}
.sc-t.n{background-image:var(--imn);--u:clamp(0,calc((var(--p) - .36)*4.2 - var(--e)*.9),1);
 transform:translate3d(0,calc((1 - var(--u))*34vh),0) scale(calc(.9 + .1*var(--u)));opacity:clamp(0,calc(var(--u)*2.5),1)}
@media (prefers-reduced-motion:reduce){.sc-t.o{display:none}.sc-t.n{transform:none;opacity:1}.sc-sh{aspect-ratio:3/2}.sc{height:auto}.sc-stage{position:relative;height:auto;padding:8vh 0;overflow:visible}
.sc-stack,.sc-ring{display:grid;gap:16px;width:min(92vw,900px);aspect-ratio:auto}.sc-card,.sc-ring .sc-card{position:relative;transform:none;aspect-ratio:16/10}
.sc-card::after{display:none}.sc-words span,.sc-mark,.sc-obj,.sc-beat,.sc-sub,.sc-cap{opacity:1;transform:none;letter-spacing:normal}
.sc-beats{position:static;display:flex;gap:1ch;flex-wrap:wrap}.sc-beat{position:static}.sc-after{clip-path:none}.sc-wipe{display:grid;gap:12px;aspect-ratio:auto}.sc-wipe img{position:static}}
"""


def animation_js() -> str:
    return """(()=>{const S=[...document.querySelectorAll('[data-scene]')];if(!S.length)return;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;if(RM){S.forEach(s=>s.style.setProperty('--p','1'));return}
const st=S.map(el=>({el,p:0,t:0,v:el.querySelector('video[data-scrub]'),busy:false,cv:el.querySelector('canvas[data-frames]'),last:-1}));let run=false;
const paint=o=>{let i=Math.round(o.p*(o.n-1));while(i>=0&&!(o.im[i].complete&&o.im[i].naturalWidth))i--;if(i>=0&&i!==o.last){o.cx.drawImage(o.im[i],0,0,o.cv.width,o.cv.height);o.last=i}};
st.forEach(o=>{if(!o.cv)return;o.n=+o.cv.dataset.count;o.cx=o.cv.getContext('2d');o.im=[];for(let i=0;i<o.n;i++){const m=new Image();m.decoding='async';m.src=o.cv.dataset.frames.replace('{n}',String(i+1).padStart(3,'0'));m.onload=()=>paint(o);o.im.push(m)}});
const clamp=x=>Math.min(1,Math.max(0,x));
function target(o){const r=o.el.getBoundingClientRect();o.t=clamp(-r.top/Math.max(1,r.height-innerHeight))}
function frame(){let moving=false;for(const o of st){const r=o.el.getBoundingClientRect();if(r.bottom<-innerHeight||r.top>2*innerHeight)continue;
 target(o);const d=o.t-o.p;if(Math.abs(d)>.0004){o.p+=d*.12;moving=true}else o.p=o.t;o.el.style.setProperty('--p',o.p.toFixed(4));if(o.cv)paint(o);
 if(o.v&&o.v.duration&&!o.busy){o.busy=true;o.v.currentTime=o.p*o.v.duration;o.v.addEventListener('seeked',()=>{o.busy=false},{once:true})}}
 run=moving;if(moving)requestAnimationFrame(frame)}
const kick=()=>{if(!run){run=true;requestAnimationFrame(frame)}};
addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);kick();})();
"""


# ---------------------------------------------------------------- designer
_PROCESS = ("rakenn", "remont", "saneer", "laatoit", "puusepp", "kone", "valmist", "korjaa", "build", "construct", "renov", "bakery", "leipo")
_WORK = ("studio", "design", "arkkitehti", "kuvaaja", "valokuva", "web", "portfolio", "agency", "toimisto")
_PRODUCT = ("tuote", "kauppa", "shop", "kahvi", "suklaa", "kosmet", "kello", "korut", "product")


def design_animation(profile: dict) -> list[dict]:
    """Choose 2-3 scene recipes for a business. profile keys (all optional):
    industry (text), has_process_media (bool), has_before_after (bool), project_count (int),
    has_product_image (bool), brand_name (text), moods (list of #hex)."""
    text = f'{profile.get("industry", "")} {profile.get("brand_name", "")}'.lower()
    plan: list[dict] = []

    def add(recipe, why):
        if recipe not in [s["recipe"] for s in plan][-1:] and len(plan) < 3:
            plan.append({"recipe": recipe, "why": why})

    if profile.get("has_process_media") or any(k in text for k in _PROCESS):
        add("frame_story", "the business sells a process; scrub it so the scroll is the work being done")
    if profile.get("has_product_image") or any(k in text for k in _PRODUCT):
        add("object_pose", "one product, posed differently at each beat of the scroll")
    if profile.get("has_before_after"):
        add("wipe_compare", "the value is the change; let the scroll reveal it")
    if profile.get("project_count", 0) >= 4 or any(k in text for k in _WORK):
        add("carousel_3d" if profile.get("project_count", 0) >= 5 else "card_stack",
            "the work itself is the proof; pass it through the viewer")
    if len(plan) < 2 and profile.get("brand_name"):
        add("wordmark", "a short, strong name resolves into place as the visitor arrives")
    if len(plan) < 2:
        add("word_cascade", "no strong visual asset yet; reveal one clear promise word by word")
    return plan


# ---------------------------------------------------------------- research: what actually happens, what shows
STEP_EXTRACTION_PROMPT = """From these search results list the real steps of {process} in order, as JSON
[{{"name": "1-3 word Finnish label", "detail": "what physically happens: tool, material, motion", "visible": 0-5}}].
visible = how clearly a viewer SEES matter change (5: wall comes down, tiles laid; 1: measuring, paperwork).
Only steps the sources support; no invention."""

_SHOWS = ("purku", "purk", "vasara", "murt", "valu", "laatoit", "asenn", "maal", "nost", "kaiv", "saha", "hitsa",
          "liima", "paist", "leikk", "tasoit", "rappa", "saum", "kokoa", "pystyt", "demol", "tile", "pour", "weld", "install")
_HIDDEN = ("suunnittel", "mittaus", "tarkast", "kartoit", "tilaus", "sopimus", "lupa", "dokument", "siivo", "lasku", "kuiv", "odot")


def process_research_queries(process: str, locale: str = "fi") -> list[str]:
    """Search queries for how a trade process really goes (Finnish first, then English for richer detail)."""
    name = " ".join(str(process).split())
    if not name:
        raise ValueError("process name required")
    fi = [f"{name} työvaiheet järjestys", f"miten {name} tehdään vaihe vaiheelta"]
    en = [f"{name} step by step stages process"]
    return (fi + en) if locale == "fi" else (en + fi)


def research_process(process: str, search, *, cache_root="output/_tavily_free_cache", locale: str = "fi") -> list[dict]:
    """Run the queries through the free cached search (search(query, max_results=8) -> [{url,title,content}], the callable the pipeline already uses).
    Returns de-duplicated result dicts for a model to extract steps from with STEP_EXTRACTION_PROMPT."""
    from utils.free_tavily_cache import cached_free_search
    seen, out = set(), []
    for q in process_research_queries(process, locale):
        for r in cached_free_search(q, search, cache_root=cache_root):
            if r.get("url") not in seen:
                seen.add(r.get("url"))
                out.append(r)
    return out


def _visibility(step: dict) -> float:
    text = f'{step.get("name", "")} {step.get("detail", "")}'.lower()
    base = float(step["visible"]) if step.get("visible") is not None else 2.5
    return base * 2 + sum(k in text for k in _SHOWS) - 2 * sum(k in text for k in _HIDDEN)


def pick_visible_steps(steps: list[dict], limit: int = 4) -> list[dict]:
    """The most visible, concrete steps (kept in real order). Hidden work (planning, curing, paperwork) loses."""
    steps = [s for s in steps if s.get("name")]
    best = sorted(range(len(steps)), key=lambda i: -_visibility(steps[i]))[:limit]
    return [steps[i] for i in sorted(best)]


def storyboard_from_steps(steps: list[dict], scene: str, limit: int = 4) -> dict:
    """Beats for frame_story plus one still prompt per beat, all from the SAME camera (before, each step, after)."""
    picked = pick_visible_steps(steps, limit)
    if len(picked) < 2:
        raise ValueError("need at least 2 usable steps")
    names = ["Ennen"] + [str(s["name"])[:40] for s in picked] + ["Valmis"]
    n = len(names)
    beats = [{"at": round(i / n, 3), "to": round((i + 1) / n, 3), "text": t} for i, t in enumerate(names)]
    cam = f"Same room and exact same camera angle, height and lens as the first image: {scene}."
    stills = [{"beat": "Ennen", "prompt": f"{scene}, dated and worn, realistic photo"}]
    for i, st in enumerate(picked):
        shot = "wide shot of the whole room" if i % 2 == 0 else "same view with the action in sharp visible detail"
        stills.append({"beat": st["name"], "prompt": f"{cam} Moment during: {st.get('detail') or st['name']}. {shot}, visible tools, materials, dust or wet surfaces."})
    stills.append({"beat": "Valmis", "prompt": f"{cam} Finished, modern, clean, same light."})
    return {"beats": beats, "stills": stills, "steps": picked}


# ---------------------------------------------------------------- gate
_SLOW = re.compile(r"(?:transition|animation)(?:-property)?\s*:[^;{}<>\x22]*\b(width|height|top|left|right|bottom|margin|padding)\b")


def check_animation(html: str) -> list[str]:
    """Problems that make scroll animation look cheap. Empty list = passes."""
    if "data-scene" not in html:
        return []
    low = html.lower()
    problems = []
    if "prefers-reduced-motion" not in low:
        problems.append("scenes have no prefers-reduced-motion layout")
    if "setinterval" in low:
        problems.append("setInterval drives motion; use scroll progress instead")
    if any("passive" not in html[m.end():m.end() + 400].split(";")[0] and "passive" not in html[m.end():m.end() + 400]
           for m in re.finditer(r"addEventListener\('scroll'", html)):
        problems.append("scroll listener is not passive")
    if "var(--p)" not in html:
        problems.append("scenes are not driven by scroll progress (--p)")
    if _SLOW.search(html):
        problems.append("animates layout properties instead of transform/opacity")
    for tag in re.findall(r"<video[^>]*data-scrub[^>]*>", html):
        for need in ("muted", "playsinline", "poster="):
            if need not in tag:
                problems.append(f"scrub video missing {need}")
    return problems
