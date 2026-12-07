---
version: alpha
name: Letterboxd
website: "https://letterboxd.com"
description: >-
  A film-diary social network built on a near-black charcoal canvas ("#14181c"
  with "#12161a" poster wells) where movie artwork carries every drop of
  chroma and the chrome stays achromatic. Letterboxd Green ("#00e054") tags
  the rating dots and poster hover outlines, while the slightly darker
  "#00ac1c" fills the "Get started" CTA pill and hovers up to "#00c030" —
  three discrete greens, each scoped to a single role. Type runs a three-family
  ladder: TiemposHeadlineWeb serif at "36px" / weight "700" for the hero,
  GraphikWeb sans at "11–18px" for chrome and CTAs (with uppercase nav links
  at "1px" tracking), and TiemposTextWeb serif at "15px" / weight "400" for
  member reviews — the type system itself separates editorial body from
  application chrome.
seo:
  title: "Letterboxd Design Tokens: Charcoal and Three Greens"
  metaDescription: "Letterboxd's dark charcoal canvas lets posters carry the color, with three scoped greens and Tiempos Headline type. For React, Next.js and AI tools."
  tags:
    - "Social & Community"
    - "Music, Video & Streaming"
  highlights:
    - "Near-black film canvas — base '#14181c' with even deeper '#12161a' poster wells so theatrical artwork carries all chroma"
    - "Three-green ladder — '#00e054' for rating dots and poster outlines, '#00ac1c' for the resting CTA fill, '#00c030' on hover, '#009926' on press"
    - "Serif-display, sans-chrome, serif-body — TiemposHeadlineWeb for hero ('36px' / weight '700'), GraphikWeb for nav and CTAs, TiemposTextWeb for member reviews"
    - "Uppercase nav voice — '11–13px' GraphikWeb at weight '700' with '1px' (8% em) letter-spacing distinguishes top-bar links from running content"
    - "Pill-and-radius mix — '15px' search-input pill against '4px' button rounding, '3px' control radius, and a flat '0.5rem' panel corner; no full-pill geometry"
    - "Link blue, not green — body links resolve to '#ddeeff' at rest, hover to '#40bcf4', active to '#209ce4', preserving green as a brand-and-rating signal"
  lastUpdated: "2026-05-13"
  author:
    name: "Dov Azencot"
    url: "https://x.com/dovazencot"
  opening: |
    Letterboxd's homepage is a film-diary built on a near-black canvas: the page background renders at "#14181c" and individual poster wells drop one stop further to "#12161a" so the only object on screen carrying real chroma is the theatrical poster artwork itself. Letterboxd Green is a three-step ladder rather than a single hex — "#00e054" tags the rating dots and the green outline that appears on the focused-poster overlay, "#00ac1c" fills the resting "Get started — it's free!" CTA pill, "#00c030" is the hover state, and "#009926" the pressed state. Where a streaming competitor would crowd the homepage with feature shelves, Letterboxd treats the page as a horizontal stack of poster rails, member-review cards, and a journal/news strip — the chrome itself recedes so the social diary becomes the foreground.

    This page packages the Letterboxd homepage chrome into a single DESIGN.md file built on the Google Labs spec. Inside: 22 color tokens grouped into brand-green, link-blue, semantic, surface, ink, and hairline roles; 11 typography levels covering three font families (TiemposHeadlineWeb display serif, TiemposTextWeb review serif, GraphikWeb chrome sans, with PitchSansWeb monospace held in reserve); 6 corner radii anchored on the "3px" control radius and the "0.5rem" panel default; an 8-step spacing scale built around the "10px" / "15px" core measurements; and 19 component recipes covering the green CTA pill, the rounded search input, dark poster cards with green focus outlines, member-review rows with serif body, the uppercase nav strip, and the journal/news card grid.

    Feed the file to Claude, Cursor, or GitHub Copilot and the agent writes social-diary components that match Letterboxd's voice — three-green ladder on charcoal, serif-display over sans-chrome, uppercase nav, "3px" controls — rather than a generic dark dashboard theme. Or reference the tokens directly: every hex, font-stack, radius, and component recipe is a quoted DESIGN.md value ready for Tailwind config, CSS variables, or your own library. The system is worth studying for its three-typeface discipline — a display serif, a chrome sans, and a body serif each scoped to one job — and for the way a single accent color subdivides into a four-step interaction ladder rather than collapsing into one flat brand token.
  related:
    - href: "/design"
      title: "Browse all design systems"
      description: "The full directory of DESIGN.md files on shadcn.io, with live mockups for each."
    - href: "https://letterboxd.com"
      title: "Letterboxd — official site"
      description: "The social film-diary platform this DESIGN.md was extracted from."
    - href: "https://github.com/google-labs-code/design.md"
      title: "The DESIGN.md specification"
      description: "Google Labs' open spec for machine-readable design system files — the format this page is built on."
  questions:
    - id: "primary-color"
      title: "What is Letterboxd's primary brand color and how is it used?"
      answer: "Letterboxd Green is a four-step ladder rather than one hex. '#00e054' (the vivid green) appears 24 times as a border tint on the poster-overlay focus state and on the rating-icon glyph fill. '#00ac1c' is the resting fill of the 'Get started — it's free!' primary CTA pill. '#00c030' is the CTA hover surface (also the rating-icon stroke color at 13 occurrences). '#009926' is the pressed/active state. The chrome reserves these greens exclusively for brand identity and rating semantics — body links resolve to a separate blue ladder ('#ddeeff' rest, '#40bcf4' hover, '#209ce4' active) so green never collides with hypertext."
    - id: "dark-mode"
      title: "Does Letterboxd's design system have a light mode?"
      answer: "No — the public homepage is dark-only. The base canvas is '#14181c' (extracted as '--theme-background-color') with poster wells one stop deeper at '#12161a' and the panel-low-contrast surface at '#556677'. The achromatic ramp is a six-step ladder of cool-blue grays ('#99aabb' / '#8899aa' / '#778899' / '#667788' / '#556677' / '#445566'), all sharing a hue around 248° in OKLCH — every gray on the page is the same blue-tinted neutral at a different lightness. Inverting to light would dismantle the cinema-dark identity that lets poster artwork carry the page."
    - id: "typography"
      title: "What typefaces does Letterboxd use, and what if they're unavailable?"
      answer: "Three families ship in the system. TiemposHeadlineWeb (a serif by Klim Type Foundry) carries the hero at '36px' / weight '700' / '48px' line-height. TiemposTextWeb (the body serif from the same family) renders member-review prose at '15px' / weight '400' / '25px' line-height. GraphikWeb (a sans by Commercial Type) covers every piece of chrome — nav at '13px' / weight '700' / '1px' tracking uppercase, CTAs at '18px' / weight '700', metadata at '12px' / weight '400'. A PitchSansWeb monospace ('Menlo, Droid Sans Mono' fallback) is declared for code but unused on the homepage. If Tiempos is unavailable, Georgia is the licensed fallback already in the stack; Source Serif 4 is the closest open substitute. If GraphikWeb is unavailable, Inter at the same weights preserves the chrome voice."
    - id: "shape-language"
      title: "Why does Letterboxd mix '15px' pill inputs with '4px' button rounding?"
      answer: "The radii are scoped by component family rather than a single rounded language. The global search input at the top of the page renders as a '15px' pill (input is '30px' tall, so '15px' equals full-pill). The primary CTA pill carries a softer '4px' radius. Interactive controls sit at '3px' ('--control-legacy-border-radius'), poster meta tags at '2px', avatars at '100%', and content panels at '0.5rem' / '8px' ('--panel-border-radius-default'). The mix reads intentionally: pills are for search and freeform input, gentle rounded rectangles are for action and surface, and circles are reserved for avatars and play-button glyphs. There is no full-pill button anywhere in the chrome."
    - id: "gray-ladder"
      title: "Why are all the grays the same blue?"
      answer: "Every neutral on the page sits at hue 248° in OKLCH — a cool blue tint applied to a six-step lightness ladder: '#99aabb' (body text, 780 occurrences), '#8899aa', '#778899', '#667788' (metadata, 660), '#556677', '#445566' (low-contrast panel, 6). Letterboxd never uses a true neutral gray; the whole achromatic ramp shifts toward blue to harmonize with cinema-poster artwork (which tends to lean warm) and with the green-and-blue brand voltage. The result is that the chrome feels like a single cool atmosphere rather than a stack of independent grays."
    - id: "use-in-project"
      title: "Can I use this DESIGN.md to build a React film, journal, or social-diary app?"
      answer: "Yes — the file is structured for AI ingestion. Feed it to Claude, Cursor, or any agent that reads structured tokens and it will reproduce the three-green ladder, serif-display / sans-chrome split, uppercase nav voice, and '3px' control geometry rather than defaulting to a generic shadcn theme. You can also reference tokens directly: every color, font-stack, radius, and component recipe is a quoted value ready for Tailwind config, CSS variables, or a component library. The 19 component recipes cover the homepage surface area — green CTA, search-pill input, dark poster card with green focus outline, member-review row, journal/news card, uppercase nav strip, and the cool-blue gray ladder for text and dividers."
    - id: "known-gaps"
      title: "What's missing from this DESIGN.md spec?"
      answer: "Several items documented in the Known Gaps section: the five-star rating widget's interaction states (hover, half-star, locked); the heart 'like' button (orange '#ff9933') and watch-list bookmark glyphs in their active states; the activity-feed item types beyond the homepage member-review row; the profile-and-friends pages, which use a denser two-column layout not visible on the marketing homepage; motion timings beyond the two captured easings ('cubic-bezier(.19, 1, .22, 1)' ease-out-expo and 'cubic-bezier(.175, .885, .32, 1.275)' ease-out-back); the mobile bottom-rail navigation ('50px' tall) which lives in a separate component shell; and the destructive-action red ladder ('#ec1200' hover / '#c40f00' pressed) which exists in CSS variables but never renders on the public homepage."

