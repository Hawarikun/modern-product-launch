# Modern Product Launch (Area) — Pixel-Perfect Astro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the Figma "Modern Product Launch" (Area) design (`Desktop 1280px`, `Tablet 800px`, `Mobile 375px`) into a pixel-perfect, static Astro.js landing page with zero animations/interactions in Phase 1 and clean semantic/DOM hooks ready for `/build-awwwards-quality-sites` in Phase 2.

**Architecture:** Pure Astro 7 components (`src/components/`) + single layout (`src/layouts/BaseLayout.astro`) + vanilla CSS design tokens (`src/styles/tokens.css`, `src/styles/global.css`) with scoped component styles. Every section exposes inert `data-awwwards-section` and `data-motion-role` attributes, unsplit accessible headings, and explicit media aspect-ratio frames so Phase 2 can layer GSAP + one smooth-scroll engine (Lenis or Locomotive Scroll) without markup rewrites.

**Tech Stack:** Astro `^7.5.2`, TypeScript (strict), Vanilla CSS (CSS Custom Properties, Flexbox/Grid), Google Fonts (`Crimson Text`, `DM Sans`, `Roboto Mono`, `Rethink Sans`, `Reddit Mono`). No Tailwind, no JS animation libraries in Phase 1.

**Spec:** Figma design `https://www.figma.com/design/8uZ2IhPS4wEKzjhrchol9R/Modern-Product-Launch?node-id=0-1` (Desktop `1:29`, Tablet `1:185`, Mobile `1:341`, Styles `1:498`).

---

## Global Constraints

- Pixel-perfect match to Figma tokens, typography, spacing, border radii, and colors across Desktop (`>= 1280px`, container `1200px`), Tablet (`800px–1279px`, container `720px`), and Mobile (`< 800px`, container `343px` / `16px` gutter).
- Phase 1 skips all JS animations, smooth scrolling, mobile drawer toggle JS, and interactive carousel/modal behaviors (static first frame complete without JS).
- Do NOT install Tailwind CSS or any animation library (GSAP/Lenis/Locomotive/Three.js) in Phase 1.
- Zero temporary Figma MCP asset URLs (`https://www.figma.com/api/mcp/asset/...`) in source code; all `<img>` tags reference local `/assets/images/...` and `/assets/icons/...` paths.
- All components must be Phase-2 ready for `/build-awwwards-quality-sites`: semantic landmarks (`<nav>`, `<header>`, `<main>`, `<section>`, `<footer>`), inert `data-awwwards-section` / `data-motion-role` hooks, unsplit accessible headings, explicit `width`/`height` + `loading` attributes, `:focus-visible` styles, and `@media (prefers-reduced-motion: reduce)` baseline.
- Code comments follow Better Comments (`!`, `*`, `?`, `TODO`) only where explaining *why*.

## Review Focus

1. Missing local media before user runs terminal download script — every image wrapper enforces fixed height or `aspect-ratio` + neutral surface fallback (`#F5F5F5` / `#8E9C78`) so layout never collapses (pinned in Tasks 3, 4, 5, 7, 8).
2. Intermediate viewports (`375px`, `640px`, `800px`, `1024px`, `1280px`, `1440px`) — zero document horizontal overflow; Specifications table scrolls horizontally inside its own container on `< 800px` (pinned in Tasks 1, 6, 9).
3. Hero device frame geometry — iPad (`907×644` Desktop, `676.55×422.94` Tablet) and iPhone (`270×541.82` Mobile) rise above the `#8E9C78` `362px` backdrop without colliding with `<h1>` and clip cleanly at the bottom edge of the green frame (pinned in Task 3).
4. Floating pill navigation (`1:180`) — centered at `top: 16px` on Desktop/Tablet with `backdrop-filter: blur(15px)` and `rgba(255,255,255,0.4)`, hidden below `800px` where Mobile header (`78px` height, `rounded-b-[20px]`) renders (pinned in Task 2).
5. Accessibility & semantic hierarchy — single `<h1>` ("Browse everything."), ordered `<h2>`/`<h3>`, descriptive `alt` text on photos and `alt=""` on decorative icons, visible `:focus-visible` outline (pinned in Tasks 1, 9).

---

## Design Tokens & File Structure Map

### Exact Figma Tokens

| Token | Value | Notes |
| --- | --- | --- |
| `--color-bg` | `#FFFFFF` | `Background/Background 1` |
| `--color-ink` | `#000000` | `Text/Headline`, `Text/Link`, `Black` |
| `--color-muted` | `#6F6F6F` | `Text/Paragraph`, `Dark Grey` |
| `--color-subtle` | `#929292` | `Accent/Accent 6` (step numbers, table top border) |
| `--color-divider` | `#E9E9E9` | `Dividers/Divider 1` |
| `--color-accent` | `#485C11` | `Accent/Accent 1`, `Text/Captions` |
| `--color-accent-soft` | `#DFECC6` | `Accent/Accent 2` (Discover More pill) |
| `--color-mid-green` | `#8E9C78` | `Mid Green` (Hero device backdrop) |
| `--color-on-accent` | `#FFFFFF` | `Text/On accent 1` |
| `--color-glass` | `rgba(255, 255, 255, 0.4)` | Floating Nav Pill (`backdrop-filter: blur(15px)`) |
| `--color-surface-fallback` | `#F5F5F5` | Image container fallback before download |

### Typography Scale

