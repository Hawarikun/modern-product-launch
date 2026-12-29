import fs from 'node:fs';
import path from 'node:path';

const distHtmlPath = path.resolve('dist/index.html');
const distContactPath = path.resolve('dist/contact/index.html');
const distSitemapPath = path.resolve('dist/sitemap.xml');
const packageJsonPath = path.resolve('package.json');

if (!fs.existsSync(distHtmlPath)) {
  console.error('FAIL: dist/index.html missing. Run npm run build first.');
  process.exit(1);
}

const html = fs.readFileSync(distHtmlPath, 'utf8');
const contactHtml = fs.existsSync(distContactPath) ? fs.readFileSync(distContactPath, 'utf8') : '';
const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
const failures = [];

if (!fs.existsSync(distContactPath)) {
  failures.push('Missing built contact page: dist/contact/index.html');
}

if (!fs.existsSync(distSitemapPath) || fs.statSync(distSitemapPath).size === 0) {
  failures.push('Missing or empty built sitemap: dist/sitemap.xml');
}

if (!pkg.dependencies?.gsap || !pkg.dependencies?.lenis) {
  failures.push('package.json must include both gsap and lenis');
}

if (pkg.dependencies?.['locomotive-scroll']) {
  failures.push('package.json must not include locomotive-scroll alongside lenis');
}

// Favicon & Webclip SVG checks
const faviconSvgPath = path.resolve('public/favicon.svg');
if (!fs.existsSync(faviconSvgPath) || fs.statSync(faviconSvgPath).size === 0) {
  failures.push('Missing or empty public/favicon.svg');
} else {
  const faviconSvg = fs.readFileSync(faviconSvgPath, 'utf8');
  if (faviconSvg.includes('M50.4 78.5')) {
    failures.push('public/favicon.svg still uses the default Astro rocket logo');
  }
}

for (const publicAsset of [
  'public/webclip.svg',
  'public/site.webmanifest',
  'public/robots.txt',
  'public/llms.txt',
]) {
  const fullPath = path.resolve(publicAsset);
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).size === 0) {
    failures.push(`Missing or empty required SEO/icon asset: ${publicAsset}`);
  }
}

if (html.includes('figma.com/api/mcp/asset')) {
  failures.push('Temporary Figma MCP asset URL found in built HTML');
}

if (!html.includes('<noscript>') || !html.includes('page-loader')) {
  failures.push('Missing <noscript> fallback for .page-loader in built HTML');
}

if (!html.includes('data-page-transition')) {
  failures.push('Missing page transition curtain hook in built HTML');
}

// SEO / AEO / GEO / AIO checks across built pages
const requiredHeadHooks = [
  'rel="canonical"',
  'property="og:title"',
  'property="og:description"',
  'property="og:image"',
  'name="twitter:card"',
  'application/ld+json',
  'rel="apple-touch-icon" href="/webclip.svg"',
  'rel="manifest" href="/site.webmanifest"',
  'href="/llms.txt"',
];

for (const [pageLabel, pageHtml] of [
  ['dist/index.html', html],
  ['dist/contact/index.html', contactHtml],
]) {
  if (!pageHtml) continue;
  for (const hook of requiredHeadHooks) {
    if (!pageHtml.includes(hook)) {
      failures.push(`${pageLabel} missing SEO/AEO/GEO hook: ${hook}`);
    }
  }
}

if (!html.includes('"@type":"FAQPage"')) {
  failures.push('dist/index.html missing FAQPage JSON-LD schema for AEO/GEO');
}

// Image alt + title checks for all content .webp images (excluding decorative aria-hidden overlays)
const imgTags = html.match(/<img\b[^>]*>/gi) ?? [];
for (const tag of imgTags) {
  if (!tag.includes('.webp')) continue;
  if (tag.includes('aria-hidden="true"')) continue;
  if (!/\balt="[^"]+"/i.test(tag)) {
    failures.push(`Content .webp <img> missing non-empty alt attribute: ${tag}`);
  }
  if (!/\btitle="[^"]+"/i.test(tag)) {
    failures.push(`Content .webp <img> missing non-empty title attribute: ${tag}`);
  }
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
  '/assets/images/hero-ipad-screen.webp',
  '/assets/images/hero-iphone-bg.webp',
  '/assets/images/hero-iphone-overlay.webp',
  '/assets/images/logo-1.webp',
  '/assets/images/logo-2.webp',
  '/assets/images/logo-3.webp',
  '/assets/images/logo-4.webp',
  '/assets/images/logo-5.webp',
  '/assets/images/logo-6.webp',
  '/assets/images/benefits-mountain.webp',
  '/assets/images/features-columns.webp',
  '/assets/images/testimonial-spheres.webp',
  '/assets/images/landscape-winding-path.webp',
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
    failures.push(`Missing local asset reference in HTML: ${asset}`);
  }
  const publicFile = path.resolve('public', asset.replace(/^\//, ''));
  if (!fs.existsSync(publicFile) || fs.statSync(publicFile).size === 0) {
    failures.push(`Missing or empty file on disk: ${publicFile}`);
  }
}

if (failures.length > 0) {
  console.error('VERIFICATION FAILED:\n- ' + failures.join('\n- '));
  process.exit(1);
}

console.log(
  'PASS: All static HTML, semantic, SEO/AEO/GEO/AIO, SVG favicon/webclip, image alt/title, motion hooks, and 24 local asset checks passed.'
);