colors:
  brand-green: "#00e054"
  brand-green-hover: "#00c030"
  brand-green-surface: "#00ac1c"
  brand-green-active: "#009926"
  brand-green-shadow: "#007403"
  brand-orange-content: "#ff8000"
  brand-orange-surface: "#ee7000"
  like-orange: "#ff9933"
  link-rest: "#ddeeff"
  link-hover: "#40bcf4"
  link-active: "#209ce4"
  destructive-hover: "#ec1200"
  destructive-active: "#c40f00"
  canvas: "#14181c"
  surface-poster: "#12161a"
  surface-elevated: "#283038"
  surface-panel: "#445566"
  surface-divider: "#2c3440"
  surface-inset: "#202830"
  ink-heading: "#ffffff"
  ink-high-contrast: "#d8e0e8"
  ink-strong: "#aabbcc"
  ink-body: "#99aabb"
  ink-medium: "#8899aa"
  ink-metadata-strong: "#778899"
  ink-metadata: "#667788"
  ink-low-contrast: "#556677"
  control-shadow: "#000000"
  on-green: "#ffffff"

typography:
  hero-display:
    fontFamily: "TiemposHeadlineWeb, Georgia, serif, ColorEmoji"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: normal
  section-title:
    fontFamily: "TiemposTextWeb, Georgia, serif, ColorEmoji"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 27.5px
    letterSpacing: normal
  review-body:
    fontFamily: "TiemposTextWeb, Georgia, serif, ColorEmoji"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 25px
    letterSpacing: normal
  display-light:
    fontFamily: "GraphikWeb, -apple-system, BlinkMacSystemFont, sans-serif, ColorEmoji"
    fontSize: 24px
    fontWeight: 300
    lineHeight: 24px
    letterSpacing: normal
  display-regular:
    fontFamily: "GraphikWeb, -apple-system, BlinkMacSystemFont, sans-serif, ColorEmoji"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: normal
  button-primary:
    fontFamily: "GraphikWeb, -apple-system, BlinkMacSystemFont, sans-serif, ColorEmoji"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: normal
  body-strong:
    fontFamily: "GraphikWeb, -apple-system, BlinkMacSystemFont, sans-serif, ColorEmoji"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 22.5px
    letterSpacing: normal
  body:
    fontFamily: "GraphikWeb, -apple-system, BlinkMacSystemFont, sans-serif, ColorEmoji"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19.5px
    letterSpacing: normal
  meta:
    fontFamily: "GraphikWeb, -apple-system, BlinkMacSystemFont, sans-serif, ColorEmoji"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: normal
  nav-link-uppercase:
    fontFamily: "GraphikWeb, -apple-system, BlinkMacSystemFont, sans-serif, ColorEmoji"
    fontSize: 13px
    fontWeight: 700
    lineHeight: 17px
    letterSpacing: 1px
    textTransform: uppercase
  section-cap-uppercase:
    fontFamily: "GraphikWeb, -apple-system, BlinkMacSystemFont, sans-serif, ColorEmoji"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 13.75px
    letterSpacing: 0.825px
    textTransform: uppercase
  code:
    fontFamily: "PitchSansWeb, Menlo, 'Droid Sans Mono', 'Lucida Console', Consolas, Monaco, monospace, ColorEmoji"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19.5px
    letterSpacing: normal

rounded:
  none: "0px"
  poster-meta: "2px"
  control: "3px"
  button: "4px"
  panel-default: "8px"
  panel-large: "16px"
  search-pill: "15px"
  circle: "100%"

spacing:
  xxs: "4px"
  xs: "5px"
  sm: "6px"
  md: "10px"
  base: "11px"
  lg: "15px"
  xl: "20px"
  xxl: "24px"
  jumbo: "32px"