- **Display** (`Crimson Text`, 400): Desktop `160px` / `lh 0.85` / `ls -0.05em`; Tablet `140px` / `lh 0.8` / `ls -0.05em`; Mobile `76px` / `lh 0.85` / `ls -0.045em`.
- **Heading 1** (`Crimson Text`, 400): Desktop `60px` / `lh 0.9` / `ls -0.03em`; Tablet `54px` / `lh 0.9`; Mobile `50px` / `lh 0.94`.
- **Heading 2 / Quote** (`Crimson Text`, 400): Desktop `40px` / `lh 1.05` / `ls -0.04em`; Tablet `36px`; Mobile `32px`.
- **Heading 3** (`Crimson Text`, 400): `18px` / `lh 1` / `ls -0.03em`.
- **Display Statistics** (`DM Sans`, 400): Desktop/Tablet `80px` / `lh 1` / `ls -0.04em`; Mobile `64px`.
- **Paragraph** (`DM Sans`, 400): `15px` / `lh 1.4` / `ls -0.005em`.
- **Link / Button** (`DM Sans`, 700): `14px` / `lh 1.4` / `ls -0.025em`.
- **Brand Wordmark** (`DM Sans`, 500): `30px` / `lh 1.2` / `ls -0.05em` (`-0.08em` mobile).
- **Captions / Specs rows** (`Roboto Mono`, 400): `12px` / `lh 1.4` / `ls -0.01em`.
- **Spec Column Headers**: Area (`DM Sans` 500, `25.714px`, `#000000`, `ls -0.08em`), WebSurge (`Rethink Sans` 500, `22.857px`, `#6F6F6F`, `ls -0.08em`), HyperView (`Reddit Mono` 500, `21.654px`, `#6F6F6F`, `ls -0.08em`).

### Target File Structure

- `src/styles/tokens.css` — CSS custom properties for colors, fonts, spacing, radii, shadows, and container breakpoints.
- `src/styles/global.css` — CSS reset, typography utilities, `.container`, `:focus-visible`, `@media (prefers-reduced-motion: reduce)`, zero horizontal overflow rules.
- `src/layouts/BaseLayout.astro` — Document shell, Google Fonts `<link>`, meta tags, slot for page content.
- `src/components/ui/Button.astro` — Primary light-green pill button (`#DFECC6`).
- `src/components/ui/ButtonLinkout.astro` — Dark-green pill linkout button (`#485C11`) with `arrow-up-right.svg`.
- `src/components/sections/Navigation.astro` — Desktop/Tablet top bar + centered floating glass pill (`1:180`) + Mobile static top bar (`1:491`).
- `src/components/sections/Hero.astro` — Display H1 + `#8E9C78` backdrop + Desktop/Tablet iPad frame and Mobile iPhone frame.
- `src/components/sections/LogoCloud.astro` — "Trusted by:" + 6 partner logos (`mix-blend-mode: exclusion; opacity: 0.6`).
- `src/components/sections/Benefits.astro` — Eyebrow, headline, 4-column icon lockups, full-width mountain banner.
- `src/components/sections/Features.astro` — Split 2-column "See the Big Picture", numbered list `01`–`04`, `Button`, right column visual.
- `src/components/sections/Specifications.astro` — "Why Choose Area?" header + 3-column comparison table (`Area`, `WebSurge`, `HyperView`).
- `src/components/sections/Testimonial.astro` — Concrete spheres visual + quote by John Smith, Head of Data.
- `src/components/sections/HowItWorks.astro` — "Map Your Success" + `Button` + 3-up numbered steps `01`–`03`.
- `src/components/sections/LandscapeBanner.astro` — Full-width winding path mountain landscape image.
- `src/components/sections/CenteredCta.astro` — "Connect with us" + full-width `ButtonLinkout`.
- `src/components/sections/Footer.astro` — Footer links + `area-mark.svg` + copyright.
- `src/pages/index.astro` — Page composition assembling all sections in `BaseLayout`.
- `scripts/verify-static.mjs` — Build-output verification script checking `dist/index.html` against all Global Constraints and Review Focus items.

---

### Task 1: Design Tokens, Global Styles, BaseLayout & Static Verification Harness

**Files:**
- Create: `src/styles/tokens.css`
- Create: `src/styles/global.css`
- Create: `src/layouts/BaseLayout.astro`
- Create: `scripts/verify-static.mjs`

**Interfaces:**
- Produces: CSS custom properties (`--color-*`, `--font-*`, `--radius-*`, `--container-max`, `--gutter`), `.container` class (`1200px` desktop `>=1280px`, `720px` tablet `800px–1279px`, fluid `calc(100% - 32px)` mobile `<800px`), `BaseLayout.astro` accepting `{ title?: string; description?: string }`, and `verify-static.mjs` exit code `0` on pass / `1` on fail.

- [ ] **Step 1: Write `scripts/verify-static.mjs` (failing test harness first)**

