# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a personal portfolio website for Bruno Mello, a Senior iOS & AI Engineer (on-device AI, local LLMs on Apple Silicon). It's a static site hosted on GitHub Pages at `brunomello.dev` (custom domain set by the `CNAME` file; `brunocerberus.github.io` redirects there). The design language is **GRAPHITE INDUSTRIAL**: dark graphite, stencil headings, mono labels and hairline grids, with illustrated industrial artwork.

## Tech Stack

- **HTML5**: the homepage (`index.html`), the article archive (`writing/index.html`) and one page per article.
- **CSS3**: `css/base.css` (fonts and color tokens, used by every page), `css/style.css` (homepage), `css/article.css` (archive and articles).
- **Vanilla JavaScript**: `js/theme.js` (theme toggle, shared), `js/main.js` (homepage), `js/writing.js` (archive filters).
- **No build system and no CDN**: files are served as they are. Fonts live in `fonts/`; homepage icons are an inline SVG sprite at the top of `index.html` (licenses in `images/icons-LICENSE.txt`).

## Development

Serve the root with any local server. Article pages use root-relative paths (`/css/...`), so opening them as files won't load their styles.

```bash
python3 -m http.server 8000
```

## Deployment

Push to the `master` branch. GitHub Pages deploys from the root directory. When `css/style.css`, `css/article.css` or `js/main.js` changes, bump its `?v=` in every page that loads it.

## Architecture

### Design System: GRAPHITE INDUSTRIAL

A mix of industrial brutalism, military stencil, technical minimalism, industrial sci-fi and wayfinding signs. Surfaces are flat and opaque. Don't bring back the old GRAPHITE AURORA look (glass, blur, glow, gradients, tilt, scroll reveals).

**Color tokens** (`css/base.css`, dark is the default, light in `[data-theme="light"]`):

| Token | Dark | Light | Use |
|---|---|---|---|
| `--canvas` | `#101112` | `#f2f1ed` | Page background (Graphite) |
| `--plane` / `--raised` | `#1a1b1d` / `#242528` | `#e9e8e4` / `#e1e0dc` | Cards and inputs / hover |
| `--line` / `--edge` | `#303134` / `#242527` | `#c8c7c3` / `#dad9d4` | Rules and borders |
| `--text-primary` / `--text-muted` / `--label` | `#f0efeb` / `#b6b7ba` / `#a3a5a8` | `#191a1c` / `#424548` / `#585a5d` | Headings / body / mono labels |
| `--ember` | `#ffb37a` | `#a64b13` | Signature accent |
| `--accent` | `#7fb2ff` | `#2a5bc9` | Secondary accent (Steel Blue): focus rings and article links |

Ember stays rationed: stripes, section numbers, the period after the name, the current-role dot, small arrows and the single primary button. Body text never uses it.