components:
  button-primary:
    backgroundColor: "{colors.brand-green-surface}"
    textColor: "{colors.on-green}"
    typography: "{typography.button-primary}"
    rounded: "{rounded.button}"
    padding: "0px 24px"
    height: "42px"
  button-primary-hover:
    backgroundColor: "{colors.brand-green-hover}"
    textColor: "{colors.on-green}"
    typography: "{typography.button-primary}"
    rounded: "{rounded.button}"
  button-primary-active:
    backgroundColor: "{colors.brand-green-active}"
    textColor: "{colors.on-green}"
    typography: "{typography.button-primary}"
    rounded: "{rounded.button}"
  button-default:
    backgroundColor: "{colors.surface-panel}"
    textColor: "{colors.ink-strong}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.control}"
    padding: "6.5px 13px"
  button-default-hover:
    backgroundColor: "{colors.ink-metadata}"
    textColor: "{colors.ink-heading}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.control}"
  search-input:
    backgroundColor: "{colors.ink-heading}"
    textColor: "{colors.ink-low-contrast}"
    typography: "{typography.meta}"
    rounded: "{rounded.search-pill}"
    padding: "6px 30px 6px 10px"
    height: "30px"
  text-input:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.ink-heading}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "6.5px 13px"
    height: "32px"
  top-nav:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink-high-contrast}"
    typography: "{typography.nav-link-uppercase}"
    height: "72px"
  nav-link:
    backgroundColor: "transparent"
    textColor: "{colors.ink-high-contrast}"
    typography: "{typography.nav-link-uppercase}"
    padding: "6px 0px 0px"
  poster-card:
    backgroundColor: "{colors.surface-poster}"
    textColor: "{colors.ink-heading}"
    rounded: "{rounded.poster-meta}"
    border: "1px solid {colors.surface-poster}"
  poster-card-focused:
    backgroundColor: "{colors.surface-poster}"
    textColor: "{colors.ink-heading}"
    rounded: "{rounded.poster-meta}"
    border: "3px solid {colors.brand-green}"
  hero-heading:
    backgroundColor: "transparent"
    textColor: "{colors.ink-heading}"
    typography: "{typography.hero-display}"
    padding: "0"
  review-card:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink-body}"
    typography: "{typography.review-body}"
    rounded: "{rounded.panel-default}"
    padding: "16px 20px 18px"
  panel-surface:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.ink-strong}"
    rounded: "{rounded.panel-default}"
    padding: "16px 20px 18px"
  panel-low-contrast:
    backgroundColor: "{colors.surface-panel}"
    textColor: "{colors.ink-strong}"
    rounded: "{rounded.panel-default}"
  divider:
    backgroundColor: "{colors.surface-divider}"
    height: "1px"
  rating-dot:
    backgroundColor: "transparent"
    textColor: "{colors.brand-green-hover}"
    border: "1px solid {colors.brand-green}"
    rounded: "{rounded.circle}"
  body-link:
    backgroundColor: "transparent"
    textColor: "{colors.link-rest}"
    typography: "{typography.body}"
  body-link-hover:
    backgroundColor: "transparent"
    textColor: "{colors.link-hover}"
    typography: "{typography.body}"
  avatar:
    backgroundColor: "{colors.surface-poster}"
    rounded: "{rounded.circle}"
    border: "0"
---

## Overview

Letterboxd's homepage is a cinema-dark social diary — a "#14181c" canvas with even deeper "#12161a" poster wells stacking horizontally as rails of theatrical artwork, member-review rows, and a journal-and-news strip across the bottom. Where most social platforms run a single brand accent flat across every interactive surface, Letterboxd splits its green into a **four-step interaction ladder**: "#00e054" tags the rating glyph and the poster-overlay focus outline (24 occurrences), "#00ac1c" fills the resting "Get started" CTA pill, "#00c030" carries the hover state (also the rating-icon stroke at 13 occurrences), and "#009926" the pressed surface. Each step is a discrete CSS variable on `:root` — `--theme-brand-green-content-color`, `--theme-button-primary-surface-color`, `--theme-brand-green-hover-surface-color`, `--theme-brand-green-active-surface-color` — rather than a JS-computed darken.

Type runs a **three-family ladder** that maps function to typeface. **TiemposHeadlineWeb** (Klim's serif display family) carries the hero at "36px" / weight "700" / "48px" line-height — the single weight-700 serif in the system. **TiemposTextWeb** (the body serif from the same family) renders member-review prose at "15px" / weight "400" / "25px" line-height, treating user reviews as editorial body rather than UI text. **GraphikWeb** (Commercial Type's neutral sans) covers every piece of chrome: nav at "13px" / weight "700" with "1px" letter-spacing uppercase, primary CTAs at "18px" / weight "700", metadata at "12px" / weight "400", and the lightest weight-300 token at "24px" for the hero supporting line. **PitchSansWeb monospace** is declared but never renders on the homepage.

The shape language is **scoped, not unified**. There is no single rounded vocabulary; instead, each component family carries its own radius. The global search input renders as a "15px" pill (the input is "30px" tall, so the radius equals full-pill), while the primary CTA softens to "4px" — the input is freeform, the action is rectangular. Interactive controls sit at "3px" ("--control-legacy-border-radius"), poster meta tags at "2px", avatars at "100%", and content panels at "0.5rem" / "8px". The mix reads intentionally: pills for search, gentle rectangles for action, circles only for avatars. Where most film and streaming systems collapse to a single radius for visual unity, Letterboxd lets each family signal its own role.

**Key Characteristics:**
- Three-tier dark canvas: "#14181c" page background, "#12161a" poster wells one stop deeper, "#283038" elevated panel surface. Poster artwork carries chroma; the chrome never does.
- Four-step green ladder: rest fill "#00ac1c", hover "#00c030", active "#009926", brand tag "#00e054". Rating glyphs use the lighter "#00e054" and "#00c030"; CTA surfaces use the darker pair.
- **Cool-blue gray ladder**: every neutral sits at OKLCH hue 248° — "#99aabb" body text (780 occurrences), "#8899aa", "#778899", "#667788" metadata (660), "#556677", "#445566" low-contrast panel. There is no true neutral gray anywhere.
- Three-family typographic ladder: TiemposHeadlineWeb (hero), TiemposTextWeb (review body), GraphikWeb (chrome). Each scoped to one job.
- Link voice in blue, not green: "#ddeeff" link-rest, "#40bcf4" link-hover, "#209ce4" link-active. Green stays reserved for brand and rating semantics.
- **Uppercase nav voice**: 11–13px GraphikWeb at weight 700 with 1px (≈8% em) letter-spacing transforms the top bar into a "label" register distinct from body text.
- Mixed radius vocabulary: "15px" pill inputs, "4px" CTA buttons, "3px" legacy controls, "2px" poster-meta tags, "0.5rem" panels, "100%" avatars. No full-pill buttons exist.
- Heavy black-25% shadow under poster overlays: "rgba(0,0,0,.25)" via `--theme-control-shadow-color`, plus a "rgba(20,24,28,.125)" canvas-tinted shadow on default poster overlays.

## Colors

### Brand & Accent
- **Letterboxd Green** (`{colors.brand-green}` — "#00e054") — frequency 24. Used as border (24). The vivid brand tag on the poster-overlay focus outline and the rating-icon glyph color. Reserved for brand-identity moments, not interactive surfaces.
- **Green Hover** (`{colors.brand-green-hover}` — "#00c030") — frequency 13. Used as text (6), border (6), bg (1). The CTA hover surface, and the resting stroke on the rating-icon glyph. The middle voltage in the green ladder.
- **Green Surface** (`{colors.brand-green-surface}` — "#00ac1c") — frequency 1. Used as bg (1). The resting fill on the "Get started — it's free!" primary CTA pill — the only place this hex appears as a background fill.
- **Green Active** (`{colors.brand-green-active}` — "#009926") — declared in `--theme-button-primary-active-surface-color` and `--theme-brand-green-active-surface-color`. The pressed-state CTA fill; doesn't render at rest.
- **Green Shadow** (`{colors.brand-green-shadow}` — "#007403") — declared in `--theme-button-primary-content-shadow-color`. A 1px text-shadow under the white CTA label to give the green pill a slight pressed-letterpress quality.
- **Brand Orange** (`{colors.brand-orange-content}` — "#ff8000") — declared in `--theme-brand-orange-content-color`. Reserved for promotional / Pro-tier accents; doesn't render on the public homepage.
- **Like Orange** (`{colors.like-orange}` — "#ff9933") — declared in `--theme-like-icon-color`. The heart-glyph fill on liked reviews; absent from the homepage above the fold.