```js
import fs from 'node:fs';
import path from 'node:path';

const distHtmlPath = path.resolve('dist/index.html');
if (!fs.existsSync(distHtmlPath)) {
  console.error('FAIL: dist/index.html missing. Run npm run build first.');
  process.exit(1);
}

const html = fs.readFileSync(distHtmlPath, 'utf8');
const failures = [];

if (html.includes('figma.com/api/mcp/asset')) {
  failures.push('Temporary Figma MCP asset URL found in built HTML');
}

const h1Matches = html.match(/<h1\b[^>]*>/gi) ?? [];
if (h1Matches.length !== 1) {
  failures.push(`Expected exactly 1 <h1>, found ${h1Matches.length}`);
}

const requiredSections = [
  'navigation',
  'hero',
  'logo-cloud',
  'benefits',
  'features',
  'specifications',
  'testimonial',
  'how-it-works',
  'landscape-banner',
  'centered-cta',
  'footer',
];
for (const name of requiredSections) {
  if (!html.includes(`data-awwwards-section="${name}"`)) {
    failures.push(`Missing data-awwwards-section="${name}"`);
  }
}

const requiredAssets = [
  '/assets/images/hero-ipad-screen.png',
  '/assets/images/hero-iphone-bg.png',
  '/assets/images/hero-iphone-overlay.png',
  '/assets/images/logo-1.png',
  '/assets/images/logo-6.png',
  '/assets/images/benefits-mountain.png',
  '/assets/images/features-columns.png',
  '/assets/images/testimonial-spheres.png',
  '/assets/images/landscape-winding-path.png',
  '/assets/icons/arrow-up-right.svg',
  '/assets/icons/menu.svg',
  '/assets/icons/iphone-status-bar.svg',
  '/assets/icons/cable.svg',
  '/assets/icons/earth.svg',
  '/assets/icons/account.svg',
  '/assets/icons/chart.svg',
  '/assets/icons/check-accent.svg',
  '/assets/icons/check-muted.svg',
  '/assets/icons/close.svg',
  '/assets/icons/area-mark.svg',
];
for (const asset of requiredAssets) {
  if (!html.includes(asset)) {
    failures.push(`Missing local asset reference: ${asset}`);
  }
}

if (failures.length > 0) {
  console.error('VERIFICATION FAILED:\n- ' + failures.join('\n- '));
  process.exit(1);
}
console.log('PASS: All static HTML, semantic, hook, and local asset checks passed.');
```

- [ ] **Step 2: Run verification to verify it fails before implementation**

Run: `node scripts/verify-static.mjs`
Expected: FAIL (`dist/index.html missing` or missing sections).

- [ ] **Step 3: Create `src/styles/tokens.css` and `src/styles/global.css`**

Define exact Figma color, font-family (`--font-serif: 'Crimson Text', Georgia, serif`, `--font-sans: 'DM Sans', system-ui, sans-serif`, `--font-mono: 'Roboto Mono', monospace`, `--font-rethink: 'Rethink Sans', sans-serif`, `--font-reddit: 'Reddit Mono', monospace`), spacing, and radius tokens in `tokens.css`. In `global.css`, import `tokens.css`, apply box-sizing reset, `html, body { overflow-x: clip; background: var(--color-bg); color: var(--color-ink); }`, `.container` responsive widths (`1200px` at `>=1280px`, `720px` at `800px–1279px`, `100%` with `16px` inline padding at `<800px`), `:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 3px; }`, and `@media (prefers-reduced-motion: reduce)` baseline.

- [ ] **Step 4: Create `src/layouts/BaseLayout.astro`**

Accept `{ title = 'Area — Modern Product Launch', description = 'Area provides real insights, without the data overload.' }`. Load Google Fonts (`Crimson Text:400`, `DM Sans:400,500,700`, `Roboto Mono:400`, `Rethink Sans:500`, `Reddit Mono:500`), import `../styles/global.css`, set `lang="en"`, favicon links, and render `<slot />` inside `<body>`.

- [ ] **Step 5: Verify build succeeds**

Run: `npm run build`
Expected: Exit code `0`, `dist/` generated cleanly.

- [ ] **Step 6: Commit**

```bash
git add src/styles/tokens.css src/styles/global.css src/layouts/BaseLayout.astro scripts/verify-static.mjs
git commit -m "feat: add design tokens, base layout, and static verification harness"
```

---

### Task 2: UI Primitives (`Button`, `ButtonLinkout`) & `Navigation`

**Files:**
- Create: `src/components/ui/Button.astro`
- Create: `src/components/ui/ButtonLinkout.astro`
- Create: `src/components/sections/Navigation.astro`

**Interfaces:**
- Produces:
  - `Button.astro`: `{ label?: string; href?: string; target?: string; class?: string }` — defaults to `label="Discover More"`, `href="#specifications"`.
  - `ButtonLinkout.astro`: `{ label?: string; href?: string; target?: string; fullWidth?: boolean; class?: string }` — defaults to `label="Learn More"`, `href="#contact"`, `fullWidth=false`.
  - `Navigation.astro`: no required props; exposes `data-awwwards-section="navigation"` and `data-motion-role="nav"`.

- [ ] **Step 1: Implement `src/components/ui/Button.astro`**

Render `<a class="btn-primary ...">` with `background: var(--color-accent-soft)` (`#DFECC6`), `color: var(--color-ink)`, `padding: 14px 22px`, `border-radius: 1000px`, `font-family: var(--font-sans)`, `font-weight: 700`, `font-size: 14px`, `line-height: 1.4`, `letter-spacing: -0.025em`, CSS hover `#8E9C78` / subtle opacity shift.

- [ ] **Step 2: Implement `src/components/ui/ButtonLinkout.astro`**

Render `<a class="btn-linkout ...">` with `background: var(--color-accent)` (`#485C11`), `color: var(--color-on-accent)` (`#FFFFFF`), `padding: 14px 22px`, `border-radius: 1000px`, `display: inline-flex`, `align-items: center`, `justify-content: center`, `gap: 2px`, plus `<img src="/assets/icons/arrow-up-right.svg" alt="" width="6" height="6" />`. Support `fullWidth` (`width: 100%`) for CenteredCTA.

- [ ] **Step 3: Implement `src/components/sections/Navigation.astro`**

