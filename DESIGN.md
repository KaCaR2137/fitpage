---
name: FitPage
description: Light, single-accent visual system for one-page personal-trainer websites — "The Morning Session"
colors:
  bottle-green: "#1F3D2B"
  leaf-green: "#2C6B47"
  ivory: "#FBF8F0"
  canvas: "#F7F3EA"
  pine-black: "#16211B"
  text-primary: "#202821"
  text-muted: "#52594F"
  surface-card: "rgba(31, 61, 43, 0.05)"
  hairline: "rgba(31, 61, 43, 0.16)"
  hairline-faint: "rgba(31, 61, 43, 0.10)"
  nav-scrim: "rgba(247, 243, 234, 0.85)"
  error: "#A13333"
typography:
  display:
    fontFamily: "Fraunces, Georgia, \"Times New Roman\", serif"
    fontSize: "clamp(1.9rem, 6vw, 3.1rem)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Fraunces, Georgia, \"Times New Roman\", serif"
    fontSize: "clamp(1.6rem, 4vw, 2rem)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Fraunces, Georgia, \"Times New Roman\", serif"
    fontSize: "1.15rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "normal"
  subhead:
    fontFamily: "Fraunces, Georgia, \"Times New Roman\", serif"
    fontSize: "1.35rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  label:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "normal"
  micro:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
rounded:
  ui: "4px"
  circle: "50%"
  hamburger-bar: "2px"
  focus-ring: "8px"
  focus-hit-area: "10px"
  device-frame: "28px"
  mock-pill: "999px"
  mock-screen-line: "2cqi"
  mock-screen-card: "5cqi"
  mock-phone: "11cqi"
spacing:
  xs: "6px"
  sm: "12px"
  md: "20px"
  lg: "24px"
  xl: "28px"
  section-y: "52px"
  section-y-lg: "88px"
components:
  button-primary:
    backgroundColor: "{colors.bottle-green}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.ui}"
    padding: "14px 28px"
  button-primary-hover:
    backgroundColor: "{colors.leaf-green}"
  nav-cta:
    backgroundColor: "{colors.bottle-green}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.ui}"
    padding: "9px 18px"
  card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.ui}"
    padding: "24px"
  step-card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.ui}"
    padding: "28px 24px"
  input:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.ui}"
    padding: "12px 14px"
---

# Design System: FitPage

## Overview

**Creative North Star: "The Morning Session"**

FitPage now looks like a training space at first light: pale cream walls, the
calm of early morning before the noise starts. The one deep note is
**Bottle Green** (`#1F3D2B`) — not a light source anymore, but a mark: ink, a
stamp, the color of a well-kept mat — and it touches almost nothing: the button
to press, the link to follow, the number of the step you're on. Everything else
is quiet, warm off-white. The register is exactly what it always was — focused
and disciplined, never loud — just relit.

The page itself is one flat canvas (`#F7F3EA`), painted once on `body`. No
gradient, no variation by scroll position — the same tone from the first pixel
to the last. There is no card, no panel: content sits directly on the canvas,
section rhythm built entirely from padding, not boxes. Depth is almost entirely
absent at rest; shadows appear only when something lifts — a button on hover,
the terminal panel grounded in "O nas," a handful of small component cards
(portfolio, steps, form fields) that keep their own faint tinted fill. The one
deliberately dark note left anywhere in the system is the footer — a near-black
forest green, the single anchor at the bottom of an otherwise light page.

Type is unchanged: the native system font stack, no web fonts, hierarchy built
from weight (700–800) and tight tracking. The restraint is still the point —
the interface should feel engineered and calm so the trainer's own words and
image are the loudest thing on screen.

**Key Characteristics:**
- One accent (Bottle Green), on roughly 10% or less of any screen.
- A flat cream canvas (`#F7F3EA`), painted once on `body` — no gradient, no
  per-section repaint.
- Section rhythm is padding/margin only; no card, border, or box ever separates
  one section from the next.
- One small `4px` radius for every UI box (buttons, badges, fields, cards, images); circles stay round.
- Fraunces headings against an Inter body — a deliberately contrasting pair
  (wonky display serif vs. neutral UI grotesque), not the system-font stack
  this bullet used to claim; see Typography below for the switch. (Caught
  and fixed 22.09.2026 — this line had gone stale relative to the rest of
  the document.)
- Light-only for the page itself, by deliberate choice — not a default
  light/dark pairing, a single committed direction. One narrow, disclosed
  exception as of 22.09.2026: the decorative terminal panel in "O nas" (see
  Components) is its own small dark surface, not a site theme — see the
  Colors and Do's/Don'ts notes on this.
- Motion gated behind `.js` and `prefers-reduced-motion`, always with a static fallback.

## Colors

A warm, near-monochrome light field with one saturated deep-green accent and a
single dark anchor at the very bottom of the page.

### Primary
- **Bottle Green** (`#1F3D2B`): the only accent. Primary button fill, nav CTA
  fill, step-number badges, the `req` asterisk, focus outlines. Reads as a
  mark — ink, a stamp — not a wash of color.
- **Leaf Green** (`#2C6B47`): the hover/active shift of the accent, and the
  resting color of every text link (card links, "back" links, "Więcej"
  toggles, the FAQ plus icon and the open question, success status text) *outside the footer*.
  Inside the footer, links use Ivory instead — Leaf Green doesn't clear
  contrast against Pine Black (see Footer, under Components).

### Neutral
- **Canvas** (`#F7F3EA`): the `html` / `body` background — one flat color, the
  floor the whole system sits on. No gradient.
- **Pine Black** (`#16211B`): the one deliberately dark surface — the footer.
  The same structural role the old near-black footer always had, carried into
  the new palette family. It is not the accent, so this dark anchor doesn't
  spend the accent's scarcity on a large fill.
- **Ivory** (`#FBF8F0`): text and marks that sit *on* the accent fill — button
  labels, the nav CTA, step-number digits, the checkbox tick, footer text and
  links. The inverse of the old dark-theme "Ink" token: the accent used to be
  light (so it carried dark text); now the accent is dark, so it carries light
  text instead.
- **Surface Card** (`rgba(31,61,43,0.05)`): cards, step cards, inputs, the RODO
  box — small component-level surfaces, tinted from the accent hue
  for cohesion rather than plain gray.
- **Hairline** (`rgba(31,61,43,0.16)`) / **Hairline Faint**
  (`rgba(31,61,43,0.10)`): borders and dividers. Because fills are nearly
  invisible, the border is what defines a shape.
- **Nav Scrim** (`rgba(247,243,234,0.85)`): the sticky nav background, over an
  8px blur — canvas-tinted, not a separate color.
- **Text Primary** (`#202821`): default body and heading text; also the
  emphasis color for `<strong>` inside muted copy.
- **Text Muted** (`#52594F`): body copy inside sections, card and step text,
  form hints, FAQ answers — most running prose. ~6.5:1 on Canvas.

### State
- **Error** (`#A13333`): invalid input borders after a submit attempt and the
  error status line. Deepened from the old dark-theme `#d64545` — that value
  reads ~4:1 on Canvas (below AA); this one holds ~6.3:1. A state color only —
  never an accent.

### Named Rules
**The One Mark Rule.** Bottle Green appears on ~10% or less of any screen. It
is for the single next action, links, focus, and step numbers — never a large
fill and never a run of text. Its scarcity is the signal; it reads as ink, not
illumination. (Renamed from "The One Lamp Rule" — the old dark world's accent
was a light source, this one is a mark.)