### Link Blue
- **Link Rest** (`{colors.link-rest}` — "#ddeeff") — frequency 83. Used as text (22), border (22), shadow (39). The resting color for body links, declared as `--theme-body-link-content-color` and `--panel-content-link`.
- **Link Hover** (`{colors.link-hover}` — "#40bcf4") — declared in `--link-interaction-color` and `--theme-body-link-hover-content-color`. The cyan body-link hover state.
- **Link Active** (`{colors.link-active}` — "#209ce4") — declared in `--link-interaction-active-color` and `--theme-heading-active-content-color`. The pressed/active link surface; also the focus-outline color at `max(2px, .125rem) solid rgba(32,156,228, .9)`.

### Surface
- **Canvas** (`{colors.canvas}` — "#14181c") — frequency 75 (clustered with "#12161a"). Used as bg (40), shadow (25), gradient (10). The base page background, declared in `--theme-background-color`.
- **Poster Well** (`{colors.surface-poster}` — "#12161a") — Part of the same cluster. Used in `--poster-background-color` and `--poster-placeholder-background` — the recessed well behind every theatrical poster.
- **Elevated** (`{colors.surface-elevated}` — "#283038") — frequency 24. Used as text (12), border (12). The `--theme-surface-color` for elevated panel containers and dialog surfaces.
- **Panel** (`{colors.surface-panel}` — "#445566") — frequency 6. Used as bg (6). The `--panel-background` for low-contrast secondary panels, default-button fills, and the rest surface for the `--theme-fill-color` token.
- **Divider** (`{colors.surface-divider}` — "#2c3440") — frequency 4. Used as bg (3), gradient (1). The 1px rule between sections, declared in `--panel-divider` and `--theme-separator-secondary-color`.
- **Inset** (`{colors.surface-inset}` — "#202830") — frequency 12. Used as bg (12). The recessed poster-inset background ("--poster-inset-background") and no-image poster placeholder.

### Ink (cool-blue gray ladder)
- **Heading White** (`{colors.ink-heading}` — "#ffffff") — frequency 266. Used as text (129), border (129), shadow (7). The `--theme-heading-content-color` and `--panel-heading` — every section heading, the CTA label, the hover state for default buttons and interactable elements.
- **High-Contrast Ink** (`{colors.ink-high-contrast}` — "#d8e0e8") — frequency 24. Used as text (12), border (12). The `--panel-content-high-contrast` and `--theme-interactable-active-content-color` — slightly off-white for active interactable text where pure "#ffffff" would feel harsh.
- **Strong Ink** (`{colors.ink-strong}` — "#aabbcc") — frequency 82. Used as text (41), border (41). The `--theme-body-high-contrast-content-color` and `--panel-content` — the workhorse body text on elevated panels.
- **Body Ink** (`{colors.ink-body}` — "#99aabb") — frequency 780. Used as text (390), border (390). The dominant body text color, declared as `--theme-body-content-color` — every body paragraph and review byline on the page resolves to this hex.
- **Medium Ink** (`{colors.ink-medium}` — "#8899aa") — frequency 22. Used as text (11), border (11). The `--theme-body-low-contrast-content-color` and `--panel-outlined-border-color` — outlined-card borders and low-contrast body text.
- **Metadata Strong** (`{colors.ink-metadata-strong}` — "#778899") — frequency 38. Used as text (19), border (19). The `--theme-metadata-high-contrast-content-color` and `--theme-fill-hover-color` — metadata captions where the standard body color feels too prominent.
- **Metadata** (`{colors.ink-metadata}` — "#667788") — frequency 660. Used as text (342), border (318). The `--theme-metadata-content-color` — the second-most-frequent color on the page after body ink. Carries every minor caption, timestamp, and credit line.
- **Low-Contrast** (`{colors.ink-low-contrast}` — "#556677") — frequency 16. Used as text (8), border (8). The `--theme-metadata-active-content-color` — pressed-state metadata, and the search-input placeholder color.

### Semantic & Misc
- **Destructive Hover** (`{colors.destructive-hover}` — "#ec1200") — declared in `--theme-button-destructive-hover-surface-color`. The destructive-button hover surface; doesn't render on the public homepage.
- **Destructive Active** (`{colors.destructive-active}` — "#c40f00") — declared in `--theme-button-destructive-active-surface-color`. The pressed destructive state.
- **Control Shadow** (`{colors.control-shadow}` — "#000000") — frequency 73. Used as shadow (69), text (2), border (2). The `--theme-control-shadow-color` at "rgba(0,0,0, .25)" — every poster overlay and dialog drop-shadow on the canvas.

## Typography

### Font Family
The system runs **three families** scoped to discrete jobs. **TiemposHeadlineWeb** (Klim Type Foundry serif display) is declared as `--font-stack-tiempos-headline: TiemposHeadlineWeb, Georgia, serif, ColorEmoji` and carries the hero heading exclusively. **TiemposTextWeb** (the body serif from the same family) is declared as `--font-stack-tiempos-text: TiemposTextWeb, Georgia, serif, ColorEmoji` and renders member-review prose. **GraphikWeb** (Commercial Type sans) is declared as `--font-stack-graphik: GraphikWeb, -apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", Meiryo, sans-serif, ColorEmoji` and covers every piece of chrome — nav, CTAs, metadata, body sans, section heads. **PitchSansWeb monospace** is declared but never renders on the homepage.

The three-family separation is the most distinctive typographic move in the system: a serif display for the brand voice, a serif body for editorial review content, and a sans for application chrome. Most film and streaming sites collapse to one or two families; Letterboxd treats reviews as magazine copy.

### Hierarchy

| Token | Family | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---|---|---|---|---|
| `{typography.hero-display}` | TiemposHeadlineWeb | "36px" | 700 | "48px" | normal | The "Track films you've watched" hero heading |
| `{typography.section-title}` | TiemposTextWeb | "22px" | 700 | "27.5px" | normal | Section heads in review and journal rails |
| `{typography.review-body}` | TiemposTextWeb | "15px" | 400 | "25px" | normal | Member-review prose body |
| `{typography.display-light}` | GraphikWeb | "24px" | 300 | "24px" | normal | Hero supporting line — the only weight-300 token |
| `{typography.display-regular}` | GraphikWeb | "24px" | 400 | "24px" | normal | Display labels and counts |
| `{typography.button-primary}` | GraphikWeb | "18px" | 700 | "18px" | normal | "Get started" CTA pill label |
| `{typography.body-strong}` | GraphikWeb | "15px" | 700 | "22.5px" | normal | Bold sans body — review-card titles |
| `{typography.body}` | GraphikWeb | "13px" | 400 | "19.5px" | normal | Standard sans body — workhorse running text |
| `{typography.meta}` | GraphikWeb | "12px" | 400 | "18px" | normal | Metadata captions — credits, timestamps |
| `{typography.nav-link-uppercase}` | GraphikWeb | "13px" | 700 | "17px" | "1px" (uppercase) | Top-bar nav links — "Sign in", "Create account" |
| `{typography.section-cap-uppercase}` | GraphikWeb | "11px" | 400 | "13.75px" | "0.825px" (uppercase) | Section caps and small all-caps labels |
| `{typography.code}` | PitchSansWeb | "13px" | 400 | "19.5px" | normal | Monospace code — declared, unused on homepage |

### Principles
Display sits at **weight 700** for the serif hero; chrome sits at **weight 700** for CTAs, nav, and body emphasis; review prose sits at **weight 400**. The single weight-300 token is the GraphikWeb "24px" supporting line under the hero — used once per page, never elsewhere.