Include two responsive nav presentations controlled strictly by CSS media queries (`800px` breakpoint), zero JS:
1. Desktop/Tablet (`>= 800px`): `<nav aria-label="Primary">` inside `.container` with `height: 148px`, `padding: 20px 0 80px`, `display: flex`, `justify-content: space-between`, `align-items: center`: left `<a href="#" class="brand">Area</a>` (`DM Sans` 500, `30px`, `ls -0.05em`) and right `<ButtonLinkout label="Learn More" href="#contact" />`.
2. Floating Glass Pill (`>= 800px`, Figma `1:180`): centered fixed/floating `<div class="nav-pill" data-motion-role="nav-pill">` at `top: 16px`, `left: 50%`, `transform: translateX(-50%)`, `z-index: 40`, `background: var(--color-glass)`, `backdrop-filter: blur(15px)`, `border-radius: 100px`, `padding: 20px 24px`, `gap: 27px`, containing `<a>` links: `Benefits` (`#benefits`), `Specifications` (`#specifications`), `How-to` (`#how-to`), `Contact Us` (`#contact`).
3. Mobile (`< 800px`, Figma `1:491` closed state): white bar `height: 78px`, `padding: 20px`, `border-radius: 0 0 20px 20px`, `box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05)`, left `Area` wordmark (`ls -0.08em`) and right static `<button type="button" aria-label="Open mobile menu" aria-expanded="false">` containing `<img src="/assets/icons/menu.svg" alt="" width="24" height="24" />` (no drawer JS in Phase 1).

- [ ] **Step 4: Commit**

```bash
git add src/components/ui/Button.astro src/components/ui/ButtonLinkout.astro src/components/sections/Navigation.astro
git commit -m "feat: add UI button primitives and responsive navigation"
```

---

### Task 3: `Hero` Section (`Browse everything.` + Responsive iPad/iPhone Mockup)

**Files:**
- Create: `src/components/sections/Hero.astro`

**Interfaces:**
- Produces: `Hero.astro` with `data-awwwards-section="hero"`, `data-motion-role="hero-container"`, `data-motion-role="hero-title"`, `data-motion-role="hero-media"`.

- [ ] **Step 1: Implement `src/components/sections/Hero.astro`**

Build exact Figma geometry across 3 breakpoints:
- `<header class="hero" data-awwwards-section="hero">`:
  - `h1` (`data-motion-role="hero-title"`): `"Browse everything."` — Desktop `160px` / `lh 0.85` / `ls -0.05em`; Tablet `140px` / `lh 0.8` / `ls -0.05em`; Mobile `76px` / `lh 0.85` / `ls -0.045em` with `padding-top: 42px` below mobile navbar. Keep `<h1>` unsplit plain text for accessibility and Phase 2 word-split readiness.
  - Vertical gap between `<h1>` and backdrop: Desktop `240px`, Tablet `140px`, Mobile `120px`.
  - `.hero-backdrop` (`background: var(--color-mid-green)` `#8E9C78`, `height: 362px`, `border-radius: 30px`, `position: relative`, `overflow: hidden` only on bottom or clip wrapper so the top of the device frame rises above the green backdrop while clipping cleanly at the bottom — match Figma `1:33` / `1:189` / `1:344` where the device frame sits centered horizontally and extends above the `362px` green card).
    - **Desktop (`>= 1280px`)**: iPad frame `width: 907px`, `height: 644px`, `border-radius: 24px`, `background: #000`, `border: 2px solid rgba(255,255,255,0.5)`, `box-shadow: 0 -4px 20px rgba(0,0,0,0.1)`, centered vertically at `top: 50%; transform: translate(-50%, -50%)` inside a `362px` tall `.hero-backdrop` without `overflow: hidden` on top, OR better: use `overflow: visible` on `.hero-backdrop`? Wait — inspect Figma screenshots `steps/26/media_0.png` and `steps/40/media_0.png`: in Desktop (`1:33`), the iPad top rises ABOVE the `#8E9C78` card, and the iPad bottom stops flush at the bottom of the `#8E9C78` card (`height: 362px` is the green card, and the iPad bottom is clipped at `362px`!). Implement this deterministically with `.hero-stage` (`position: relative; width: 100%;`) containing `.hero-green-bg` (`height: 362px; border-radius: 30px; background: #8E9C78;`) and `.hero-device-clip` (`position: absolute; inset: auto 0 0 0; height: 480px; overflow: hidden; border-radius: 0 0 30px 30px; pointer-events: none;`) so the top bezel protrudes cleanly above the `362px` green box while the bottom edge is masked flush with the green box's bottom `30px` rounded corners!
    - **Tablet (`800px–1279px`)**: iPad frame `width: 676.55px`, `height: 422.94px`, `border-radius: 17.9px 17.9px 0 0`, `border: 1.49px solid #929292`, screen `648.76×453.1px`, `top: 12.31px`, `src="/assets/images/hero-ipad-screen.png"`.
    - **Mobile (`< 800px`)**: iPhone frame `width: 270px`, `height: 541.82px`, `border-radius: 34.66px`, `border: 1px solid #929292`, inner screen `border-radius: 27.365px` with layered `hero-iphone-bg.png`, `rgba(0,0,0,0.25)` scrim, `hero-iphone-overlay.png`, and `<img src="/assets/icons/iphone-status-bar.svg" alt="" width="207" height="22" />`.
    - Both Desktop/Tablet iPad `<img>` and Mobile iPhone `<img>` use `loading="eager"` and `fetchpriority="high"`.

- [ ] **Step 2: Commit**

```bash
git add src/components/sections/Hero.astro
git commit -m "feat: add pixel-perfect Hero section with responsive iPad and iPhone frames"
```

---

### Task 4: `LogoCloud` & `Benefits` Sections

**Files:**
- Create: `src/components/sections/LogoCloud.astro`
- Create: `src/components/sections/Benefits.astro`

**Interfaces:**
- Produces:
  - `LogoCloud.astro`: `data-awwwards-section="logo-cloud"`, `data-motion-role="stagger-group"`.
  - `Benefits.astro`: `id="benefits"`, `data-awwwards-section="benefits"`, `data-motion-role="reveal-block"`.

- [ ] **Step 1: Implement `src/components/sections/LogoCloud.astro`**

