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
  '/assets/images/logo-2.png',
  '/assets/images/logo-3.png',
  '/assets/images/logo-4.png',
  '/assets/images/logo-5.png',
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

console.log('PASS: All static HTML, semantic, hook, and 24 local asset checks passed.');
