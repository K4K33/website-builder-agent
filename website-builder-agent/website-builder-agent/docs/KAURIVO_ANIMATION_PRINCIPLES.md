# Kaurivo animation principles

Learned from the owner's reference videos (25 clips: scroll-driven product, process and portfolio sites).
Technique only; no images, words or branding are copied. Implementation: `utils/animation_system.py`.

## What the references share

1. **Scroll is the playhead.** A tall scene holds a sticky stage; position in the scene decides every frame.
   Nothing runs on a timer, so the motion feels attached to the visitor's hand.
2. **One dominant motion per scene.** A pour becomes a bar, the bar splits to show the filling; a plot becomes
   brick walls, then a finished house. One idea, one direction.
3. **The motion is the business's own story.** Process (build, pour, assemble), the product posed by scroll,
   the work passing through (cards, 3D ring), a change (before/after, light and palette following the mood).
4. **Words are tiny and big.** 1-3 words per beat, set large in a serif/italic or condensed face, placed beside
   the object at the key frame; they appear and leave with the beat.
5. **Smooth, not stepped.** Progress is eased toward the scroll position; only transform and opacity move.
6. **Depth.** Previous layer scales down and darkens while the next slides in; 3D rings turn with perspective.
7. **Quiet between scenes.** 2-3 moving scenes per page; static sections give them contrast.
8. **Object plus giant type.** A very large wordmark behind or around the object resolves as it arrives.

## Recipes (builder) and when the designer picks them

| Recipe | Moves | Pick when |
|---|---|---|
| frame_story | scrubbed video/frames + beat words | the business sells a process (renovation, building, baking) |
| object_pose | one image translates/rotates/scales between poses | one hero product |
| wipe_compare | after-image revealed by scroll | the value is the change |
| card_stack | pinned stack of real pages/projects | 3+ projects or demos, link on click |
| carousel_3d | ring of items turning | 5+ projects |
| wordmark | giant name tightens and scales into place | short strong brand name |
| light_shift | background colour follows the beat | mood and atmosphere carry the brand |
| word_cascade | statement revealed word by word | no strong asset yet |

`design_animation(profile)` returns at most 3 scenes, never the same recipe twice in a row, each with a reason.
`build_scene(recipe, params)` renders it (escaped, URL-checked); `animation_css()` / `animation_js()` are the shared
runtime; `check_animation(html)` is the gate (reduced-motion layout, no timers, passive scroll listener, driven by `--p`,
no layout-property transitions, scrub video muted/playsinline/poster).

## Rules for new recipes
Pure CSS function of `--p` (0..1). Only transform and opacity (clip-path allowed for wipes). Add a reduced-motion
static layout. Scrubbed video needs dense keyframes (`ffmpeg -g 1`) or a frame sequence. Add a test that the recipe
renders and passes `check_animation`.

## Research first (process businesses)
The designer does not guess how a trade works. Flow: `process_research_queries(process)` -> `research_process(process, search)`
(free cached search) -> a model extracts steps with `STEP_EXTRACTION_PROMPT` -> `pick_visible_steps` keeps the 3-5 most visible,
concrete ones (tools, materials, matter changing; planning, measuring, curing and paperwork lose) ->
`storyboard_from_steps` returns beats plus one still prompt per beat, all from the SAME camera and room
(alternating wide shot and close detail). Those stills (or clips) feed `frame_story`.