Render `.container` with `padding: 50px 0`, `gap: 30px`:
- Label `"Trusted by:"` (`DM Sans` 400, `15px`, `#6F6F6F`, `ls -0.005em`).
- `.logo-row`: `display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 20px 40px;`.
- 6 logo cells (`154×84` Desktop, `150×81.82` Tablet/Mobile, `padding: 20px`) rendering `/assets/images/logo-1.png` through `/assets/images/logo-6.png` with `object-fit: contain; mix-blend-mode: exclusion; opacity: 0.6;` and `alt="Partner logo 1"`..`"Partner logo 6"` (`loading="lazy"`).

- [ ] **Step 2: Implement `src/components/sections/Benefits.astro`**

Render `<section id="benefits" data-awwwards-section="benefits">` inside `.container`:
- Top block (`border-top: 0.5px solid var(--color-divider)`, `padding: 80px 0 60px`, `gap: 50px`):
  - Eyebrow `<p class="eyebrow">Benefits</p>` (`Roboto Mono`, `12px`, `#485C11`, `ls -0.01em`).
  - `<h2>` (`data-motion-role="split-heading"`): `"We’ve cracked the code."` (`Crimson Text`, `60px` Desktop / `54px` Tablet / `50px` Mobile).
  - Subtitle: `"Area provides real insights, without the data overload."` (`DM Sans`, `15px`, `#6F6F6F`).
  - 4-column grid (`grid-template-columns: repeat(4, 1fr)` Desktop, `repeat(2, 1fr)` Tablet, `1fr` Mobile; `gap: 20px`; `padding-top: 40px`) with `border-top: 1px solid var(--color-divider)`, `padding: 40px 20px 40px 0`:
    1. `cable.svg` (`24×24`) — `"Amplify Insights"` — `"Unlock data-driven decisions with comprehensive analytics, revealing key opportunities for strategic regional growth."`
    2. `earth.svg` (`24×24`) — `"Control Your Global Presence"` — `"Manage and track satellite offices, ensuring consistent performance and streamlined operations everywhere."`
    3. `account.svg` (`24×24`) — `"Remove Language Barriers"` — `"Adapt to diverse markets with built-in localization for clear communication and enhanced user experience."`
    4. `chart.svg` (`24×24`) — `"Visualize Growth"` — `"Generate precise, visually compelling reports that illustrate your growth trajectories across all regions."`
- Bottom image frame (`data-motion-role="parallax-media"`): `height: 620px` Desktop / `600px` Tablet & Mobile, `border-radius: 30px`, `overflow: hidden`, `background: var(--color-surface-fallback)`, `<img src="/assets/images/benefits-mountain.png" alt="Scenic mountain range representing regional landscape data" loading="lazy" />`.

- [ ] **Step 3: Commit**

```bash
git add src/components/sections/LogoCloud.astro src/components/sections/Benefits.astro
git commit -m "feat: add LogoCloud and Benefits sections"
```

---

### Task 5: `Features` Section (`See the Big Picture`)

**Files:**
- Create: `src/components/sections/Features.astro`

**Interfaces:**
- Produces: `Features.astro` with `data-awwwards-section="features"`, `data-motion-role="split-heading"`, `data-motion-role="stagger-group"`, `data-motion-role="parallax-media"`.

- [ ] **Step 1: Implement `src/components/sections/Features.astro`**

Render `<section data-awwwards-section="features">` inside `.container` (`padding-bottom: 120px`, Desktop `display: grid; grid-template-columns: 1fr 1fr; gap: 20px;`, Tablet/Mobile stacked 1-column):
- Left column (`border-top: 1px solid var(--color-divider)`, `padding: 60px 0 80px`, `gap: 40px`):
  - `<h2>`: `"See the Big Picture"` (`Crimson Text`, `60px` Desktop / `54px` Tablet / `50px` Mobile).
  - Subtitle: `"Area turns your data into clear, vibrant visuals that show you exactly what's happening in each region."` (`DM Sans`, `15px`, `#6F6F6F`).
  - 4 numbered rows (`border-top: 1px solid var(--color-divider)`, `padding: 20px 80px 20px 0` Desktop / `20px 0` Mobile, `display: flex; gap: 30px`):
    - `01` (`DM Sans` 700 `#6F6F6F`) — `"Spot Trends in Seconds: No more digging through numbers."`
    - `02` — `"Get Everyone on the Same Page: Share easy-to-understand reports with your team."`
    - `03` — `"Make Presentations Pop: Interactive maps and dashboards keep your audience engaged."`
    - `04` — `"Your Global Snapshot: Get a quick, clear overview of your entire operation."`
  - `<Button label="Discover More" href="#specifications" />`
- Right column (`border-radius: 30px`, `overflow: hidden`, `position: relative`, `height: 711px` Desktop / `744px` Tablet / `385px` Mobile, `background: var(--color-surface-fallback)`):
  - `<img src="/assets/images/features-columns.png" alt="Three white cylindrical architectural columns against a warm cream background" loading="lazy" />` + subtle `rgba(0, 0, 0, 0.06)` overlay (`::after`).

- [ ] **Step 2: Commit**

```bash
git add src/components/sections/Features.astro
git commit -m "feat: add Features section with numbered list and visual frame"
```

---

### Task 6: `Specifications` Comparison Table (`Why Choose Area?`)

**Files:**
- Create: `src/components/sections/Specifications.astro`

**Interfaces:**
- Produces: `Specifications.astro` with `id="specifications"`, `data-awwwards-section="specifications"`, `data-motion-role="table-compare"`.

- [ ] **Step 1: Implement `src/components/sections/Specifications.astro`**

