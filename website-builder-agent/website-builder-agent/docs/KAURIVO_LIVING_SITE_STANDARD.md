# Kaurivo living-site standard (learned 30.11.2026 from an owner-supplied 83 s screen recording)

Source: a screen recording of a large commercial site-builder's marketing site (home, mega menu, product pages,
domains page). It is a technique reference only: copy no layout, wording, brand mark or imagery.
Owner request: Kaurivo's own pages and every customer site must be genuinely good, informative, easy to navigate and
alive: images and elements move, also in the background, everywhere.

## What the recording does well (adopt the technique)
1. **Two-state navigation.** At the top a full bar (logo, five links, login, one filled CTA). After the first
   screen it collapses to a compact floating pill that names the current section on the left, shows 3-5 pill tabs for
   that section (the active one filled) and keeps the CTA on the right. Navigation always tells you where you are.
2. **Layered moving imagery behind the headline.** A giant statement sits over a collage of real product pages that
   drift at three different speeds; the copy stays still and legible. The page is alive before any scroll.
3. **Pinned product scene.** A device or product frame stays pinned while its content, the caption and the
   background change as you scroll (one idea per scroll step). Stills are used as motion: slow push-in, crop, swap.
4. **Statements that light up.** Large sentences fade from 20 to 100 percent word by word while scrolling.
5. **Bento sections.** Two-column grid of unequal cards. Each card: a real preview (screenshot, photo, mini-UI) on
   the top two thirds, one short title and one line below. Large gaps, one radius, nothing crowded.
6. **Large type, little text.** Each section has one headline of 2-8 words and, at most, one short paragraph. Copy sits
   in the left column, evidence (image or UI) on the right, or the other way around.
7. **Quiet, rich colour.** Near-black with warm photographic tones, one accent, white type; imagery carries the colour.
8. **FAQ as accordion.** Heading left, 6-8 questions right, plus icon, one open at a time.
9. **Closing moment.** Centred call to action over a large device image, then a huge footer tagline with four calm
   link columns.

## What to avoid (weaknesses seen)
- Mega menu with five columns of 10+ links: dense and hard to scan. Cap columns at 6 links and show a preview panel.
- Small grey 11-12 px text on near-black (fails contrast). Body text is 16 px or more, contrast at least 4.5:1.
- Interstitial loading screens and multi-step "what is your site about" gates before any value is shown.
- Nav labels that change between pages; the header must behave the same everywhere.
- Cards whose text is smaller than the picture they describe.

## Rules for the builder (also in utils/craft_brief.py)
- Navigation: two-state nav as above; scroll-spy marks the current section; mobile is a full-screen sheet with large
  type and staggered links; every page reachable in two taps; plain noun labels (Services, Pricing, Process, FAQ,
  Contact).
- Every page opens with a moving layer made from the business's own real images (three depths, slow drift, 20-40 s
  loops) and, further down, at least half of the sections carry a moving layer: drifting image strip, pinned scene,
  clip-path reveal, marquee of real work. One dominant motion per viewport; nothing moves under body text.
- Use `transform`/`opacity` only; respect `prefers-reduced-motion`; move nothing that is being read.
- Information design: one question per section (what, for whom, how, how much, what next), answered in two lines.
- Never use fabricated imagery as proof; label illustrations; use only licensed or the client's own images.

## Enforcement
`utils/design_review.py`: static opening blocks the build; `few_moving_sections` is a review flag (fewer than half
of the sections carry any running animation).
