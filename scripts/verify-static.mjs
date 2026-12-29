import fs from 'node:fs';
import path from 'node:path';

const distHtmlPath = path.resolve('dist/index.html');
const distContactPath = path.resolve('dist/contact/index.html');
const packageJsonPath = path.resolve('package.json');

if (!fs.existsSync(distHtmlPath)) {
  console.error('FAIL: dist/index.html missing. Run npm run build first.');
  process.exit(1);
}

const html = fs.readFileSync(distHtmlPath, 'utf8');
const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
const failures = [];

if (!fs.existsSync(distContactPath)) {
  failures.push('Missing built contact page: dist/contact/index.html');
}

if (!pkg.dependencies?.gsap || !pkg.dependencies?.lenis) {
  failures.push('package.json must include both gsap and lenis');
}

if (pkg.dependencies?.['locomotive-scroll']) {
  failures.push('package.json must not include locomotive-scroll alongside lenis');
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
  'PASS: All static HTML, semantic, motion/transition hooks, contact route, and 24 local asset checks passed.'
);