**The Flat Canvas Rule.** One solid color (`#F7F3EA`) is painted once, on
`body`, and never varies by scroll position. No section carries a background
of its own; content sits directly on the canvas, separated from its neighbours
by padding alone. Never repaint a section opaque — the footer (Pine Black) is
the sole deliberate exception. (Replaces "The Single Gradient Rule": the
gradient is gone, but the underlying discipline — one background, painted
once, sections never repaint it — survives intact.)

**Scoped exception (22.09.2026) — the terminal panel is not a page color.**
The decorative code-terminal panel in "O nas" (see Components) is a small,
self-contained dark surface (`#1A1A1A` panel, `#242424` title bar) with its
own literal, hard-coded colors — not drawn from this palette, and not
exposed as reusable tokens. It is a single illustrative widget, styled like
a real code editor, not a step toward a page-level dark theme; nothing else
on the site references its colors, and the Flat Canvas / One Mark rules
above still govern every other surface unchanged. See "Terminal panel
(signature)" under Components for the full color list.

**Scoped exception (20.10.2026): two Bottle Green bands on the offer pages.**
On `strona-dla-trenera-personalnego.html` and `strona-dla-dietetyka.html`
only, two sections repaint in Bottle Green (`.sekcja-ciemna`): the process
timeline and the closing CTA. They enter and leave the canvas through a
shallow arc (`border-radius: 50% / 56px`, 28px up to 768px), never a hard
edge; the CTA band arcs in at the top and runs flat into the footer
(`.sekcja-ciemna--do-stopki`). On these bands text is Ivory, secondary text
Ivory at 0.8 alpha or `--zielen-na-ciemnym` (#A8CDB4, about 6.9:1), focus
rings Ivory, and the primary button inverts (Ivory fill, Bottle Green
label). This was a client request for rhythm on long sales pages. It is not
a licence to band other pages: everywhere else the Flat Canvas Rule holds.

## Typography

**Heading Font:** Fraunces (600–700), a webfont from Google Fonts. **Body /
Label Font:** Inter (400/500 for running copy, 600/700 for UI chrome —
buttons, nav, form labels), also from Google Fonts. Both load via a
`<link>` in every page's `<head>` — a `preconnect` pair for
`fonts.googleapis.com`/`fonts.gstatic.com` plus the stylesheet link itself
(`family=Fraunces:wght@600;700&family=Inter:wght@400;500;600;700&display=swap`) —
never `@import` inside `style.css`, which blocks parallel downloading and
delays first paint. `display=swap` in the URL means the browser paints the
fallback stack immediately and swaps to the webfont once it arrives, so
there's no invisible-text flash on a slow connection. Superseded the
System-Font Rule below (kept, struck through, for the record — see Named
Rules).

**Character:** the two families are chosen to contrast on purpose — Fraunces
is a wonky, characterful serif built for display sizes, Inter a neutral,
highly legible grotesque built for UI text at small sizes. Personality now
comes from the heading face itself, not just weight/tracking; body copy
keeps the previous engineered, get-out-of-the-way character. Verified live
across every heading size actually in use, from the H1 clamp (`30px` mobile
→ `50px` desktop) down to the smallest H3 (`16px`, mobile article cards) —
Fraunces stays crisp and readable at all of them, so no size changed.

### Hierarchy
- **Display** (700, `clamp(1.9rem, 6vw, 3.1rem)`, line-height 1.2, tracking
  -0.02em): the hero headline only — one per page.
- **Headline** (700, `1.6rem`, rising to `2rem` at ≥700px, line-height 1.2,
  tracking -0.02em): section titles (`.section__title`). One per section.
- **Logo:** the nav pairs an image mark with a text wordmark —
  `images/logo-fitpage.png` (an abstract, rounded shield/pick silhouette in
  a green gradient — not literal "FP" lettering, despite older notes here
  once describing it that way) at `44px` tall, plus `.nav__logo-text`
  ("FitPage", 800 weight, `1.3rem`, tracking -0.03em, Text Primary) — sized
  so the whole lockup's height (`44px`) matches `.nav__cta`'s rendered
  height (`~43px`), for visual parity between the two ends of the nav bar.
  Since the wordmark is visible next to it, the image's `alt` is empty
  (decorative) — the visible text carries the accessible name, so a screen
  reader doesn't announce "FitPage" twice. The footer keeps its own plain
  800-weight text wordmark in Ivory, unchanged and independent of this.
  **Narrow-phone compression (22.09.2026):** below `385px` the wordmark
  drops to `1.1rem` and nav spacing tightens; below `350px` the wordmark is
  visually hidden (clip-path technique, not `display:none`, so the link's
  accessible name survives) and only the `44×44px` icon remains — added
  after the icon itself was measured shrinking to as little as `0×44px` on
  the narrowest real phones, because it sat in a flex row with
  `width: auto` and nothing stopping it from being squeezed. See Navigation
  under Components for the full breakpoint behavior.
- **Title** (700, `1.1rem`–`1.15rem`, line-height 1.2): card titles, step
  titles, article-card titles, FAQ and "Więcej" summaries. All of h1–h3 share
  one explicit `font-weight: 700` rule — there is no live 600 instance today;
  600 is reserved for the unused h4–h6 tier, so a future heading nested
  under a Title doesn't have to compete with it in weight. (Corrected
  22.09.2026 — this used to read "600–700", implying a 600 case that isn't
  actually in the code.)
