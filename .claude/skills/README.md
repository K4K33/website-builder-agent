# Design skills for Kaurivo work

Loaded by Claude when it works in this repository.

- `impeccable/` — Impeccable by Paul Bakaus (Apache 2.0, see its LICENSE and NOTICE.md): design, critique, audit,
  polish, animate, typeset, bolder/quieter commands and the craft floor.
- `emil-*` — Emil Kowalski's design-engineering and animation skills (MIT, see each LICENSE), renamed with an
  `emil-` prefix so they do not collide with Impeccable's commands.
- `jury/` — /jury by Julio (juliobsz) (MIT, see its LICENSE): evidence-based site scoring with a separate critic. Unmodified
  copy, added 2026-12-23. Not affiliated with Awwwards. `/awwwards`, which it mentions, is not installed and not allowed.
- `scroll-animation/` — Scroll animation 3.2.0 by Tamás Gábor (MIT, see its LICENSE): scroll motion only. Unmodified copy,
  added 2026-12-23. GSAP and Lenis, which it can use, are not installed and need the owner's permission.

When each skill is used, and what wins when they disagree: `kaurivo-build/SKILL.md`, section 0b. The skills
`emil-ask-emil`, `emil-learn-taste`, `emil-pick-ui-library` and `emil-prototype` can only be
started by the owner (`/name`). `emil-review-animations` had the same restriction; it was removed from this copy with the
owner's permission on 2026-12-23.

The builder itself (agents/builder.py) does not load skills; its distilled craft rules live in
`website-builder-agent/website-builder-agent/utils/craft_brief.py`.