Render `<section id="specifications" data-awwwards-section="specifications">` inside `.container` (`padding-bottom: 120px`, `gap: 20px`):
- Top content block (`border-top: 1px solid var(--color-subtle)`, `padding: 80px 240px` Desktop / `80px 80px` Tablet / `80px 0` Mobile, `text-align: center`, `gap: 40px`):
  - Eyebrow: `"Specs"` (`Roboto Mono`, `12px`, `#485C11`).
  - `<h2>`: `"Why Choose Area?"`.
  - Subtitle: `"You need a solution that keeps up. That’s why we developed Area. A developer-friendly approach to streamline your business."`.
  - `<Button label="Discover More" href="#how-to" />`.
- Comparison table wrapper (`.specs-table-scroll` with `overflow-x: auto; border-radius: 20px; width: 100%;`) containing 3-column grid (`grid-template-columns: repeat(3, minmax(200px, 1fr))`):
  - **Column 1 — `Area`** (`background: #FFFFFF; border: 1px solid #E9E9E9; border-radius: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);`):
    - Header: `"Area"` (`DM Sans` 500, `25.714px`, `#000000`, `ls -0.08em`, `height: 96px`, `border-bottom: 1px solid #929292`).
    - 6 rows (`check-accent.svg` `14×14`, `Roboto Mono` `12px` `#000000`, `padding: 32px 30px`, `border-bottom: 0.5px solid #E9E9E9`):
      1. `Ultra-fast browsing`
      2. `Advanced AI insights`
      3. `Seamless integration`
      4. `Advanced AI insights`
      5. `Ultra-fast browsing`
      6. `Full UTF-8 support`
  - **Column 2 — `WebSurge`**:
    - Header: `"WebSurge"` (`Rethink Sans` 500, `22.857px`, `#6F6F6F`).
    - 6 rows (`check-muted.svg` / `close.svg`):
      1. `[check-muted]` `Fast browsing`
      2. `[check-muted]` `Basic AI recommendations`
      3. `[check-muted]` `Restricts customization`
      4. `[close]` `Basic AI insights`
      5. `[check-muted]` `Fast browsing`
      6. `[close]` `Potential display errors`
  - **Column 3 — `HyperView`**:
    - Header: `"HyperView"` (`Reddit Mono` 500, `21.654px`, `#6F6F6F`).
    - 6 rows (`close.svg`, `border-left: 0.5px solid #E9E9E9`):
      1. `[close]` `Moderate speeds`
      2. `[close]` `No AI assistance`
      3. `[close]` `Steep learning curve`
      4. `[close]` `No AI assistance`
      5. `[close]` `Moderate speeds`
      6. `[close]` `Partial UTF-8 support`

- [ ] **Step 2: Commit**

```bash
git add src/components/sections/Specifications.astro
git commit -m "feat: add Specifications comparison table section"
```

---

### Task 7: `Testimonial` & `HowItWorks` Sections

**Files:**
- Create: `src/components/sections/Testimonial.astro`
- Create: `src/components/sections/HowItWorks.astro`

**Interfaces:**
- Produces:
  - `Testimonial.astro`: `data-awwwards-section="testimonial"`, `data-motion-role="quote-reveal"`.
  - `HowItWorks.astro`: `id="how-to"`, `data-awwwards-section="how-it-works"`, `data-motion-role="stagger-group"`.

- [ ] **Step 1: Implement `src/components/sections/Testimonial.astro`**

Render `<section data-awwwards-section="testimonial">` inside `.container` (`padding-bottom: 120px`, `display: grid; grid-template-columns: 1fr 1fr; gap: 20px;` on Desktop, 1-column stacked on Tablet/Mobile):
- Left visual: `aspect-ratio: 550 / 624` Desktop (`1 / 1` Tablet/Mobile), `border-radius: 30px`, `overflow: hidden`, `background: var(--color-surface-fallback)`, `<img src="/assets/images/testimonial-spheres.png" alt="Concrete sphere balanced between two larger spheres" loading="lazy" />`.
- Right quote (`border-top: 1px solid var(--color-divider)`, `padding-left: 50px` Desktop / `padding-top: 40px` Tablet & Mobile, `display: flex; flex-direction: column; justify-content: center; gap: 50px`):
  - `<blockquote>`: `“I was skeptical, but Area has completely transformed the way I manage my business. The data visualizations are so clear and intuitive, and the platform is so easy to use. I can't imagine running my company without it.”` (`Crimson Text`, `40px` Desktop / `36px` Tablet / `32px` Mobile, `lh 1.05`, `ls -0.04em`).
  - Attribution (`figcaption`): `"John Smith"` (`DM Sans`, `15px`, `#000000`) and `"Head of Data"` (`Roboto Mono`, `12px`, `#485C11`, stacked on Desktop, inline `gap: 8px` on Tablet/Mobile).

- [ ] **Step 2: Implement `src/components/sections/HowItWorks.astro`**

Render `<section id="how-to" data-awwwards-section="how-it-works">` inside `.container` (`border-top: 1px solid var(--color-divider)`, `padding: 80px 0 120px`, `gap: 80px`):
- Top row (`display: flex; justify-content: space-between; align-items: flex-start;` Desktop/Tablet, stacked `gap: 32px` Mobile):
  - `<h2>`: `"Map Your Success"`.
  - `<Button label="Discover More" href="#contact" />`.
- 3-up grid (`display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px;` Desktop/Tablet, horizontal scroll or stacked `min-width: 240px` on Mobile — keep `overflow-x: auto` row matching Figma `1:456` `Lockup 1..3` at `240px` min-width so Mobile matches Figma 1:1 without document overflow):
  1. `01` (`DM Sans`, `80px` Desktop/Tablet / `64px` Mobile, `#929292`, `ls -0.04em`) — `"Get Started"` (`Crimson Text` `18px`) — `"With our intuitive setup, you’re up and running in minutes."`
  2. `02` — `"Customize and Configure"` — `"Adapt Area to your specific requirements and preferences."`
  3. `03` — `"Grow Your Business"` — `"Make informed decisions to exceed your goals."`