- **In-article sub-heads** (`.artykul__body h2`/`h3`, 700, `1.6rem`/`1.15rem`,
  i.e. `--fs-headline-sm`/`--fs-title`): headings inside long-form article
  body copy only. `h2` sits a full step above `h3` (was `1.3rem`/`1.1rem`
  until 30.11.2026, a 1.17:1 step that didn't read as two levels).
- **Body** (400, `1rem`, line-height 1.65): running copy in Text Muted, with
  `<strong>` promoted to Text Primary. Prose blocks capped near 680px wide,
  except long-form "Read" mode content (`.polityka`, `.artykul__body`), which
  narrows to `--measure` (35rem, ~75 characters; see Measure token below). On an article page the narrowed
  column (`.artykul`, wrapping heading/body/CTA/back-link together) is
  centered (`margin-inline: auto`) inside the wider `.container`, not left-
  pinned to it — a left-pinned narrow column inside a much wider container
  reads as a lopsided gap on the right at desktop widths, not intentional
  whitespace. `.polityka` still left-pins its column the same way; it hasn't
  been revisited since this was caught on the article template.
- **Label** (`--fs-sm`, `0.9rem`; 600 for field labels and legends in Text
  Primary, 400–500 for nav links, metadata, notes and the RODO clause in Text
  Muted) and **Micro** (`--fs-xs`, `0.8rem`, 400: dates, field hints, the
  required-field note, small badges). On phones (≤768px) nothing drops below
  14px: Micro roles that must stay readable there step up to `--fs-sm`.

**Type scale tokens (since 30.11.2026, `/impeccable typeset`).** Every
font-size in the site CSS goes through a role token in `:root`; the 24
loose rem values that had grown between 0.7rem and 2.1rem collapsed into:
`--fs-xs` 0.8rem (Micro) · `--fs-sm` 0.9rem (Label) · `--fs-body` 1rem
(Body, FAQ answers, card text) · `--fs-title` 1.15rem (Title, article `h3`) ·
`--fs-subhead` 1.35rem (package and step names, form step titles) ·
`--fs-headline-sm` 1.6rem / `--fs-headline` 2rem (section titles below and
from 700px, package prices; article `h2` uses `--fs-headline-sm` so it
clears `h3` by a full step: 25.6 vs 18.4px) · `--fs-display` and `--fs-lead` (the hero
clamps). Pick a role, never a new number. Local values are allowed only for
things that are not running text: the offer-page illustrations (`.ui`,
`.karta-ui`, `.telefon`, `.przegladarka__adres`, sized for the mock), the
nav wordmark (`.nav__logo-text`, a logo), emoji glyphs, the splash and intro,
and `.nav__cta`, whose `0.85rem`/`0.875rem` is tuned so the 320–390px nav
bar fits (one step up squeezed the logo to 42px at 390px; measured).

**Measure token.** Running text is capped by `--measure: 35rem` (~75
characters of Inter at 16px): articles (`.artykul`), FAQ answers, the
privacy policy, the "O mnie" text and the long leads. The earlier `65ch`
rendered ~85–89 characters per line because Inter's `0` is wide; `ch` is
not a character count.

**Depth:** headings (`.hero__title`, `.section__title`, `.krok__title` — H1/H2
only, H3 titles like `.card__title` stay flat) plus the body text in the hero
and "O nas" (`.hero__subtitle`, `.o-nas p`) carry a subtle `text-shadow: 0 1px
3px rgba(31,45,36,0.14)` — neutral, green-tinted like the rest of the system's
shadows, not the accent hue. A quiet lift, not a decorative glow. Elsewhere
(FAQ, portfolio cards, process steps, article cards, the form) body text stays
flat; this is a first pass scoped to the top of the page, not a blanket rule
yet. (The on-page Kontakt blurb this rule originally covered was removed from
`index.html` — replaced by an Artykuły preview — so its two selectors are
gone too.)

### Named Rules
**The System-Font Rule (superseded).** Originally: do not load a web font to
"improve" the type — hierarchy comes from weight/tracking on the system
stack, a custom face would fight its engineered character. Explicitly
overturned by direct instruction: load Fraunces for headings and Inter for
body. Kept here, not deleted, so the earlier reasoning and the fact that a
real decision reversed it both stay on record — a future "should we load a
web font" question shouldn't rediscover this from git blame.

**Resolved tradeoff — synthetic bold on Inter UI chrome.** Initially only
Inter 400/500 were loaded (matching the first "waga 400-500" instruction
for body text), which left several non-heading UI elements rendering with
browser-faked bold — buttons (`.btn`, 600), form labels (`.form__row
label`, 600), and others already styled at weights the loaded font file
didn't contain. Fixed by widening the query to `Inter:wght@400;500;600;700`
— those elements now render a real drawn weight instead of a
geometrically-thickened 400. **Still synthetic:** the nav/footer wordmark
(`.nav__logo-text`/`.footer__logo`, 800) — nobody has asked to add 800 yet,
and it's a single short "FitPage" string rather than body-length text, so
the faux-bold there is the least noticeable instance if it needs revisiting.

## Layout

- **Container:** `max-width: 1080px`, centered, `20px` inline padding. One width
  for all content.
- **Section rhythm:** `40px` vertical padding per section on mobile, `56px` from
  700px up. The container adds a further `16px` / `20px` internal top / bottom
  padding — no panel wraps it, this is pure spacing. (Lowered from the
  original `52px`/`88px` + `40px`/`44px` — that combination stacked to
  ~260-284px of empty space between one section's content and the next
  section's heading at desktop widths, reported as looking too sparse on
  the O nas → Portfolio → Artykuły run on the homepage. New total: ~148px
  desktop / ~116px mobile, measured content-edge to content-edge — still a
  clear break between sections, not cramped. Global change, not scoped to
  those three sections: the same two-layer padding was identical on every
  page, so narrowing it only on index.html would have made that page's
  rhythm inconsistent with the rest of the site.)
- **Breakpoints:** `480px` (footer switches to a justified row), `700px` (mobile
  hamburger menu boundary; section rhythm and section-title size step up; process
  steps go 1-col → 3-col), `900px` (hero gains more vertical air; "O nas" flips
  from a stacked column to a `text | terminal panel` row).
- **Grids:** portfolio uses `repeat(auto-fit, minmax(280px, 400px))` plus
  `justify-content: center` on `.portfolio__grid`. Previously `auto-fill`
  (fixed-max, left-aligned) — changed after `/impeccable critique` caught
  the single live card floating in ~600px of dead space on desktop, reading
  as an oversight right where a skeptical visitor is evaluating trust.
  `auto-fill` still reserves as many 280-400px tracks as the container
  could hold even with only one populated; `auto-fit` collapses the unused
  ones to zero width, so `justify-content: center` can center the one real
  card instead of pinning it to the left edge of empty space. The articles
  grid (`.artykuly__grid`, shared by the homepage preview and the full
  list) uses `repeat(auto-fit, minmax(280px, 1fr))` instead —
  **`auto-fit`, not `auto-fill`**, and `1fr` as the upper bound, not a fixed
  px: empty "phantom" tracks collapse to zero instead of leaving a visible
  gap, and real cards stretch to fill the row. At 2 cards each renders
  ~508px (the `.container`'s full 1080px, minus padding and gap, split
  evenly); at 3 it settles to ~331px each without any layout change —
  built to seat 3 side by side without a fourth ever standing alone.
  Portfolio keeps the fixed 400px max (unlike articles' `1fr`) since a
  single card stretched to fill the full row width would look like an
  error, not a feature — centering, not stretching, is the fix here. Once
  a second real portfolio project ships, the two cards will sit side by
  side from the left as before; the centering only affects the 1-2 card
  case. Process (`proces.html`) is a five-stage timeline, not a card grid: a
  vertical line with numbered dots on phones, centred and alternating from
  900px; the home page repeats the same five stages as a compact strip. Since 27.11.2026 the stages are Rozmowa i wycena / Zaliczka i brief / Podgląd strony / Jedna runda poprawek / Publikacja, with time labels counted from a complete brief (preview up to 7 days, Online up to 14; launch up to 21, Online up to 28); the offer subpages show the same five in their compact process strip. "O nas" is a centered flex column → row at 900px; the
  terminal panel that replaced the phone mockup here (22.09.2026) caps at
  `420px` at both tiers, not two different widths — see Components →
  Terminal panel for its shape and colors.
- **Anchor offset:** `[id] { scroll-margin-top: 84px }` clears the sticky nav on
  in-page jumps. `scroll-behavior: smooth`, reset to `auto` under reduced motion.
- **Nav:** sticky, `z-index: 50`, `min-height: 64px`, Nav Scrim background over an
  8px blur, hairline-faint bottom border. Below 700px it collapses to a hamburger
  that opens a full-width stacked dropdown on `rgba(247,243,234,0.98)` with
  hairline dividers between links.
- **Density:** roomy. Body line-height 1.65, generous section padding, 12–28px
  gaps between siblings.

## Elevation & Depth

Flat ground with shadow-on-lift. Sections carry no surface at all — no fill, no
blur, no border — so there is no "ground" to speak of below the small component
cards. Those cards (portfolio, steps, form fields) are the only remaining
surfaces, and they stay flat at rest too: faint tinted fill, hairline border,
nothing else. There is one deliberate exception: portfolio cards carry a single
soft ambient shadow at rest to anchor them on the canvas. Every other shadow on
screen means the element is being hovered, is `:target`, or is the terminal
panel (the one component with a constant, ungated resting shadow — see
Shadow Vocabulary and Components → Terminal panel). The nav keeps its own
scrim + blur — that one surface predates and sits
outside this rule, since it exists to stay legible while sticky over scrolling
content.

### Shadow Vocabulary
- **Card rest** (`box-shadow: 0 14px 40px rgba(31,45,36,0.16)` — the `--shadow`
  token): the only *resting* shadow. Portfolio cards only. Green-tinted and soft
  rather than a flat black — a heavy black shadow reads harsh on a light,
  paper-like canvas. The same token is reused as a *hover*-only lift on article
  cards (paired with `translateY(-2px)` and a Bottle Green border) — the token
  stays singular, only its trigger changes.
- **Button lift** (`box-shadow: 0 12px 28px rgba(31,61,43,0.28)` on `:hover`,
  with `translateY(-2px)`): a green-tinted rise, echoing the accent.
- **Panel drop** (`box-shadow: 0 22px 46px rgba(31,45,36,0.22)`) plus the same
  soft green vignette (`radial-gradient(closest-side, rgba(31,61,43,0.10),
  transparent 72%)`) on a `::before` behind it. Originally the floating
  phone mockup's shadow (a `filter: drop-shadow`, needed for its irregular
  PNG silhouette); reused verbatim, token and vignette both, under the
  terminal panel that replaced it (22.09.2026, see Components → Terminal
  panel) — a plain `box-shadow` there since a rectangular panel doesn't
  need `drop-shadow`'s alpha-aware clipping. On the dark canvas this shadow
  family started life as a glow — light emanating in a dark room. On the
  light canvas it reads as a quiet shadow/vignette instead; the mechanism
  hasn't changed since, only what it visually means, and now which
  component wears it.
- **Step target** (`box-shadow: 0 0 0 1px var(--accent)` with a Bottle Green
  border): the `:target` step when linked from the process nav.
- **Photo-overlay text shadow** (`text-shadow: 0 1px 4px rgba(0,0,0,0.35)` on
  `.hero--cover .artykul__meta`/`.hero__title`): the one flat-black shadow in
  the system, and a deliberate exception to the green-tinted rule above — it
  sits on Ivory text laid directly over an article's own header photo (see
  Components → Article cover header), not on the flat canvas, so it isn't
  competing with the accent hue the rest of the vocabulary is tuned for.
  `0.35` opacity was picked by computing worst-case contrast against that
  photo's brightest regions, not chosen on sight.