The **uppercase nav voice** is the system's most distinctive typographic gesture. Top-bar nav links render at "13px" / weight "700" / "1px" letter-spacing in all caps — roughly 8% em of tracking, generous for a sans, transforming the chrome from "labels" into a register that reads as architectural. Inline body text never uses uppercase.

### Note on Font Substitutes
If TiemposHeadlineWeb and TiemposTextWeb are unavailable, **Georgia** is the licensed fallback already in the stack; **Source Serif 4** is the closest open-source substitute that preserves the Klim character. If GraphikWeb is unavailable, **Inter** at the same weights preserves the chrome voice — tighten letter-spacing on the uppercase nav token from "1px" to "0.8px" to compensate for Inter's slightly wider glyphs.

## Layout

### Spacing System
- **Base unit:** 5px, with "10px" and "15px" as the two most-frequent core measurements (28 and 24 occurrences respectively).
- **Tokens:** `{spacing.xxs}` "4px" · `{spacing.xs}` "5px" · `{spacing.sm}` "6px" · `{spacing.md}` "10px" · `{spacing.base}` "11px" · `{spacing.lg}` "15px" · `{spacing.xl}` "20px" · `{spacing.xxl}` "24px" · `{spacing.jumbo}` "32px".
- **Review-card padding:** "16px 20px 18px" — the dominant card padding (6 occurrences), with extra bottom space for the review-meta strip.
- **Button padding:** "6.5px 13px" for default secondary buttons; "0px 24px" with a fixed "42px" height for the primary CTA pill.
- **Section gutters:** "20px" between major rails ("--spacing-xlarge"), "15px" between cards inside a rail ("--spacing-large"), "10px" between dense list rows ("--spacing-medium").

### Grid & Container
- **Site header height:** "72px" fixed at the top, carrying the wordmark, nav, search pill, and Sign In.
- **Bottom rail height:** "50px" reserved for the mobile bottom-navigation strip ("--layout-bottom-rail-height").
- **Page gutter:** `min(3.125%, 1.5rem)` — the page inline gutter scales with viewport width, capped at "1.5rem" / 24px.
- **Layout content gutter:** "20px" between content blocks.
- **Poster aspect:** "2 / 3" — the standard theatrical-poster ratio carried by every poster card on the page.
- **Backdrop aspect:** "16 / 9" — for hero and feature backdrops.

### Whitespace Philosophy
The system favors **rail compression** over vertical breathing room. Poster rails sit tightly against each other with "20px" gutters; the dark "#14181c" canvas provides visual rest between rails without large gaps. Where a streaming competitor stacks sections with 80–120px breathing room, Letterboxd treats the page as a continuous diary — every rail butts against the next.

## Elevation

| Level | Treatment | Use |
|---|---|---|
| Base (Level 0) | Flat `{colors.canvas}` ("#14181c") fill | Page background |
| Surface (Level 1) | Flat `{colors.surface-elevated}` ("#283038") fill | Elevated panels, dialog surfaces |
| Inset | Flat `{colors.surface-inset}` ("#202830") or `{colors.surface-poster}` ("#12161a") | Poster wells, no-image placeholders |
| Overlay (poster) | "rgba(20,24,28,.125)" box-shadow on poster overlay | The faint canvas-tinted shadow under hovered poster overlays |
| Control | "rgba(0,0,0, .25)" control shadow | Poster overlays, dialog elevation |
| Skeleton | Blur "0.125rem" with "calc(1/3)" opacity pulse | Loading skeleton fade-in |

**Shadow Philosophy:** Letterboxd uses a **two-tier shadow system**: a faint canvas-tinted shadow ("rgba(20,24,28,.125)") for default poster overlays so they feel "set into" the canvas, and a stronger black-25% shadow ("rgba(0,0,0, .25)") for control elevation and dialog lift. The canvas-tinted shadow is the distinctive move — most dark systems use pure-black shadows; Letterboxd reuses the page background hue at 12.5% opacity so the shadow vanishes into the canvas itself rather than reading as a separate object.

The focus outline runs `max(2px, .125rem) solid rgba(32,156,228, .9)` — the same `--link-interaction-active-color` blue used for pressed body links, applied as a 2px focus ring on every keyboard-focused control.

## Shapes

The system uses **six distinct radii**, each scoped to a component family:
- `{rounded.none}` ("0px") — hero heading and structural surfaces with no rounding.
- `{rounded.poster-meta}` ("2px") — poster meta tags and very small badges (`--poster-meta-border-radius`).
- `{rounded.control}` ("3px") — legacy controls and most secondary buttons (`--control-legacy-border-radius`).
- `{rounded.button}` ("4px") — the primary CTA pill and contemporary form controls.
- `{rounded.panel-default}` ("8px" / "0.5rem") — content panels, dialog surfaces, review cards (`--panel-border-radius-default`).
- `{rounded.panel-large}` ("16px" / "1rem") — large dialog panels (`--panel-border-radius-large`).
- `{rounded.search-pill}` ("15px") — the global search input, which equals full-pill at "30px" tall.
- `{rounded.circle}` ("100%") — avatars and circular play-button glyphs.

The mix reads intentionally: pills for freeform search input, gentle rectangles for action, circles only for avatars. There is no full-round button anywhere in the chrome.

## Components

### Buttons

**`button-primary`** — `{colors.brand-green-surface}` ("#00ac1c") fill, white text, GraphikWeb "18px" / weight "700" label, "4px" radius, "0×24px" padding, fixed "42px" height. The "Get started — it's free!" CTA. Carries a 1px text-shadow in `{colors.brand-green-shadow}` ("#007403") under the white label for a slight letterpress quality.

**`button-primary-hover`** — Same geometry, fill flips to `{colors.brand-green-hover}` ("#00c030"). The middle step in the green ladder.

**`button-primary-active`** — Same geometry, fill flips to `{colors.brand-green-active}` ("#009926"). The pressed state.

**`button-default`** — `{colors.surface-panel}` ("#445566") fill, `{colors.ink-strong}` ("#aabbcc") text, GraphikWeb "15px" / weight "700" label, "3px" radius, "6.5×13px" padding. Used for secondary actions and inline list controls.

**`button-default-hover`** — Same geometry, fill flips to `{colors.ink-metadata}` ("#667788"), text flips to `{colors.ink-heading}` ("#ffffff"). The hover lift on secondary buttons.

### Inputs

**`search-input`** — White fill ("#ffffff"), `{colors.ink-low-contrast}` ("#556677") placeholder text, GraphikWeb "12px" / weight "400", "15px" radius (full-pill at "30px" height), "6×30×6×10px" asymmetric padding (extra right padding for the magnifying-glass icon). The signature global search at the top-right of the site header.

**`text-input`** — `{colors.surface-elevated}` ("#283038") fill, white text, GraphikWeb "13px" / weight "400", "3px" radius, "6.5×13px" padding, "32px" height. Used for inline forms in account and review-entry surfaces.

### Navigation

**`top-nav`** — `{colors.canvas}` ("#14181c") fill, `{colors.ink-high-contrast}` ("#d8e0e8") text, "72px" fixed height. Houses the wordmark left, primary nav links center, search pill and Sign In right. No bottom border at rest — the green-tinted divider appears only when scrolled.

**`nav-link`** — Transparent fill, `{colors.ink-high-contrast}` ("#d8e0e8") text, GraphikWeb "13px" / weight "700" / "1px" letter-spacing uppercase, "6×0×0px" padding (extra top padding to align the cap height with the wordmark baseline). Hover flips text to white via `--theme-interactable-hover-content-color`.