- [ ] **Step 3: Commit**

```bash
git add src/components/sections/Testimonial.astro src/components/sections/HowItWorks.astro
git commit -m "feat: add Testimonial and HowItWorks sections"
```

---

### Task 8: `LandscapeBanner`, `CenteredCta` & `Footer`

**Files:**
- Create: `src/components/sections/LandscapeBanner.astro`
- Create: `src/components/sections/CenteredCta.astro`
- Create: `src/components/sections/Footer.astro`

**Interfaces:**
- Produces:
  - `LandscapeBanner.astro`: `data-awwwards-section="landscape-banner"`, `data-motion-role="parallax-media"`.
  - `CenteredCta.astro`: `id="contact"`, `data-awwwards-section="centered-cta"`, `data-motion-role="cta-block"`.
  - `Footer.astro`: `data-awwwards-section="footer"`.

- [ ] **Step 1: Implement `src/components/sections/LandscapeBanner.astro`**

Render `<section data-awwwards-section="landscape-banner" aria-label="Area regional landscape showcase">` inside `.container` (`padding-bottom: 40px`):
- Frame `aspect-ratio: 1120 / 620` Desktop/Tablet (`height: 600px` Mobile), `border-radius: 30px`, `overflow: hidden`, `background: var(--color-surface-fallback)`, `<img src="/assets/images/landscape-winding-path.png" alt="Winding path ascending a vibrant green mountain landscape" loading="lazy" />`.

- [ ] **Step 2: Implement `src/components/sections/CenteredCta.astro`**

Render `<section id="contact" data-awwwards-section="centered-cta">` inside `.container` (`border-top: 0.5px solid var(--color-divider)`, `padding: 120px 300px` Desktop / `120px 100px` Tablet / `120px 0` Mobile, `text-align: center`, `gap: 40px`):
- `<h2>`: `"Connect with us"`.
- Subtitle: `"Schedule a quick call to learn how Area can turn your regional data into a powerful advantage."`.
- `<ButtonLinkout label="Learn More" href="#contact" fullWidth={true} />`.

- [ ] **Step 3: Implement `src/components/sections/Footer.astro`**

Render `<footer data-awwwards-section="footer">` inside `.container` (`border-top: 1px solid var(--color-divider)`, `padding: 40px 0 20px`, `gap: 80px`):
- Links row (`Benefits` `#benefits`, `Specifications` `#specifications`, `How-to` `#how-to`, `DM Sans` 700 `14px`, horizontal `gap: 27px` Desktop/Tablet, vertical `gap: 27px` Mobile).
- Credits row (`display: flex; align-items: flex-end; gap: 40px`):
  - `<img src="/assets/icons/area-mark.svg" alt="Area emblem" width="32" height="70" />`
  - `"© Area."` + `"2025"` (`Roboto Mono`, `12px`, `#485C11`)
  - Right-aligned `"All Rights Reserved"` (`Roboto Mono`, `12px`, `#485C11`).

- [ ] **Step 4: Commit**

```bash
git add src/components/sections/LandscapeBanner.astro src/components/sections/CenteredCta.astro src/components/sections/Footer.astro
git commit -m "feat: add LandscapeBanner, CenteredCta, and Footer sections"
```

---

### Task 9: Page Composition (`src/pages/index.astro`) & Full Verification

**Files:**
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: `BaseLayout.astro` + all 11 section components from Tasks 2–8.

- [ ] **Step 1: Update `src/pages/index.astro`**

Compose inside `<BaseLayout>`:
1. `<Navigation />`
2. `<Hero />`
3. `<main id="main-content">` wrapping `<LogoCloud />`, `<Benefits />`, `<Features />`, `<Specifications />`, `<Testimonial />`, `<HowItWorks />`, `<LandscapeBanner />`, `<CenteredCta />`
4. </main>
5. `<Footer />`

- [ ] **Step 2: Run Astro build and static verification checks**

Run: `npm run build` followed by `node scripts/verify-static.mjs`
Expected: `npm run build` exits `0` and `verify-static.mjs` prints `PASS: All static HTML, semantic, hook, and local asset checks passed.`

- [ ] **Step 3: Run Astro typecheck**

Run: `npx astro check` (or `npx tsc --noEmit`)
Expected: Exit code `0` with zero type errors.

- [ ] **Step 4: Verify Phase-2 `/build-awwwards-quality-sites` hook readiness**

Confirm `dist/index.html` contains all 11 `data-awwwards-section` hooks (`navigation`, `hero`, `logo-cloud`, `benefits`, `features`, `specifications`, `testimonial`, `how-it-works`, `landscape-banner`, `centered-cta`, `footer`), zero GSAP/Lenis/Locomotive packages in `package.json`, and unsplit `<h1>`/`<h2>` headings.

- [ ] **Step 5: Commit**

```bash
git add src/pages/index.astro
git commit -m "feat: assemble Modern Product Launch landing page in index.astro"
```

---

## Appendix: Terminal Asset Download Manifest (24 Assets)

> [!WARNING]
> URL aset Figma MCP bersifat sementara dan **kedaluwarsa dalam 7 hari**. Jalankan script PowerShell berikut di root project (`modern-product-launch`) agar seluruh gambar & ikon tersimpan lokal sebelum preview.