- **Focus ring** (`outline: 2px solid #1F3D2B`, `outline-offset: 1–2px`): every
  interactive element. Not a shadow, but the primary depth-cue for keyboard state.

### Named Rules
**The Lift-Means-Interactive Rule.** With the exception of the portfolio
card's resting shadow, the terminal panel's constant grounding shadow, and
the primary-CTA pulse below, a shadow means the element is hovered or
targeted. Resting surfaces read
as flat, tinted paper.

**The CTA Pulse (exception, 17.09.2026).** The three instances of the
primary "Umów konsultację" button — hero, `.nav__cta`, and the closing CTA
on `index.html` — carry a continuous, ambient `box-shadow` pulse
(`cta-pulse` keyframe, `rgba(31,61,43,0.35) → rgba(31,61,43,0)`, `2s
ease-in-out infinite`), independent of hover/focus. This is a deliberate,
explicit exception to the rule above and to "reserve motion for content
that changes" (see Key Characteristics) — specified in full detail by the
site owner (exact color, ring size, cycle length, easing), not a reflexive
AI pattern. Scoped narrowly to `.btn--pulse` (hero + closing CTA) and
`.nav__cta` specifically, so the accent's scarcity (One Mark Rule) isn't
diluted across every button on the site — only the single highest-priority
action pulses, everywhere else stays governed by the rule above. Gated
behind `@media (prefers-reduced-motion: no-preference)`, so it doesn't
exist at all under reduced motion (fully static, no override needed
elsewhere). Pauses on hover/focus (`animation-play-state: paused`) so the
pre-existing hover lift/shadow can render without the animation
overwriting `box-shadow` every frame.

## Shapes

- **Radius (since 27.11.2026, variant B of the `radius-test` branch):** every
  UI box takes `4px` from one of five tokens in `:root` (`style.css`):
  `--r-btn` (buttons, nav CTA, skip link, link-buttons), `--r-badge` (category
  tags, "Polecam trenerom" badge, chips), `--r-field` (inputs, selects,
  checkboxes, dropdown options), `--r-card` (pricing, article, opinion and
  illustration cards, RODO box, process strip) and `--r-img` (covers,
  thumbnails, portrait). All five are `4px`; change a token, never a single
  rule. Circles stay round: `50%` on step-number badges, dots, radio dots and
  icon circles. Phone frames and everything inside the phone mockups keep
  their own device-like radii (`15% / 7.5%`, `11cqi`, pills inside the mock
  screen), and the dark section arcs (`50% / 56px`) are shapes, not corners.
  Focus outlines keep their own small radii. Sections themselves have no
  radius — nothing to round, there's no box.
  **Documented exceptions (listed under `rounded` in the front matter so
  the detector knows them):** `2px` on the three hamburger bars
  (`.nav__toggle span`, 2px tall lines, not boxes); `8px` / `10px` on focus
  rings and the enlarged focus/hit area of process-step links; `28px` on the
  phone frame in the template preview dialog; `999px` pills and `2cqi` /
  `5cqi` / `11cqi` corners only inside the phone and browser mockups of the
  offer-page illustrations. None of them is a UI box radius.
- **Borders:** a `1px` hairline (`rgba(31,61,43,0.10–0.16)`) on nearly every
  surface. Since fills are near-transparent, the border is the shape.
- **Custom-drawn controls:** native form chrome is never shown. The checkbox is a
  22px rounded square with an inline SVG tick that scales `0 → 14px` on check;
  `<details>` markers are replaced with a `+` / `–` (or `+` / `\2013`) glyph.
- **Icons:** inline stroke SVGs, ~16–22px, `stroke-width: 2`, `currentColor`,
  round caps and joins (e.g. the card "open in new tab" arrow, the atuty icons).

### Named Rules
**The One Radius Rule.** Buttons, badges, fields, cards and images all use the
same `4px` corner through the `--r-*` tokens. Circles are the only round shapes,
and only where the element is a circle by meaning (a number badge, a dot). Do not
reintroduce `999px` pills or a second card radius. (Replaced the earlier Full Pill
Rule with its 6 / 10 / 14px ladder on 27.11.2026.)

## Components

### Buttons
- **Character:** tactile and confident — buttons that lift on hover, no bounce.
- **Shape:** `4px` radius (`--r-btn`).
- **Primary:** Bottle Green fill, Ivory (`#FBF8F0`) text, `14px 28px` padding,
  weight 600.
- **Hover / Focus:** background → Leaf Green, `translateY(-2px)`, green-tinted
  shadow `0 12px 28px rgba(31,61,43,0.28)`; transition `0.18s` on the
  `cubic-bezier(0.22, 1, 0.36, 1)` ease. Transition removed under reduced
  motion.
- **Pulse (primary CTA only):** hero button, `.nav__cta`, and the
  `index.html` closing CTA additionally carry an ambient `box-shadow` pulse
  at rest — see The CTA Pulse under Elevation & Depth → Named Rules for the
  full exception writeup. Paused on hover/focus; absent under reduced motion.
- **Nav CTA:** same fill and text, smaller button (`9px 18px`, `4px` radius), always full opacity
  among the dimmed (0.85) nav links. Previously had no dedicated hover state;
  now mirrors the primary button's hover (Leaf Green background,
  `translateY(-2px)`, same directional shadow) so it isn't the one "Umów
  konsultację" instance with zero feedback once its pulse pauses on hover.
