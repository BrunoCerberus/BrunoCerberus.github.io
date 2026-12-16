# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a personal portfolio website for Bruno Mello, a Senior iOS & AI Engineer (on-device AI, local LLMs on Apple Silicon). It's a static site hosted on GitHub Pages at `brunomello.dev` (custom domain set by the `CNAME` file; `brunocerberus.github.io` redirects there). The design language is **GRAPHITE AURORA** — a dark-first visionOS / Spatial-Glass aesthetic.

## Tech Stack

- **HTML5** - Single page (`index.html`)
- **CSS3** - Custom styles with CSS variables for theming (`css/style.css`)
- **Vanilla JavaScript** - Interactive features and the motion engine (`js/main.js`)
- **No build system** - Static files served directly
- **Fonts (Google Fonts):** Bricolage Grotesque (display), Hanken Grotesk (body), Geist Mono (mono). Do NOT reintroduce Inter/Roboto/system display fonts.
- **Font Awesome 6** (CDN) for icons.

## Development

Open `index.html` directly in a browser or use any local server:

```bash
# Python
python -m http.server 8000

# Node.js
npx serve
```

## Deployment

Push to `master` branch - GitHub Pages auto-deploys from the root directory.

## Architecture

### Design System: GRAPHITE AURORA

A graphite void lit by one slow "breathing" aurora, with content floating as sheets of frosted glass.