```powershell
New-Item -ItemType Directory -Force -Path "public/assets/images", "public/assets/icons" | Out-Null

$assets = @(
  # --- PNG Images (13) ---
  @{ Url = "https://www.figma.com/api/mcp/asset/5327c7d5-7aca-4dc9-9730-50c2cbc12bcb/f2dae5c22bf3a07a.png"; Out = "public/assets/images/hero-ipad-screen.png" },
  @{ Url = "https://www.figma.com/api/mcp/asset/4de6f96e-1ac4-499c-bcdd-8199f4e24d46/2926559d5f8350cc.png"; Out = "public/assets/images/hero-iphone-bg.png" },
  @{ Url = "https://www.figma.com/api/mcp/asset/4de6f96e-1ac4-499c-bcdd-8199f4e24d46/c80c70fa3fefe711.png"; Out = "public/assets/images/hero-iphone-overlay.png" },
  @{ Url = "https://www.figma.com/api/mcp/asset/3065c27a-7684-47ac-821a-ccdee64092a8/f8dd9bdef7a57112.png"; Out = "public/assets/images/logo-1.png" },
  @{ Url = "https://www.figma.com/api/mcp/asset/3065c27a-7684-47ac-821a-ccdee64092a8/5b5fd586a42b1c24.png"; Out = "public/assets/images/logo-2.png" },
  @{ Url = "https://www.figma.com/api/mcp/asset/3065c27a-7684-47ac-821a-ccdee64092a8/0469f91730286dde.png"; Out = "public/assets/images/logo-3.png" },
  @{ Url = "https://www.figma.com/api/mcp/asset/3065c27a-7684-47ac-821a-ccdee64092a8/84d0ff25cd52e713.png"; Out = "public/assets/images/logo-4.png" },
  @{ Url = "https://www.figma.com/api/mcp/asset/3065c27a-7684-47ac-821a-ccdee64092a8/d477bd8d4247f27d.png"; Out = "public/assets/images/logo-5.png" },
  @{ Url = "https://www.figma.com/api/mcp/asset/3065c27a-7684-47ac-821a-ccdee64092a8/59bce184ab39971a.png"; Out = "public/assets/images/logo-6.png" },
  @{ Url = "https://www.figma.com/api/mcp/asset/8b777a17-03c2-4105-a1cb-8d4f6a28f9e8/a021db4b453c11a6.png"; Out = "public/assets/images/benefits-mountain.png" },
  @{ Url = "https://www.figma.com/api/mcp/asset/1dcd36a6-6b40-4f2a-9e97-6a3cd6c8b7f9/0b4735f448a7f1f5.png"; Out = "public/assets/images/features-columns.png" },
  @{ Url = "https://www.figma.com/api/mcp/asset/67405b4d-6061-4ce9-99f4-0ba7857ea765/e400fba704536508.png"; Out = "public/assets/images/testimonial-spheres.png" },
  @{ Url = "https://www.figma.com/api/mcp/asset/46b4cb9c-0c0f-413d-aee5-05803b9d2875/a3c2aa176c7cee39.png"; Out = "public/assets/images/landscape-winding-path.png" },

  # --- SVG Icons & Logos (11) ---
  @{ Url = "https://www.figma.com/api/mcp/asset/e2786d84-7cec-45d9-ae08-0361911935e0/e7372642833ee4a0.svg"; Out = "public/assets/icons/arrow-up-right.svg" },
  @{ Url = "https://www.figma.com/api/mcp/asset/7e6637d8-89ca-419e-ae46-a1b7894fc771/22c13d286325d80d.svg"; Out = "public/assets/icons/menu.svg" },
  @{ Url = "https://www.figma.com/api/mcp/asset/4de6f96e-1ac4-499c-bcdd-8199f4e24d46/018916ac6f2e1e0b.svg"; Out = "public/assets/icons/iphone-status-bar.svg" },
  @{ Url = "https://www.figma.com/api/mcp/asset/8b777a17-03c2-4105-a1cb-8d4f6a28f9e8/7df46a0fd248093a.svg"; Out = "public/assets/icons/cable.svg" },
  @{ Url = "https://www.figma.com/api/mcp/asset/8b777a17-03c2-4105-a1cb-8d4f6a28f9e8/0117ccc2e7d68a32.svg"; Out = "public/assets/icons/earth.svg" },
  @{ Url = "https://www.figma.com/api/mcp/asset/8b777a17-03c2-4105-a1cb-8d4f6a28f9e8/7ada230fabbb9990.svg"; Out = "public/assets/icons/account.svg" },
  @{ Url = "https://www.figma.com/api/mcp/asset/8b777a17-03c2-4105-a1cb-8d4f6a28f9e8/48d43bb9a033726e.svg"; Out = "public/assets/icons/chart.svg" },
  @{ Url = "https://www.figma.com/api/mcp/asset/c5e5b409-844b-4bd8-91ce-2fb4b4bfcb35/6a995bee613ff2cf.svg"; Out = "public/assets/icons/check-accent.svg" },
  @{ Url = "https://www.figma.com/api/mcp/asset/c5e5b409-844b-4bd8-91ce-2fb4b4bfcb35/ffddbdfdc0e50c90.svg"; Out = "public/assets/icons/check-muted.svg" },
  @{ Url = "https://www.figma.com/api/mcp/asset/c5e5b409-844b-4bd8-91ce-2fb4b4bfcb35/0cd5c93bfe224be5.svg"; Out = "public/assets/icons/close.svg" },
  @{ Url = "https://www.figma.com/api/mcp/asset/5f78daf1-c4fe-4c1b-8151-5b910ad74a4b/739c7b7f7205ece9.svg"; Out = "public/assets/icons/area-mark.svg" }
)

foreach ($a in $assets) {
  curl.exe -sSL $a.Url -o $a.Out
  Write-Host "Downloaded $($a.Out)"
}
```
