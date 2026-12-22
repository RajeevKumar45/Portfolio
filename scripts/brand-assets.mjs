/**
 * Generates brand images with a local Chrome:
 *   - public/og-image.png         social-sharing image (1200x630)
 *   - public/apple-touch-icon.png Apple touch icon (180x180)
 *   - src/assets/profile/*.webp   portrait crops, only when --portrait is given
 *
 * Usage:
 *   npm run assets:brand
 *   npm run assets:brand -- --portrait "C:/path/to/photo.jpg"
 *
 * PORTRAIT_CROPS frames head and chest in the current photo (960 x 1280, standing).
 * Adjust the fractions for a differently framed photo.
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { site } from '../src/config/site.ts';
import { launchBrowser } from './lib/browser.mjs';

const root = path.resolve(import.meta.dirname, '..');
const profileDir = path.join(root, 'src', 'assets', 'profile');

/** 4:5 crop as fractions of the source image. The larger size is the crop's native resolution. */
const PORTRAIT_CROP = { x: 190 / 960, y: 128 / 1280, w: 596 / 960, h: 745 / 1280 };
const PORTRAIT_CROPS = [
  { file: 'rajeev-kumar-596.webp', crop: PORTRAIT_CROP, width: 596, height: 745 },
  { file: 'rajeev-kumar-400.webp', crop: PORTRAIT_CROP, width: 400, height: 500 },
];

const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const dataUrl = (file, type) => `data:${type ?? MIME[path.extname(file).toLowerCase()]};base64,${readFileSync(file).toString('base64')}`;

// Fonts are inlined as data URLs so they load in a blank page without file access.
const font = (pkg, file) => dataUrl(path.join(root, 'node_modules', pkg, 'files', file), 'font/woff2');
const fonts = `
  @font-face { font-family: 'Archivo'; font-weight: 100 900; font-stretch: 62% 125%; src: url('${font('@fontsource-variable/archivo', 'archivo-latin-wdth-normal.woff2')}') format('woff2'); }
`;

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

const portraitArg = process.argv.indexOf('--portrait');
const portraitSource = portraitArg > -1 ? path.resolve(process.argv[portraitArg + 1] ?? '') : null;
if (portraitSource && !existsSync(portraitSource)) {
  throw new Error(`Portrait source not found: ${portraitSource}`);
}

const favicon = readFileSync(path.join(root, 'public', 'favicon.svg'), 'utf8');

const browser = await launchBrowser();
try {
  const newPage = async (viewport) => {
    const page = await browser.newPage();
    await page.setViewport({ ...viewport, deviceScaleFactor: 1 });
    return page;
  };

  // ---------- Portrait crops ----------
  if (portraitSource) {
    mkdirSync(profileDir, { recursive: true });
    const source = dataUrl(portraitSource);
    for (const output of PORTRAIT_CROPS) {
      const page = await newPage({ width: output.width, height: output.height });
      await page.setContent(
        `<!doctype html><html><body style="margin:0;overflow:hidden;background:#fff"><img id="photo" src="${source}" style="position:absolute"></body></html>`,
        { waitUntil: 'load' },
      );
      await page.evaluate(({ crop, width, height }) => {
        const image = document.getElementById('photo');
        const scaleX = width / (crop.w * image.naturalWidth);
        const scaleY = height / (crop.h * image.naturalHeight);
        image.style.width = `${image.naturalWidth * scaleX}px`;
        image.style.height = `${image.naturalHeight * scaleY}px`;
        image.style.left = `${-crop.x * image.naturalWidth * scaleX}px`;
        image.style.top = `${-crop.y * image.naturalHeight * scaleY}px`;
        return image.decode();
      }, output);
      const file = path.join(profileDir, output.file);
      await page.screenshot({ path: file, type: 'webp', quality: 86 });
      await page.close();
      console.log(`Rendered ${path.relative(root, file)}`);
    }
  }

  // ---------- Social-sharing image ----------
  const portraitFile = path.join(profileDir, 'rajeev-kumar-596.webp');
  const portraitHtml = existsSync(portraitFile) ? `<img class="portrait" src="${dataUrl(portraitFile)}" alt="">` : '';

  const ogHtml = `<!doctype html><html><head><style>
    ${fonts}
    * { box-sizing: border-box; margin: 0; }
    body { width: 1200px; height: 630px; overflow: hidden; background: #f5f4fa; color: #171a31; font-family: 'Archivo', sans-serif; }
    .content { display: flex; flex-direction: column; justify-content: space-between; width: ${portraitHtml ? '696px' : '100%'}; height: 100%; padding: 64px 0 64px 68px; }
    .name { font-size: 34px; font-weight: 640; font-stretch: 114%; letter-spacing: -0.02em; }
    h1 { font-size: 62px; font-weight: 640; font-stretch: 114%; line-height: 1.06; letter-spacing: -0.03em; text-wrap: balance; }
    .footer { font-size: 25px; text-wrap: balance; line-height: 1.4; color: #474a63; }
    .portrait { position: absolute; top: 0; right: 0; width: 440px; height: 630px; object-fit: cover; object-position: 50% 20%; }
  </style></head><body>${portraitHtml}<div class="content">
    <p class="name">${escapeHtml(site.name)}</p>
    <h1>${escapeHtml(site.hero.headline)}</h1>
    <p class="footer">${escapeHtml(site.headline)}</p>
  </div></body></html>`;

  const iconHtml = `<!doctype html><html><head><style>
    * { margin: 0; }
    body { width: 180px; height: 180px; overflow: hidden; background: #171a31; display: grid; place-items: center; }
    svg { width: 180px; height: 180px; }
  </style></head><body>${favicon.replace('rx="13"', 'rx="0"').replace('x="2" y="2" width="60" height="60"', 'x="0" y="0" width="64" height="64"')}</body></html>`;

  const render = async (html, viewport, file) => {
    const page = await newPage(viewport);
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const output = path.join(root, 'public', file);
    await page.screenshot({ path: output, type: 'png' });
    await page.close();
    console.log(`Rendered ${path.relative(root, output)}`);
  };

  await render(ogHtml, { width: 1200, height: 630 }, 'og-image.png');
  await render(iconHtml, { width: 180, height: 180 }, 'apple-touch-icon.png');
} finally {
  await browser.close();
}