**Color law (do not violate):** exactly ONE cold accent (`--accent` #7FB2FF) + ONE warm ember (`--ember` #FFB37A). Saturated color is reserved for glow / strokes / focus rings / display numerals only — never reading copy. Ember is rationed to ~5% of surface (current-role beacon, the single `.stat--ember` tile, primary CTA, footer). Reading text uses `--text-primary` / `--text-muted` (WCAG-AA verified over glass); `--text-faint` is decorative-only (hairlines, inactive icons).

### Theming System
- Two themes: **dark is the default** (`:root, [data-theme="dark"]`), **light is a porcelain twin** (`[data-theme="light"]`). Never pure white.
- Theme is set **before paint** by an inline `<head>` script (also adds the `js` class), persisted via `localStorage`, and toggled in `js/main.js` (updates `aria-pressed` + `<meta name="theme-color">`).
- Depth is a 5-rung z-ladder of opaque planes: `--void-floor` → `--canvas` → `--plane-mid` → `--plane-raised` → `--plane-near`. Every glass pane sits over a named plane so contrast holds even if `backdrop-filter` fails.

### Key CSS Patterns
- **Glass material:** base `.glass` (specular bevel via inset shadows) + three blur tiers `.glass--thin` / `.glass--card` / `.glass--thick`. `.glass-well` is a recessed inset surface (logos, form inputs). An `@supports not (backdrop-filter)` block provides solid fallbacks.
- **Spatial environment:** a single fixed `.env` layer behind everything — `.env-void` gradient, `.env-aurora` orbs, `.env-stars`, `.env-grain`, `.env-vignette`, and a `.cursor-light` orb that refracts through the glass.
- **Continuous-corner radii** (`--r-chip` … `--r-hero`) and an 8pt spacing scale (`--s1` … `--s11`).
- **Named easings:** `--ease-glass`, `--ease-emphatic`, `--spring-soft`, etc.
- **Responsive breakpoints:** 1024px, 768px, 480px.

### JavaScript Features (`js/main.js`, single IIFE)
- **Dirty-driven rAF loop** — idles when nothing moves; re-kicked by scroll / pointermove / resize / visibility. Keep layout reads (`getBoundingClientRect`, the timeline pour, `scrollHeight`) inside the scroll-gated branch, never every frame.
- **Cursor-as-light-source:** a lerped `.cursor-light` orb + `.cursor-halo` ring (fine pointers only).
- **Pointer tilt with internal depth:** `[data-tilt]` cards tilt toward the cursor; `.tz` children (`data-tz`) lift via `translateZ`.
- **Magnetic CTAs** (`[data-magnetic]`), **rack-focus** (`data-focus-group` → hovered sharpens, siblings get `.is-dimmed`).
- **Scroll-linked timeline pour:** `#timelineFill` height + `.tl-item.lit`; current role is `.is-now` (ember beacon).
- **Reveal on scroll:** `.reveal` / `.reveal-left` / `.reveal-right` / `.reveal-scale` → `.is-in` via `IntersectionObserver` (staggered by `data-d`).
- **Constellation links** — `drawConstellation()` loops over all `.constellation` containers (Education, Certifications), not a single hardcoded ID.
- **Role typewriter** — cycles through roles in `#roleText` (Senior iOS & AI Engineer, on-device AI, local LLMs). The reduced-motion fallback string in `main.js` must match the first role.
- Stats counter, FLIP nav pill, "Lens Calibration" loader, contact-form validation.
- **Globe** (`setupGlobe`) — lazy-loads [cobe](https://github.com/shuding/cobe) 2.0.1 from jsDelivr via dynamic `import()` when `#globe` nears the viewport. It runs its own rAF only while on screen and the tab is visible (not the shared dirty loop), auto-rotates unless reduced motion, spins on horizontal drag with inertia (`touch-action: pan-y` keeps vertical page scroll), and re-colors on `data-theme` changes via a MutationObserver. Arcs go from Brazil to San Jose (PayPal), New York (Venmo) and Boston (WHOOP).

### Page Sections (01–09)
Order in HTML: Hero → About → Experience → Skills → Selected Work → Education → Certifications → Writing → Location → Contact.
- **Hero** — eyebrow, animated name, role typewriter, description, CTAs (Get in touch, View experience, Resume download), code panel (`SummaryView.swift`, an illustrative on-device LLM streaming snippet).
- **About** — bio copy + 3 stat cards with animated counters.
- **Experience** — vertical timeline (`#timeline` + `#timelineFill`), 12 roles, ember beacon on current role. Bullets are enriched (~7-11 per role).
- **Skills** — 9 categories of chips, AI & ML first (AI & ML, Languages, iOS Frameworks, Architecture, Data & Backend, Tooling & DevOps, Testing & Analytics, Services & APIs, Design & Patterns). `data-d` staggers 0,1,2 per row.
- **Selected Work** — 4 project cards: Pulse featured (on-device LLM side project, links to GitHub), Venmo and WHOOP side by side, Klever full width (`.project--wide` reuses the featured row layout), glass-morphism, tilt.
- **Education** — 5 items in constellation grid (SVG dashed lines connect nodes).
- **Certifications** — 2 cards, reuse of `.constellation` / `.edu` classes.
- **Writing** — 3 article cards (1 featured spans full width), `.articles` grid matching project card pattern, linking to the article pages under `writing/<slug>/`.
- **Article pages** (`writing/<slug>/index.html`) — static copies of the dev.to posts with their own canonical URL, `BlogPosting` JSON-LD and the lightweight `css/article.css` (no motion engine). The dev.to posts point their canonical URL back here, so add new posts the same way and list each in `sitemap.xml`.
- **Location** — "World Citizen" copy + a glass window holding the 3D globe (`.globe-frame` / `.globe-stage` / `#globe`), with labels pinned by CSS anchor positioning.
- **Contact** — info rows (Email, LinkedIn, GitHub, Resume PDF) + validated form.

### Accessibility & graceful degradation
- A pre-paint **`js` class** on `<html>` gates hidden-by-default states (reveal/loader/hero lines) so the page is fully readable with JS disabled.
- `cursor: none` is gated behind `.pointer-active` (added on first real pointer move), so the native cursor survives JS failure, the pre-move state, and reduced motion.
- `prefers-reduced-motion` disables ALL ambient motion (orbs, breathing, timeline pour, typewriter, parallax, cursor) and restores the native cursor; counters jump to final values.
- `@media (hover: none)` / coarse pointers disable the custom cursor, tilt, and magnetic pull.
- WCAG-AA contrast, `:focus-visible` rings, a skip link, real `<nav>` with `aria-current="page"`, and labeled form fields with `aria-invalid` on error.

### Mobile Considerations
- `overflow-x: hidden` on both `html` and `body` is a backstop, not a fix — iOS Safari can still pan to off-viewport content. The real safeguard is to keep nothing wider than the viewport (see the reveal-transform gotchas). Safe-area insets respected on the fixed nav/footer.
- Navigation collapses to a hamburger menu at 768px (frosted dropdown; Escape closes and restores focus to the toggle).
- Backdrop-filter de-escalation on mobile: thick/card blur reduced, and small `.chip` surfaces drop `backdrop-filter` entirely to save GPU/battery.

## Gotchas
- **Gradient-clipped text** (`background-clip: text`): override the gradient with `background-image:`, NOT the `background` shorthand — the shorthand silently resets `background-clip` to `border-box` and the text renders as a solid block.
- **`[data-tilt]` cards must keep `overflow: visible`** — any non-visible overflow collapses `transform-style: preserve-3d` and kills the internal `translateZ` depth.
- **Reveal `.is-in` must out-specify the hidden states.** The hidden states are `.js .reveal*` (specificity 0,2,0); a bare `.is-in` (0,1,0) loses, so the `transform` never resets and elements stay frozen at their initial offset. Reset with a matching-specificity selector (`.js .reveal*.is-in`), **not `!important`** — the pointer-tilt engine writes inline transforms on `[data-tilt]` reveal cards (stats/skills/projects/edu/certs) and an `!important` rule would clobber them.
- **`.reveal-left` / `.reveal-right` translate horizontally** (`translateX(±48px)`), which overflows the viewport once the container padding is smaller than the offset. They're verticalized to `translateY` at ≤1024px (where the location/contact grids stack). If you add a horizontal reveal to a near-full-width element, verticalize it on mobile too.
- **Grid items need `min-width: 0` to shrink below content.** A `1fr` track is `minmax(auto, 1fr)`; its `auto` floor is the item's min-content, so an item with an unbreakable row (e.g. icon + email) forces the track wider than the viewport on narrow screens. Set `min-width: 0` on the grid item (see `.contact-info`).
- **Anything moving behind glass re-blurs every pane above it, every frame.** The aurora orbs, stars and cursor light never stop, so `backdrop-filter` cost scales with the number and area of on-screen glass surfaces. Keep chips (`.chip.glass`) free of their own blur (they sit on blurred cards), never animate `filter` on the 90px-blurred orbs (animate `transform`/`opacity` only), and measure the Skills section at a large viewport (2560×1440) after adding glass.
- **The globe stage must not be sized by its canvas.** cobe resizes the canvas to the stage on every ResizeObserver tick, so a content-sized stage (e.g. a grid item with `place-items: center`) feeds back and the canvas grows without bound. `.globe-stage` gets a definite `width: min(100%, 440px)`, `aspect-ratio: 1` and `contain: size`.
- **cobe's label visibility vars are boolean-ish.** cobe 2.0.1 writes `--cobe-visible-<id>: N` on `:root` while a point faces the camera and removes it otherwise. `N` is not a number, so `opacity: var(--vis, 0)` resolves to the initial value (1) when visible and to the fallback 0 when hidden. Labels only render under `@supports (anchor-name: --a)`.

## SEO
- `<head>` carries a JSON-LD `ProfilePage` + `Person` block (job title, `knowsAbout`, `sameAs` profiles), canonical URL, Open Graph and Twitter card tags. Keep them in sync with the visible copy (title, years, skills) whenever those change.
- `robots.txt` blocks `CLAUDE.md` / `AGENTS.md` from crawling and points to `sitemap.xml`. Bump the sitemap `<lastmod>` and the JSON-LD `dateModified` when content changes.
- `images/social.jpg` (600px JPEG of the avatar) is the link-preview image. Don't point `og:image` at the 3 MB `avatar.png`. The nav and article bar use `images/avatar-72.png`; `avatar.png` is only the source.

## Content source of truth
- Copy must agree with Bruno's resume (years of experience, roles, skills). Don't add skills or claims the resume doesn't support.
- `Bruno-Mello-iOS-Resume.pdf` at the root is the public download: Bruno's English resume rendered without his phone number. Replace it whenever the resume changes, and keep the filename so the hero and Contact links keep working.