- **Secondary / Ghost:** none as filled buttons — Leaf Green text links fill
  that role. As of 17.09.2026 these secondary links (nav text links, footer
  links, article "wróć"/"zobacz wszystkie" links, the portfolio card's
  `.card__link`) also lift on hover/focus (`translateY(-2px)` +
  `box-shadow: var(--shadow)`, `0.18s` transition) — the same interactive-only
  lift language as the article card, extended from cards down to plain
  links so every clickable "goes somewhere" element in this tier reacts the
  same way. **Exception:** footer links skip the `box-shadow` — the
  green-tinted `--shadow` token is invisible against Pine Black, so only
  `translateY` + underline carry the hover cue there.

### FAQ list (`.faq__list` / `.faq__item`)
One component everywhere (faq.html, cennik.html, articles): no fill, no card,
questions separated by 1px hairlines (`--border`), one above the first and one
below the last. Native `<details name="...">`, so only one answer is open per
list. The whole `<summary>` row is the target: weight 600, min 56px, ~20px
vertical padding, a 16px plus drawn from two bars on the right that turns 45°
into an × when open (200ms). Open state: a 3px Leaf Green bar on the left and
the question in Leaf Green. Answer in Text Muted, max 65ch, 20px bottom
padding, height animated through `::details-content` + `interpolate-size`
where supported (plain show/hide elsewhere). Hover (pointer devices only):
Surface Card fill on the row; `:focus-visible`: 2px inset accent outline. No
motion under `prefers-reduced-motion`.

### Cards / Containers
- **Sections themselves are not containers.** `.section > .container` carries no
  fill, border, blur, or radius — only the internal padding that spaces its
  content from the section edge. It is a spacing wrapper, not a surface.
- **Portfolio card:** Surface Card fill, hairline border, `4px` radius, resting
  shadow `0 14px 40px rgba(31,45,36,0.16)`, `overflow: hidden`, `24px` body padding.
- **Step card (`.krok`):** Surface Card fill, hairline border, `4px` radius,
  `28px 24px` padding, no resting shadow. A `40px` circular Bottle Green badge
  with Ivory text numbers it. On `:target`: Bottle Green border + `0 0 0 1px` ring.