### Cards & Surfaces

**`poster-card`** — `{colors.surface-poster}` ("#12161a") fill, "2px" radius (`{rounded.poster-meta}`), 1px self-fill border (so the card edge is invisible at rest). Holds theatrical poster artwork at a "2 / 3" aspect ratio.

**`poster-card-focused`** — Same geometry, but the 1px border is replaced by a **3px** `{colors.brand-green}` ("#00e054") border (`--poster-overlay-interaction-border-width: 3px`). The most distinctive interaction state in the system — the green outline reads as a tag rather than a hover lift.

**`hero-heading`** — Transparent fill, white text, TiemposHeadlineWeb "36px" / weight "700" / "48px" line-height. The hero "Track films you've watched. Save those you want to see. Tell your friends what's good." Renders without any padding or border — the type itself is the surface.

**`review-card`** — `{colors.canvas}` ("#14181c") fill, `{colors.ink-body}` ("#99aabb") body in TiemposTextWeb "15px" / weight "400" / "25px" line-height, "8px" radius (`{rounded.panel-default}`), "16×20×18px" padding (the dominant card-padding measurement, 6 occurrences). Each member-review row carries an avatar, member name (sans), review title (serif weight 700), star rating, and serif body.

**`panel-surface`** — `{colors.surface-elevated}` ("#283038") fill, `{colors.ink-strong}` ("#aabbcc") text, "8px" radius, "16×20×18px" padding. The default elevated panel for dialogs and content containers.

**`panel-low-contrast`** — `{colors.surface-panel}` ("#445566") fill, "8px" radius. Used for low-contrast secondary panels — outlined cards on dense pages.

### Misc

**`divider`** — `{colors.surface-divider}` ("#2c3440") fill, 1px height. Section separator used inside dialogs and detail pages.

**`rating-dot`** — Transparent fill, `{colors.brand-green-hover}` ("#00c030") stroke, `1px solid {colors.brand-green}` border, "100%" radius. The 5-star rating glyph element — the green outline is the signature rating cue.

**`body-link`** — Transparent fill, `{colors.link-rest}` ("#ddeeff") text, GraphikWeb "13px" / weight "400". The resting body-link color — pale blue rather than the brand green, which keeps green reserved for ratings and CTAs.

**`body-link-hover`** — Same geometry, text flips to `{colors.link-hover}` ("#40bcf4"). The cyan link hover, distinct from the brand-green ladder.

**`avatar`** — `{colors.surface-poster}` ("#12161a") fill, "100%" radius, "0" border at rest. Holds member-profile artwork on every review and activity row.

## Do's and Don'ts

### Do
- Reserve `{colors.brand-green}` ("#00e054") for rating glyphs and the poster-focus outline only. Use `{colors.brand-green-surface}` ("#00ac1c") for resting CTA fills — the lighter green never appears as a button background on the homepage.
- Use the **four-step green ladder** for any green interaction surface: rest "#00ac1c", hover "#00c030", active "#009926", brand-tag "#00e054". Don't collapse to a single green.
- Use `{colors.link-rest}` ("#ddeeff") for body links — Letterboxd's link color is **pale blue, not green**. Keeping green reserved for rating and CTA semantics is core to the visual system.
- Match the three-family typographic split: TiemposHeadlineWeb for hero, TiemposTextWeb for review prose, GraphikWeb for chrome. If you only have one family, use a serif for editorial body and a sans for chrome — the split itself is the move.
- Pad review cards at "16×20×18px" — the asymmetric extra "2px" on the bottom is the dominant card-padding measurement on the homepage and gives the review-meta strip room to breathe under the prose.

### Don't
- Don't use `{colors.brand-green}` ("#00e054") as a button background fill — it only renders as a 24-occurrence border tint on poster overlays and as the rating-icon glyph color. Use `{colors.brand-green-surface}` ("#00ac1c") for CTA fills instead.
- Don't apply the GraphikWeb uppercase nav voice (weight 700, "1px" letter-spacing) to body text — it's scoped to top-bar nav and small all-caps section caps only. Using it on running content breaks the chrome / content register.
- Don't use a true neutral gray (e.g., a flat 60% or 40% gray with zero chroma) anywhere — every neutral in the system shifts to OKLCH hue 248°. The grays you want are `{colors.ink-body}` ("#99aabb"), `{colors.ink-metadata}` ("#667788"), and the rest of the cool-blue ladder. A neutral gray reads off-brand because the surrounding chrome is uniformly cool-blue tinted.
- Don't use a "15px" radius on buttons — it's the global search-input pill ("30px" tall, so "15px" equals full-pill), not a generic rounding. CTAs use "4px"; secondary controls use "3px"; panels use "8px". Mixing the search-pill radius into the button family flattens the scoped radius vocabulary.
- Don't collapse the canvas-tinted shadow ("rgba(20,24,28,.125)") into pure black ("rgba(0,0,0,.25)"). The two-tier shadow system is deliberate — canvas-tinted for poster overlays so the shadow vanishes into the page, pure-black for control elevation where the shadow needs to read as a lift.

## Known Gaps

- **Rating widget interaction states:** the 5-star rating glyph has hover, half-star, and locked states not captured here — only the resting outline is extracted.
- **Like and watchlist glyphs:** the heart "like" button (`{colors.like-orange}` — "#ff9933") and the watch-list bookmark glyph appear in the CSS variable surface but don't render above the fold on the public homepage.
- **Activity-feed types:** the homepage shows member-review rows only; full activity-feed item types (list creation, member-follow, tag-add) live on profile pages.
- **Profile and friends pages:** the denser two-column layout for member profiles isn't represented in this homepage extraction.
- **Motion timings:** two easings are captured in `:root` — `cubic-bezier(.19, 1, .22, 1)` (ease-out-expo, the default) and `cubic-bezier(.175, .885, .32, 1.275)` (ease-out-back) — but per-component transition durations beyond the global "0.15s" dropdown fade and "0.33s" / "0.5s" timing-duration-in / timing-duration-out aren't itemized.
- **Mobile bottom rail:** the "50px" bottom-navigation strip (`--layout-bottom-rail-height`) lives in a separate component shell and isn't extracted as a recipe here.
- **Destructive-action ladder:** `{colors.destructive-hover}` ("#ec1200") and `{colors.destructive-active}` ("#c40f00") are declared in CSS variables but never render on the public homepage; the resting destructive surface is `{colors.surface-panel}` ("#445566") borrowed from the default-button stack.
- **PitchSansWeb monospace:** declared as `--font-stack-pitch-sans` but unused on the homepage; would surface in API documentation and embed-code blocks.

---

# Keveky additions

> Extensiones aprobadas para Keveky App. Se añaden aquí porque el archivo original
> solo documenta la home pública de Letterboxd (tema oscuro, sin app shell). Si hay
> conflicto, mandan los tokens originales de arriba. Ningún componente debe escribir
> un color, radio, fuente o espaciado literal: todo se consume desde variables CSS.

## 1. Light theme (derived)

The public system is dark-only. Keveky needs a light theme (RF-39), so the same
cool-blue ladder is inverted while keeping the hue family and the green/blue split.
The light canvas is warm paper (`#f7f5f0`) so poster artwork still carries the chroma,
and all inks keep the blue tint of the original ladder.