**Typography** (self-hosted, don't add Inter, Roboto or system display fonts):
- **Mello Stencil**: custom caps-only face for the name, the logo and short headings (`.stencil`). It covers A to Z, 0 to 9 and little punctuation: `%`, `?`, `!` and apostrophes fall back to Barlow Condensed.
- **Hanken Grotesk**: body text, card titles and article titles.
- **Geist Mono** (`--mono`): labels, dates, tags and numbers, mostly uppercase with `.045em` letter spacing.
- **Barlow Condensed**: the role line, and the fallback for Mello Stencil.

**Signature elements:**
- `.stripes`: three skewed Ember bars, next to the `BM` logo and the role line. Same shape as `images/mark.svg`.
- `.number`: the Ember section number (`01` to `07`) followed by a slanted rule.
- `.barcode`: decorative, hidden on phones.
- Registration marks: the small crosshairs where section rules meet the frame, drawn with `.panel::before` / `::after` and `.cover::before` / `::after`. Hidden below 940px, where the frame goes away.
- One framed column, `--measure` (920px) wide, over a fine dot grid. Corners are 3 to 6px.
- Artwork: illustrated workstations and harbors at dusk, orange light against blue. New covers should match `images/writing/`.

### Theming
- An inline `<head>` script sets the theme and the `js` class before paint. `js/theme.js` handles the toggle, `aria-pressed`, `<meta name="theme-color">` and `localStorage`.
- Every new page needs that inline script, `css/base.css` and `js/theme.js`.

### Homepage sections
Order in `index.html`: intro (`#about`) → 01 Tech stack (`#skills`) → 02 Experience → 03 Selected work (`#projects`) → 04 Writing → 05 Education (includes Certifications) → 06 Location → 07 Get in touch (`#contact`).
- **Intro**: the workstation illustration with sound and enlarge buttons, name, role, short bio, buttons, and the local time in Brazil.
- **Tech stack**: 8 tools, and the full list of 9 categories inside `<details>`.
- **Experience**: 12 roles as `<details class="job">`. The current one is marked with `<em>`, which adds the Ember dot.
- **Selected work**: 4 cards (Pulse, Venmo, WHOOP, Klever).
- **Writing**: one `.post` row per article, plus a link to the archive.
- **Location**: a static SVG route map over `images/americas.svg`. The coordinate formula is in a comment above the SVG.
- **Contact**: email with a copy button, links, and a form that opens a draft in the visitor's email app. There is no backend.

### JavaScript (`js/main.js`, single IIFE)
- `setupNav`: mobile menu (Escape and outside clicks close it) and the active link, with one layout read per scroll frame.
- `setupClock`: São Paulo time, updated every minute.
- `setupViewer`: the illustration in a native `<dialog>`.
- `setupSound`: optional ambient chords with Web Audio, created only after a click and paused when the tab is hidden.
- `setupContact`: email copy with a fallback, form validation and the `mailto:` draft.

### Adding an article
1. Create `writing/<slug>/index.html` from an existing article: canonical URL, Open Graph tags, `BlogPosting` JSON-LD, and a 1200x630 cover in `images/writing/`.
2. Add it to `writing/index.html` (an `<article data-category="Local AI">` or `"iOS"`, plus the JSON-LD list), the homepage Writing section, `feed.xml` and `sitemap.xml`.
3. If it is also on dev.to, point that post's canonical URL here.

### Accessibility and graceful degradation
- The site is fully readable without JavaScript. Controls that need it stay hidden until the `js` class is set or the script runs.
- Use native elements first: `<details>`, `<dialog>`, `<nav>` and labeled inputs.
- Keep WCAG AA contrast in both themes, visible `:focus-visible` outlines, the skip link and `aria-invalid` on form errors.
- `prefers-reduced-motion` turns off transitions and smooth scrolling.

### Responsive breakpoints
- Homepage: 940px (frame removed), 768px (menu button, single-column layouts), 600px (phones), with small fixes at 415, 380 and 375px.
- Articles: 768, 600 and 400px.

## SEO
- `<head>` carries a JSON-LD `ProfilePage` + `Person` block (job title, `knowsAbout`, `sameAs` profiles), canonical URL, Open Graph and Twitter card tags. Keep them in sync with the visible copy (title, years, skills) whenever those change.
- `robots.txt` blocks `CLAUDE.md` / `AGENTS.md` from crawling and points to `sitemap.xml`. Bump the sitemap `<lastmod>` and the JSON-LD `dateModified` when content changes.
- Link previews: `images/social.jpg` (600px portrait) for the homepage, `images/workstation-social.jpg` for the archive, and each article's own cover. Don't point `og:image` at the 2 MB `avatar.png`, which is only the source for the smaller versions.

## Content source of truth
- Copy must agree with Bruno's resume (years of experience, roles, skills). Don't add skills or claims the resume doesn't support.
- `Bruno-Mello-iOS-Resume.pdf` at the root is the public download: Bruno's English resume rendered without his phone number. Replace it whenever the resume changes, and keep the filename so the intro and Contact links keep working.

`CLAUDE.md` and `AGENTS.md` hold the same guidance. Update both together.