- **Article card (`.artykul-card`):** Surface Card fill, hairline border, `4px`
  radius — flat at rest like the step card, *not* the portfolio card's
  resting-shadow exception. On hover/focus-within: `translateY(-2px)` + the
  card-rest shadow token (`--shadow`) as a lift, border shifts to Bottle
  Green — shadow-on-interaction only, per The Lift-Means-Interactive Rule. The
  whole card is a click target (an `::after` on the title stretches over it)
  without nesting a second `<a>`; the title links, and **the whole lead
  paragraph is now its own separate link too** (not a plain `<p>`), ending
  inline with a `→` arrow (plain horizontal, same-site — not the portfolio
  card's diagonal "opens elsewhere" arrow). No standalone "Czytaj dalej"
  label exists any more — the teaser sentence itself is the visible action,
  Leaf Green on hover, `position: relative; z-index: 1` so it wins over the
  title's full-card `::after` instead of being swallowed by it. Deliberately
  **not** a filled `.btn` button: with 2-3 of these sitting side by side, three
  solid Bottle Green buttons in one glance would spend the accent's whole
  scarcity budget on a single row — the text-link-as-action treatment is the
  same one every other secondary link on the site already uses (`Zobacz
  wszystkie artykuły`, `Wróć do listy artykułów`, the portfolio card's own
  link), not a new pattern invented for this component.
  **Below 480px** the card is deliberately tighter — `14px` padding (vs
  `24px`), `4px` internal gap (vs `10px`), a `1rem` title (vs `1.15rem`),
  and the lead text clamped to 3 lines (`-webkit-line-clamp`, ellipsis on
  overflow) at a smaller `0.875rem`/`1.45` line-height — a single card was
  measured taking up to 37% of a 390px-wide phone's viewport height before
  this, leaving no hint that more articles followed below. The 3-line clamp
  and its tighter type only apply under 480px; at and above that breakpoint
  the lead reverts to unclamped, natural flow at the original `0.95rem`/
  `1.65` — nothing about the desktop/tablet card changed.

### Inputs / Fields
- **Style:** Surface Card fill, hairline border, `4px` radius, `12px 14px`
  padding, inherits body font at Text Primary.
- **Focus:** `outline: 2px solid #1F3D2B`, `outline-offset: 1px`, border goes
  transparent.
- **Error / Disabled:** after a submit attempt, `.is-touched:invalid` borders in
  Error red; the `aria-live` status line turns Error red with a message. The
  error isn't color-only (WCAG 1.4.1): an invalid text field/textarea and an
  unchecked required consent checkbox additionally get a small SVG
  data-URI icon (a circle with an exclamation mark, Error red on Ivory,
  `2px` radius — see the Shapes radius note above), the same
  drawing technique as the checkbox's own tick mark.
- **Autofill:** forced to match the field's own light fill —
  `-webkit-box-shadow: 0 0 0 1000px #F1EEE2 inset` — instead of the browser's
  native (usually yellowish) autofill highlight; text fill stays Text Primary.
- **Custom consent checkbox:** native input hidden but focusable and hit-testable;
  a drawn `22px` box (`4px` radius, hairline border). Checked = Bottle Green fill
  + Ivory SVG tick scaling in + a `consent-pop` scale keyframe (1 → 1.22 → 0.94 → 1).
  Hover = Bottle Green border. `:focus-visible` = 2px Bottle Green outline.
  Animations drop under reduced motion.

### Navigation
- **Skip link (22.09.2026):** the first focusable element in every `<body>`,
  invisible until keyboard focus lands on it (WCAG 2.4.1) — "Przejdź do
  treści", styled as a `4px`-radius button in the standard Bottle
  Green/Ivory button language (not a new shape), fixed-positioned above
  the splash overlay (`z-index: 1000`, one above the splash's `999`), so a
  keyboard user tabbing in immediately sees it even before the splash's own
  reveal animation finishes.
- **Logo:** `images/logo-fitpage.png` (an abstract green-gradient shield/pick
  mark — see the correction under Typography → Hierarchy) at `44px`
  tall, fixed `44×44` with `flex-shrink: 0`, plus a `.nav__logo-text`
  "FitPage" wordmark (800 weight, `1.3rem`, -0.03em tracking, Text
  Primary), `10px` gap between them — sized as a pair to match
  `.nav__cta`'s rendered height. `alt=""` on the image now that the visible
  text carries the accessible name.
  **Narrow-phone compression (22.09.2026):** below `385px` nav spacing/
  padding tighten and the wordmark drops to `1.1rem`; below `350px` the
  wordmark is visually hidden (clip technique, stays in the accessibility
  tree) and only the icon remains. Added after the icon — previously
  `height: 44px; width: auto` inside a flex row — was found shrinking to as
  little as `0×44px` on real narrow phones, reading as a stretched,
  distorted mark; fixing the icon's own sizing (`flex-shrink: 0`) solved
  the distortion, and the two breakpoints solved the resulting crowding.
- **Style:** sticky, `64px` min-height, Nav Scrim (canvas-tinted) + `blur(8px)`,
  hairline-faint bottom border.
- **Links:** Text Primary at `0.85` opacity → `1` on hover, `0.95rem`. The CTA is
  a solid Bottle Green button at opacity 1.
- **Mobile (< 700px):** a hamburger of three `2px` Text-Primary bars toggles
  `.is-open` and `aria-expanded`; text links become a full-width stacked
  dropdown on `rgba(247,243,234,0.98)` with hairline dividers; the menu
  closes on link click. **The CTA button does not collapse into the
  dropdown** — `.nav__right` wraps links + CTA + hamburger as one group so
  `.nav__inner` always has exactly two flex children (logo, `.nav__right`)
  regardless of breakpoint; only `.nav__links` inside that group hides.
  The CTA stays visible in the always-sticky nav bar at every width, sized
  down slightly (`11px 14px` padding — corrected here 22.09.2026, this line
  had said `10px 14px`; `11px` gives the button a full `44px` touch target,
  WCAG 2.5.5/2.5.8 — `0.85rem`) to sit beside the `44px` hamburger without
  wrapping. Fixed via `/impeccable adapt` after a critique flagged that
  hiding the primary conversion action behind a hamburger tap was a real
  cost on a mostly-mobile audience (PRODUCT.md). Below `385px` it compresses
  once more (`12px 12px` padding, `0.8rem`) as part of the narrow-phone nav
  tightening described under Logo above — still a full `44px` target, just
  narrower horizontally.

### Trainings marquee
A horizontal, infinitely-looping strip of 8 training-type icons + labels
(trening siłowy, bieganie, pilates, balet, joga, boks, kolarstwo,
pływanie), between the hero and "O nas" on the homepage. Two identical
`<ul>` copies sit side by side in a flex track; the track animates
`translateX(0) → translateX(-50%)` on a `96s linear infinite` loop (each copy repeats the 8 labels 3 times, 3568px, so one copy is wider than a 2560px screen) — exactly
one copy's width, so the wrap is seamless. The second copy is `aria-hidden`
so screen readers hear each label once. Icons are neutral (Text Primary,
same stroke system as elsewhere); a small Bottle Green dot after each label
is the only accent — a full row of solid-green icons would spend the One
Mark Rule's scarcity on decoration. `prefers-reduced-motion` stops the
animation and drops the hidden duplicate; the strip becomes a static row.
This was the one exception to "reserve motion for content that changes"
until the CTA pulse (17.09.2026, see Elevation & Depth → Named Rules) —
both kept deliberately, on explicit direction, each scoped narrowly rather
than becoming a general license for ambient motion elsewhere.

### Trust icons (atuty)
Four short facts in a row — Bezpłatna konsultacja / Cała Polska, zdalnie / 2 rundy
poprawek w cenie (historyczne: od 27.11.2026 proces ma jedną rundę poprawek) / Trenerzy, instruktorzy, coache — near the bottom of the
homepage, the last section before the footer. No panel; the block sits directly on the
canvas, like the hero.
- **Icon:** `44px` circle, `1px` hairline border, a `24px`-viewBox stroke SVG
  (same stroke system as the portfolio card's arrow) rendered at `22px`,
  centered. Three of the four are custom-drawn; the fourth ("Trenerzy,
  instruktorzy, coache") uses Lucide's `brain` icon verbatim (ISC license) —
  its stroke attributes already matched the site's system exactly, so it
  was dropped in rather than redrawn from scratch.
- **Color:** neutral (Text Primary) on three of four icons; exactly one — the
  most action-adjacent fact — gets Bottle Green on both border and stroke. The
  One Mark Rule applied at component scale: the accent marks a single item,
  never all four at once.
- **Label:** `0.9rem`, weight 600, Text Muted — the same token as the hero
  subtitle.
- **Grid:** 2 columns on mobile, 4 from 700px.

### Terminal panel (signature)
Replaced the floating phone mockup in "O nas" on 22.09.2026 — same slot in
the page (text | visual, mobile column → 900px row), same showpiece role,
same "the only place motion is decorative rather than functional" status.
`mockup1.png`/`.webp` are unreferenced anywhere now; kept in the repo as an
unused asset, not deleted.

A small, self-contained dark card — the one deliberately non-Canvas surface
outside the footer (see the Colors scoped-exception note above) — styled
like a real code editor, not a screenshot of the product:
- **Shape:** `420px` max-width, horizontal proportion (measured ~420×306,
  ~1.4:1) — deliberately **not** a narrow phone-frame shape like its
  predecessor. `16px` radius, off-ladder (a standalone dark component, not
  part of the light-palette shape system).
- **Colors (literal, not tokens):** panel `#1A1A1A`; title bar `#242424`
  with a `rgba(255,255,255,0.06)` hairline under it; three macOS-style
  window dots (`#FF5F57` red, `#FEBC2E` yellow, `#28C840` green); title-bar
  caption text `rgba(255,255,255,0.55)` (raised from an initial `0.45` —
  that read `4.3:1` against the title-bar background, under the `4.5:1` AA
  floor this whole system otherwise holds everywhere; `0.55` clears `5.7:1`)
  in Inter at `0.78rem`; code text `#D4D4D4` default, with two accent
  tokens inside it — the `$` prompt and quoted-string values both in a
  muted terracotta/green pulled from a VS Code Dark+-style palette, not
  from this system's own Bottle Green (mixing the two would read as the
  terminal trying to be branded chrome instead of an illustrative prop).
- **Content:** a short, looping, real CTA message (`whoami` → "trener
  personalny? Twoja strona czeka", `status` → "gotowa · czytelna ·
  Twoja", `echo "Umów bezpłatną konsultację"` + `open fitpage.pl/kontakt`)
  — swapped 22.09.2026 from an earlier version that showed ambient
  decorative code (a CSS token, a git/deploy sequence, an audit result).
  Both versions share the same mechanism below; only the text changed.
- **Loop:** the content is duplicated once inside a track; the track
  animates `translateY(0) → translateY(-50%)` — the same seamless-loop
  trick as the Trainings marquee below, in the vertical axis instead of
  horizontal. `linear`, no easing, so the loop never audibly
  speeds up or slows down at the seam. Duration is re-tuned by hand
  whenever the content changes, to hold a roughly constant px/s pace
  rather than a fixed duration (see the comment beside
  `.terminal__scroll` in `style.css` for the current math).
- **Edge fade:** a vertical linear-gradient-to-panel-color on the fixed-
  height viewport's top and bottom (so lines don't cut in/out sharply),
  plus a `mask-image` fade on the trailing ~24px of every code line
  horizontally, so a line too long for the panel's width fades rather than
  hard-clips on narrow phones.
- **Motion + a11y:** the whole figure is `aria-hidden="true"` — it repeats
  nothing the adjacent text column doesn't already say, so a screen reader
  skips it entirely. Under `prefers-reduced-motion`, the scroll animation
  stops and the duplicate copy is hidden via the same
  `[aria-hidden="true"] { display: none }` pattern the Trainings marquee
  already used, so only one static, readable copy remains — never two
  identical stacked blocks.
- **Grounding:** `Panel drop` shadow + vignette — see Shadow Vocabulary
  above; reused, not reinvented, from the phone this replaced.

### Splash intro
A full-screen overlay, first thing in `<body>` on every page — two variants
live in the DOM together (`.splash--new`, `.splash--old`), only one visible
at a time, both entirely pure CSS (`@keyframes` + `animation-fill-mode:
forwards`), no JS required for either to finish or disappear, so both
degrade safely with JavaScript off.
- **New vs. old (see "Session gating" below):** the first page view of a
  browser session shows `.splash--new` — the elaborate, `1.6s` entrance
  described below. Every page view after that, for the rest of the
  session, shows `.splash--old` instead — the simpler overlay that shipped
  before the `1.6s` redesign (a single green logo fading and scaling in,
  then out, on a static `--canvas` background, `1.44s`, no color
  crossfade). This is deliberate, not a fallback: the new sequence is a
  one-time welcome; the old one is the lighter, already-proven touch that
  continues on every subsequent page.
- **Sequence (`.splash--new`):** the overlay fills the screen in the accent green
  (`--accent`). The icon (`images/logo-fitpage-cream.png`, a flat-cream
  recolor of the nav icon) scales and fades in (`0.82 → 1` scale,
  `0 → 1` opacity) over the first `450ms`; the wordmark "FitPage" (Fraunces,
  `--canvas`) fades up right after, overlapping slightly so it reads as
  "right behind" the icon, not a separate beat. Both then hold steady until
  `1020ms`. From there the background crossfades green → `--canvas`, and the
  icon/wordmark crossfade cream → `--accent`, finishing by `1420ms`. The
  whole overlay fades to invisible starting at `1300ms` (overlapping the end
  of the color crossfade on purpose) so the cut to the real page — which is
  already sitting there in its normal colors — is seamless, with no flash
  and no visible seam between "splash" and "page".
- **No `color` animation:** animating `color` directly isn't allowed (motion
  is restricted to `transform`, `opacity`, `background-color`), so the
  cream → green recolor of both the icon and the wordmark is done by
  stacking two copies of each (two `<img>` variants for the icon — a
  pre-rendered flat-cream PNG/WebP plus the existing green original; two
  identical `<span>FitPage</span>` elements for the text, one colored
  `--canvas` and one `--accent`) and crossfading their `opacity`.
- **Even-paced color crossfade:** the site's standard easing
  (`var(--ease)`, an aggressive ease-out) is used for the icon/text
  *entrance*, where a snappy "arrival" reads well, but the 64%–89%
  color-crossfade keyframe segment overrides it with a per-keyframe
  `animation-timing-function: linear`. With the inherited ease-out, the
  crossfade visually finished within roughly the first third of its
  allotted time and then sat static for the rest — scrubbed and measured
  via the Web Animations API, confirmed CSS easing curves are
  duration-invariant so this holds at any speed. Linear spreads the
  color change evenly across the whole segment instead, so it reads as a
  continuous wash rather than a sudden jump-then-pause.
- **Session gating:** an inline script in `<head>`, before anything else,
  checks `sessionStorage` for a flag; if already set, it adds
  `.splash-repeat` to `<html>` before first paint
  (`.splash-repeat .splash--new { display: none }`,
  `.splash-repeat .splash--old { display: flex }`), so there's no flash of
  the wrong variant and no flash of content either. If unset, it sets the
  flag — the base, un-prefixed state of both variants (`.splash--new`
  visible, `.splash--old` hidden) is already what a first view should show,
  so nothing further is needed for that case.
- **Skip:** a first click or keypress anywhere adds `.splash--skip` to
  *both* overlay elements (only the visible one matters, but it's cheaper
  than checking which), which sets `animation-duration: 0.01ms !important`
  on the overlay and every descendant. Each in-flight `@keyframes`
  animation still runs its own curve to completion, just compressed to
  near-zero time, so it lands cleanly on its real defined end state — never
  a hard `animation: none` reset, which would snap every animated property
  back to its unanimated CSS value instead of wherever the sequence
  currently was. Works the same way for both variants.
- **Content and a11y:** the real page content sits in the DOM from the
  start, unobstructed — both overlays are pure decoration
  (`aria-hidden="true"`), never a loading gate, so neither is ever in the
  way for Google or a screen reader. `prefers-reduced-motion` removes both
  outright (`display: none !important` — `!important` is load-bearing here:
  `.splash-repeat .splash--old`'s two-class selector would otherwise
  out-specificity the media query's single-class one and show the old
  variant anyway) rather than freezing either mid-animation.

### Article cover header (`.hero--cover`)
An optional modifier on `.hero.hero--compact`, for an article whose draft
comes with a dedicated header photo (not every article needs one). The photo
itself is set inline (`style="background-image: url(...)"`) on that one
page's `<section>` — it's the article's own content, not a design decision,
so it doesn't live in `style.css`; everything else about the treatment does,
so the same modifier class works for the next article with a photo without
repeating CSS. `background-size: cover` + `background-position: center`
guarantee the photo fills the whole header at any viewport width — no empty
canvas-colored bars at the sides, ever, regardless of the source image's
aspect ratio. A Pine Black scrim (`rgba(22,33,27,0.65)` on a full-bleed
`::before`) sits between photo and text; both the date (`.artykul__meta`)
and the title switch to Ivory with a small black `text-shadow` for
legibility against a busy photo — this is the one place Ivory text appears
outside the accent fill and the footer, because a photo backdrop is,
functionally, another dark surface. `0.65` opacity was picked by computing
worst-case contrast against the specific photo's brightest regions (a lit
wall, white t-shirts), not chosen on sight — comfortably over 4.5:1 even
there. `min-height: 260px` keeps the header from looking clipped on short
mobile content; wider/taller viewports are already governed by the existing
`.hero--compact` padding tiers, unchanged.

### Review card (`.opinia-card`) and star rating
Live component on `opinie.html` — linked in nav/footer on every page, `noindex`
removed. Went live intentionally before any real review existed (client's own
call: reveal the page now, the first review gets added later — see
CLAUDE.md), so the empty state had to be genuinely empty rather than a
scaffolding placeholder; see the Named Rule below. Same grid as the article list —
`repeat(auto-fit, minmax(280px, 1fr))` — and the same flat-at-rest,
shadow-only-on-hover card as `.artykul-card`/`.krok`, per The
Lift-Means-Interactive Rule. Stars are drawn SVGs (a five-point star path,
`fill: currentColor`), never Unicode `★` glyphs — the craft floor bans
character glyphs standing in for an icon system, and a rating widget is the
one place on this site where five same-colored accent marks in a row is the
correct call: a star rating reads as broken if it isn't uniform, unlike a
generic icon row where the accent should stay sparse. Both the page-level
summary (`.opinie__stars`, `20px`) and each card's own rating
(`.opinia-card__stars`, `18px`) use Bottle Green, not a separate gold/yellow
— staying inside the established palette rather than importing a category
color. Each stars wrapper carries `role="img"` and a numeric `aria-label`
("Ocena 5 na 5 gwiazdek"); the SVGs themselves are `aria-hidden`, so a
screen reader hears the rating once, spoken plainly, not five unlabeled
icons in a row.

**Named Rule — no invented statistics.** The aggregate summary must never
show a rating number unmatched by a real review count behind it. With zero
real reviews live, the summary shows outline (unfilled) stars and "0
opinii" — no numeric average at all, since a rating with nothing behind it
is a fabricated statistic. An HTML comment above the summary in
`opinie.html` documents exactly how to flip it to filled stars + a real
average once the first genuine review is pasted in. This mirrors
PRODUCT.md's "no invented prices, timelines, testimonials" rule applied to
ratings specifically.

### Star rating input (`.form__rating`, opinie-dodaj.html)
The interactive counterpart to the display-only stars above — collects the
rating on the private review-submission form. Same drawn-SVG star (never a
Unicode glyph), but as a real form control: 5 native radio inputs
(`name="ocena"`), visually hidden with the same "clip-path visually-hidden"
technique as `.form__consent > input` (not `display:none`, so it stays
keyboard-focusable and in the accessibility tree), each paired with a
`44×44px` label — a touch target, not a decorative icon, so it gets the same
WCAG 2.5.5/2.5.8 minimum already used for `.nav__toggle`, larger than the
passive `.opinie__stars`/`.opinia-card__stars`. The fill-on-hover/select
behavior is the standard CSS-only radio-star trick: DOM order reversed
(5,4,3,2,1) + `flex-direction: row-reverse` restores the visual 1→5 order,
so the general sibling combinator (`~`) from the checked/hovered star
correctly lights up every "lower" star too. Every radio carries the `required`
attribute — not just one of the five. HTML5 only needs it on one member for
the group's native validity, but the site's own JS validation selects fields
by `input[required]`; with `required` on a single radio, only that one
radio gets a live `change` listener, so picking any other star wouldn't
clear the error message until the next full submit attempt (caught and
fixed while building this page, verified in-browser). The shared error
message (`#ocena-error`) is looked up by `name`, not `id`, since the five
radios don't share one — see `errorIdFor()` in `script.js`.

### Footer (the one dark surface)
The footer is Pine Black (`#16211B`) — opaque, the single deliberately dark note
on an otherwise light page. Text is Ivory at `0.72` opacity. The footer carries a
`.footer__links` row (O nas / Proces tworzenia strony / FAQ / Artykuły /
Opinie / Kontakt) — every
link there is full-opacity Ivory, **not** Leaf Green — Leaf Green's contrast
against Pine Black falls to ~2.6:1, well under AA, so the footer is the one
place that does not reuse the standard link color.

### Style templates page (`szablony.html`) and modal preview
The page itself follows this system unchanged: compact hero, cards on the
Canvas with a hairline-bordered `16 / 10` thumbnail (`4px` radius), Fraunces
names, a `.btn--secondary` "Podgląd" next to a `.btn--primary` "Chcę w tym
stylu". The preview is a native `<dialog class="podglad">`: Canvas fill,
hairline bar on top, segmented Telefon / Komputer toggle (`4px` radius, Bottle Green
for the pressed state), Pine Black backdrop at `0.6`. On phones it fills the
screen; from `900px` it is inset `24px` with the standard `--shadow`.

### Offer-page illustrations (`.scena`, `.ui`, `.venn`)
Built only in HTML, CSS and inline SVG, in the language of the article
covers (`images/artykuly`), all `aria-hidden`:
- **Phone mockup** (`.telefon`): `--telefon-ramka` frame, Ivory screen,
  inner sizes in `cqi` so one mockup scales from 188px to ~240px. A small
  address pill (`przyklad-ola.fitpage.pl`) marks it as a sample site, not
  FitPage's own reviews. Rotated 4° from 900px, upright on phones.
- **Floating cards** (`.karta-ui`): `--karta` fill, hairline, soft offset
  shadow. One rise-and-return within 5 s after load (`translate`, so it
  never fights the rotation), still under reduced motion.
- **Mini UI** (`.ui*`): price rows, chips, slots, pin, form fields, before
  and after slider. Stars and ticks are drawn with SVG masks, never glyphs.
  Plate colors `--talerz-*` come from the dietitian article cover.
- **Venn CTA** (`.venn`): two 230-unit circles 160 apart, laptop `</>` left,
  barbell or plate right, the real button in the lens.

### Exception: the sample templates in `szablony/`
`szablony/mocny.html`, `jasny.html`, `dynamiczny.html`, `minimalny.html` and
`naturalny.html` are **deliberately outside this design system**. Each one is a
fictional brand (Atlas, Lumi, Puls, Rytm, Nurt) whose job is to look unlike FitPage and
unlike each other, so a client can pick a direction before the brief. Their
palettes, fonts (Oswald, Nunito, Archivo, Cormorant Garamond, Newsreader,
Hanken Grotesk, self-hosted in `szablony/fonty/`), radii and type ramps live in each file's own `:root`
and are not drift. Rules that still apply to them: WCAG AA contrast, `44px`
touch targets, no horizontal scroll from `320px`, headings that scale with
the viewport (`min(vw, rem)`) so 200% text never pushes them off screen,
motion only under `prefers-reduced-motion: no-preference`, the thin
in-flow "Przykładowy projekt FitPage · marka fikcyjna" bar at the very top
(never `position: fixed`), a different hero headline per template, and no
profession or discipline named in the copy. Design-system detector findings
(`design-system-color`, `design-system-font`, `design-system-font-size`,
`design-system-radius`) on these five files are expected and not to be
"fixed" toward FitPage. `naturalny.html` is the only template with
photographs: licensed stand-ins (CC BY 2.0, Wikimedia Commons, no
recognisable faces) in `szablony/zdjecia/`, credited in its footer, and its
reviews carry a visible "Przykładowe opinie" label on top of the fictional-brand bar.

## Do's and Don'ts

### Do:
- **Do** keep the canvas flat — one solid color on `body`, no gradient, no
  per-section repaint.
- **Do** separate sections with padding/margin only, never a box.
- **Do** verify body and secondary text clears 4.5:1 on Canvas — and re-check
  independently anywhere a color sits on a *different* surface (the footer,
  the accent fill, a hover state); a pair that passes on Canvas can still fail
  elsewhere, and light and dark canvases carry different risks; see The Error
  and Ivory entries above for two places this already mattered.
- **Do** keep Bottle Green rare: the next action, links, focus rings, step
  numbers. Running copy stays Text Muted / Text Primary.
- **Do** use the single `4px` radius (`--r-*` tokens) for every UI corner and
  keep circles only for circular elements.
- **Do** gate every animation behind the `.js` class and `prefers-reduced-motion`,
  with the content fully visible and usable when both are off.
- **Do** put a `2px` Bottle Green focus outline (`outline-offset: 1–2px`) on
  every interactive element.
- **Do** draw custom controls (checkbox, `<details>` markers, icons) from scratch
  in the light palette instead of styling native chrome.
- **Do** define shapes with the hairline border — fills are almost invisible on
  their own.

### Don't:
- **Don't** ship the template look: no stock hero photo, no grid of identical
  rounded cards, no gradient-filled buttons. This is the one confirmed
  anti-reference.
- **Don't** give a section its own background, border, blur, or radius of any
  kind — no panel, no card, no translucent fill. Sections are pure spacing.
  (The footer, `#16211B`, is the sole opaque exception, and the small
  component-level cards — portfolio, steps, form fields — keep their own
  faint fill; neither is a section-level panel.)
- **Don't** use Bottle Green for large fills or runs of text; its scarcity is
  the point.
- **Don't** add a second accent hue. Green + neutral only; Error red (`#A13333`)
  is a state color, not an accent.
- **Don't** introduce or assume a *page* dark theme. The system is light-only
  by deliberate choice — this is not a default awaiting a dark variant. This
  doesn't prohibit a single, disclosed, self-contained dark component (the
  terminal panel in "O nas" — see Colors and Components) that stays
  literal-colored and never becomes a reusable token or a toggle; it does
  prohibit a `--dark` token set, a `prefers-color-scheme` branch, or a
  second component picking up dark styling by imitation.
- **Don't** load a web font to "fix" the typography; weight and tracking carry the
  hierarchy.
- **Don't** let a shadow sit on a resting surface (portfolio card and the
  terminal panel excepted) — shadows otherwise mean hover or `:target`.
- **Don't** reuse the standard Leaf Green link color inside the footer — it
  fails contrast there. Use Ivory.