| Token | Dark (source) | Light (derived) |
|---|---|---|
| `canvas` | `#14181c` | `#f7f5f0` |
| `surface-poster` | `#12161a` | `#e9e5dc` |
| `surface-elevated` | `#283038` | `#ffffff` |
| `surface-panel` | `#445566` | `#d5cfc2` |
| `surface-divider` | `#2c3440` | `#ddd8cc` |
| `surface-inset` | `#202830` | `#eeebe4` |
| `ink-heading` | `#ffffff` | `#101418` |
| `ink-high-contrast` | `#d8e0e8` | `#1d252d` |
| `ink-strong` | `#aabbcc` | `#33404c` |
| `ink-body` | `#99aabb` | `#44515d` |
| `ink-medium` | `#8899aa` | `#56636f` |
| `ink-metadata-strong` | `#778899` | `#64717d` |
| `ink-metadata` | `#667788` | `#74808c` |
| `ink-low-contrast` | `#556677` | `#8b96a1` |
| `link-rest` | `#ddeeff` | `#1a5f86` |
| `link-hover` | `#40bcf4` | `#0d7fb8` |
| `link-active` | `#209ce4` | `#0a5f8c` |
| `brand-green` | `#00e054` | `#009926` |
| `brand-green-hover` | `#00c030` | `#00ac1c` |
| `brand-green-surface` | `#00ac1c` | `#007403` |
| `brand-green-active` | `#009926` | `#006020` |
| `brand-green-shadow` | `#007403` | `#004d16` |

Rationale: `#00ac1c` with white text is ~2.6:1, below WCAG AA. On light surfaces the
CTA fill darkens to `#007403` (white text ≈ 5.6:1) while the vivid `#009926` stays
reserved for stars and focus outlines. The light theme is selected with
`html[data-theme="light"]`; dark is the default and matches the source exactly.

## 2. Type substitutes

Tiempos and Graphik are licensed. Keveky ships open substitutes through `next/font`:
**Source Serif 4** replaces TiemposHeadlineWeb/TiemposTextWeb (hero, section titles,
review prose) and **Inter** replaces GraphikWeb (chrome, nav, CTAs, metadata). The
three-job split is preserved: serif display, serif editorial body, sans chrome.
Uppercase nav tracking stays at `1px`; Inter is slightly wider, so the mobile bottom
rail uses `0.6px` at `10px` to avoid overflow.

## 3. App shell & mobile bottom rail

- **Top bar (desktop ≥ 768px):** `72px` tall, canvas fill, wordmark left, uppercase
  nav center, avatar right. No border at rest; a `1px` `surface-divider` appears when
  the page is scrolled.
- **Wordmark:** `Keveky` in the serif display face at `24px` / weight `700`, followed
  by `App` in Inter at `10px` / weight `700` / `0.12em` uppercase tracking and
  `ink-metadata`. The small `App` stays visible at every breakpoint; there is no dot
  or other glyph between the two words.
- **Bottom rail (mobile):** fixed, `56px` content height plus
  `env(safe-area-inset-bottom)`, four slots — **Por ver**, **Vistas**, **Buscar**,
  then the green **Sorpréndeme** action in the thumb-reachable last position.
  Profile is not in the rail: it is reached from the avatar in the top bar. Label
  `10px` / weight `600` / `0.045em` tracking, icon `20px`.
  Active item uses `brand-green`, weight `700`, and a soft `brand-green` pill behind
  the icon; inactive `ink-metadata`. **Sorpréndeme** is the only filled control in
  the rail: a `40px` `brand-green` circle with `on-green` icon, lifted `8px`, a
  `canvas` ring and `shadow-control` so it reads as the primary action without
  competing with the active tab. It opens the random-pick sheet from any tab; the
  desktop header keeps the same action as a pill button.
- **Page gutters:** `min(3.125%, 1.5rem)`; content max width `1180px`.
- **Viewport lock:** `width=device-width`, `initial-scale=1`, `maximum-scale=1`,
  `user-scalable=no`, `viewport-fit=cover`. iOS Safari ignores the meta flags, so
  `ViewportLock` also cancels WebKit `gesture*` events and two-finger touch moves,
  and `html`/`body` set `overflow-x: clip` with `overscroll-behavior-x: none`:
  the app can never be zoomed or panned to empty canvas. One-finger scrolling and
  the horizontal chip rails keep working. Text fields keep the `16px` floor (§5)
  so focus never triggers the browser's own zoom.
- **Poster rails:** horizontal scroll-snap, `15px` gap, cards `140–180px` wide at a
  `2 / 3` ratio. Grid fallback: 2 columns mobile, 3–6 desktop.

## 4. Status language (pending vs watched)

The two states must differ by more than color (RF-12 / RNF-06):

| State | Poster | Badge | Extra cue |
|---|---|---|---|
| **Pendiente** | Full color, `2px` radius, canvas-tinted shadow | `Por ver` — `brand-green-surface` fill, `on-green` caps `10px` | Bookmark glyph |
| **Vista** | `grayscale(.85) brightness(.72)` | `Vista` — `surface-elevated` fill, `ink-strong` text, `1px` panel border | Check glyph + watched date |

Hover on a pending poster draws the signature `3px brand-green` outline. Hover on a
watched poster draws a `3px ink-low-contrast` outline instead, so the green tag never
signals something already seen.

## 5. App components

- **Primary CTA ("Sorpréndeme"):** `button-primary` recipe — `brand-green-surface`,
  `on-green` `15px`/600 label, full pill radius (`--shape-button`), `44px` min height,
  `18px` horizontal padding, `8px` icon gap. Hover `#00c030`, active `#009926`,
  pressed scale `0.97`. No text-shadow; see §5.1. Only the single principal action on
  a screen may use `.btn-block`; its height stays capped at `52px`.
- **Secondary buttons:** transparent fill with a `surface-divider` outline, pill
  radius, `44px` min height. Hover mixes 6% `ink-heading` into the canvas and
  strengthens the outline. Tertiary buttons (`.btn-ghost`) remove the outline and use
  text only.
- **Text inputs:** `surface-elevated` fill, `ink-heading` text, `12px` radius,
  `48px` min height, `12×16px` padding, **`16px` font size minimum**
  (`--control-font-input`). Focus ring: `link-active` at 2px. The 16px floor is
  deliberate: iOS Safari and Chrome Android zoom the whole page when a focused
  text field computes below 16px, and the zoom survives tab navigation. Never
  override it with a smaller `text-*` utility.
- **Search input:** full-pill radius, `48px` tall to satisfy touch targets, magnifier
  icon right, clear button inside. Same `16px` minimum; the pill shape, not a
  smaller font, is what keeps it compact.
- **Touch behavior:** buttons, links, chips and option rows set
  `touch-action: manipulation` to suppress the double-tap zoom without blocking
  pinch zoom. `viewport-fit=cover` plus `width=device-width` and `initial-scale=1`
  stay in `layout.tsx`; never add `user-scalable=no`.
- **Poster card:** `surface-poster` fill, `14px` radius, `2 / 3` aspect. A subtle
  `surface-divider` hairline replaces the shadow in dark theme; light theme uses the
  canvas-tinted shadow. Meta below the artwork: title `13px`/700 `ink-heading`, year
  `12px` `ink-metadata`, and the TMDB score as a `11px` `brand-green` star plus
  `TMDB 8.2` (`12px` `ink-metadata`). The watched personal rating (five `12px` stars)
  is appended after a separator so both ratings stay readable.
- **Star rating:** five `44×44px` targets, outline `ink-low-contrast`, filled
  `brand-green`; the rating itself is the only green-filled glyph in the app.
  Read-only stars render at `16px` with `brand-green`.
- **Bottom sheet / dialog:** canvas fill, `24px` top radius (`24px` all around on
  desktop), `surface-divider` hairline, `shadow-sheet`; scrim `rgba(6,8,10,.72)`
  with 3px blur.
- **Chips (sort/filter):** `36px` min height (with a `4px` expanded hit area), full
  pill radius, transparent at rest, `surface-panel` fill when selected; `13px`/600
  sentence case.
- **Empty state:** `panel-flat` with a `56px` serif glyph, `section-title`, one line
  of `ink-body`, and the primary CTA. Never a dead end.
- **Skeleton:** `surface-elevated` at `55–90%` opacity pulse, same geometry as the
  final card.
- **Attribution:** `12px` `ink-metadata` line with the TMDB mark/text, always visible
  on search and detail screens.
- **TMDB score:** the community score appears as a `12px` `brand-green` star plus
  `TMDB 8.2` in the detail metadata row, every search result, the add-to-list sheet,
  each poster card, the random-pick dialog and the detail side panel (there as a
  labelled `Calificación de TMDB` row with `8.2 / 10`; with no votes it reads
  `Sin datos`). The visible `TMDB` label keeps it distinct from the user's five-star
  rating, which remains the only interactive rating control. Scores use one decimal
  and the active locale's separator. See §5.2 for the non-negotiable contract.
- **Default avatar:** users without an uploaded image get a deterministic
  [blobatar](https://blobatar.dev) seeded by their username. It renders locally as
  an SVG `data:` URI (no network request), at `100%` radius over
  `surface-poster`, and the same username always produces the same face.

### 5.1 Contrast corrections (WCAG AA)

The raw homepage palette pairs white with `#00ac1c` (3.0:1) and `#778899` meta with
the raised panel (3.9:1); both fail AA for normal-size text. Keveky keeps the brand
hues but adjusts derived tokens, not geometry or type:

- Dark theme primary CTA and pending badge use `on-green` `#08170c` on `#00ac1c`
  (6.9:1); light theme uses white on `#007403` (5.6:1). This replaces the original
  white-on-`#00ac1c` label.
- Light theme meta tokens are `#64707c` / `#596572`; dark theme meta tokens are
  `#8e9baa` / `#a5b2c0`. Derived from the same cool-blue hue, dark enough for white
  panels and light enough for `surface-elevated` panels.
- Secondary buttons use an outline plus `ink-high-contrast`; hover mixes 6%
  `ink-heading` into the canvas, so the label never drops below AA.
- All corrections are token-level and apply to both themes.

### 5.2 TMDB score contract (do not remove)

The TMDB score was removed once during a visual pass and had to be restored. To keep
it from disappearing again, treat these rules as part of the product, not decoration:

- **Where it must appear:** every screen that shows a movie — search results, the
  add-to-list sheet, poster cards (`PosterCard`), the random-pick dialog, the detail
  header and the detail side panel. Adding a new movie surface means adding the
  score there too.
- **Format:** one decimal, locale-aware (`formatScore`). In Spanish (es-MX) the
  separator is a period (`8.2`), not a comma. Never round to an integer and never
  show `0.0`.
- **Two ratings, two meanings:** TMDB is the community score, rendered as a single
  `brand-green` star plus the visible `TMDB` label. The user's personal rating is
  `1–5` and remains the only interactive control. Never merge, replace or relabel
  one as the other.
- **No votes = no badge:** when TMDB reports `vote_count = 0` or an average outside
  `0–10`, hide the score (`scoreOf`/`normalizeVoteAverage` return `null`). Hiding it
  is correct; showing `0.0` is a bug.
- **Persistence:** `voteAverage` must survive the whole pipeline: TMDB mapper →
  candidate → `addMovie` → local storage → Supabase rows (`vote_average`) → back to
  the UI. Any new mapper or storage layer must round-trip it.
- **Regression guard:** `src/components/PosterCard.test.tsx` asserts the card shows
  `TMDB 8.3` with one decimal, hides it when there are no votes, and keeps the
  personal `1–5` rating separate. `src/lib/tmdb.test.ts`, `movies.test.ts`,
  `local.test.ts` and `mappers.test.ts` cover the data layer.
- **Checklist before closing a redesign:** search for `voteAverage` and confirm each
  hit still renders; visually check search, card, random pick and detail in both
  themes.

## 6. Icons

Lucide (`lucide-react`) at `20px` in the rail and `18px` inline, stroke `1.75`.
Icons are always paired with a text label in navigation and status badges, never the
sole carrier of meaning. Brand assets from Letterboxd are not used.

## 7. Motion

Global easing `cubic-bezier(.19, 1, .22, 1)`; control transitions `150–200ms`;
pressed state scales to `0.97`; poster hover scale `1.03` over `0.5s`; sheet entry
`200ms` translateY(24px)→0 with fade; all motion disabled under
`prefers-reduced-motion: reduce`.

## 8. Theme switching

`html[data-theme="dark" | "light"]` is set by an inline script before first paint
from the stored preference (`system` resolves via `prefers-color-scheme`). No
`dark:` utility is needed in components: every component reads the same tokens and
both themes inherit the scoped radius/typography system unchanged.

## 9. Visual refresh — pill controls and 4/8 rhythm

The first visual pass kept Letterboxd's tightly squared chrome. Keveky's mobile-first
screens felt heavy, so geometry and rhythm were re-tokenised without touching a single
color. This section supersedes the geometry values in §3 and §5.

| Token | Before | After | Reason |
|---|---|---|---|
| `--shape-button` | `4px` | `999px` | principal/secondary actions read as pills |
| `--shape-control` | `3px` | `12px` | inputs and option rows |
| `--shape-poster` | `2px` | `14px` | cards and posters feel softer |
| `--shape-panel` | `8px` | `16px` | content panels |
| `--shape-panel-large` | `16px` | `24px` | bottom sheets |
| `--shape-search` | `15px` | `999px` | true search pill at `48px` |
| `--control-height` | fixed `44px` | `44px` · compact `36px` · large `52px` | one scale for all controls |
| `--control-height-input` | `44px` | `48px` | comfortable mobile typing |
| `--control-padding-x` | `20px` | `18px` (compact `16px`) | tighter pills, same touch target |
| `--control-font` | `15/16px` | `15px` / weight `600` | calmer hierarchy |
| `--control-gap` | `6px` | `8px` | icon + label breathing room |
| spacing | base `5px` (5/6/10/11/15…) | `4/8/12/16/20/24/32/48` | predictable 4/8 rhythm |
| type scale | ad-hoc `9–38px` | `10/11/12/13/14/15/16/18/20/24/26/30/38` | consistent type steps |
| `--layout-bottom-rail` | `50px` | `56px` | icon + label + safe area |
| motion | `120–150ms` | `150–200ms` | short but perceptible |

Icon-only controls are circular at `40–44px`. The active bottom-rail item keeps the
green label and adds a soft green pill behind the icon, so state is carried by shape,
weight and color. The bottom rail, sheets and main content padding all consume
`env(safe-area-inset-bottom)`; top bars consume `env(safe-area-inset-top)` plus a
`15px` gap (`--safe-top-gap`) so the wordmark never sits against the iPhone status bar or
Dynamic Island and the header blur starts below the notch. Header heights live on an
inner wrapper so the safe-area padding adds to the `56/72px` bar instead of eating it.


