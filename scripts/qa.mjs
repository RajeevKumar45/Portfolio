/**
 * Browser QA for the built portfolio.
 *
 *   npm run build && npm run preview      # in one terminal
 *   npm run qa                            # in another (defaults to http://localhost:4173/)
 *   npm run qa -- https://example.com/    # or test another address
 *   npm run qa -- --group demos-mobile    # one group only
 *
 * Checks layout at five viewports, navigation, the mobile menu, every project
 * demo, links, metadata, accessibility (axe-core), GitHub API failure handling,
 * and guards against fabricated claims. Screenshots go to .cache/qa/.
 *
 * The groups are independent and run at the same time, each in its own isolated
 * browser session. GitHub API calls are answered from one cached real response,
 * so repeated runs do not use up the 60-requests-per-hour limit.
 */
import { AsyncLocalStorage } from 'node:async_hooks';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { launchBrowser } from './lib/browser.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, '.cache', 'qa');
mkdirSync(outDir, { recursive: true });

const args = process.argv.slice(2);
const groupFlag = args.indexOf('--group');
const onlyGroup = groupFlag > -1 ? args.splice(groupFlag, 2)[1] : null;
const BASE_URL = args[0] ?? process.env.QA_URL ?? 'http://localhost:4173/';
/** Half the processor's threads, so the computer stays usable. */
const GROUPS_AT_ONCE = Math.max(2, Math.floor(os.availableParallelism() / 2));

const GITHUB_USER = 'rajeevkumar-05';
const repo = (name) => `https://github.com/${GITHUB_USER}/${name}`;
const EXPECTED = {
  title: 'Rajeev Kumar | Software Developer Portfolio',
  description:
    'Rajeev Kumar is an engineering student who builds practical AI, full-stack and systems software. See selected projects, with working demos to try in your browser.',
  profileLinks: [
    'https://github.com/rajeevkumar-05',
    'https://www.linkedin.com/in/rajeev-kumar-88a1252a3/',
    'https://leetcode.com/u/rmml71URiv/',
  ],
  /** Project id → repository. Cards marked live show GitHub's last-updated date. */
  projects: {
    forgeweb: { repo: repo('ForgeWeb'), live: true },
    codelens: { repo: repo('CodeLens'), live: true },
    legacyguard: { repo: repo('legacyguard'), live: true },
    'talkbridge-ai': { repo: repo('realtime-voice-translation-calls'), live: true },
    'same-heartbeat': { repo: repo('same-heartbeat'), live: true },
    vigil: { repo: repo('vigil'), live: true },
    shapein3d: { repo: repo('ShapeIn3D'), live: true },
    'hidden-clause-finder': { repo: repo('hidden-clause-finder'), live: true },
    'typeforge-ai': { repo: repo('typeforge-ai'), live: true },
    'medicine-explorer': { repo: repo('Drug-Side-Effect-Risk-Predictor'), live: true },
    finora: { repo: repo('Finora'), live: true },
    farmquest: { repo: repo('farmquest'), live: false },
    'project-board': { repo: repo('CodeAlpha_Project_Management_Tool'), live: false },
    store: { repo: repo('CodeAlpha_Ecommerce_Store'), live: false },
  },
  /** Apps, videos and guides that were checked by hand. Any other project link fails. */
  projectLinks: [
    'https://youtu.be/UopHlDcLVDA',
    'https://rajeevkumar-05.github.io/legacyguard/academy/',
    'https://codelens-pied.vercel.app',
    'https://same-heartbeat.streamlit.app/',
    'https://codespaces.new/rajeevkumar-05/ShapeIn3D',
    'https://typeforge-ai-frontend.vercel.app',
    'https://farmquest-psi.vercel.app',
  ],
  /** "Selected Projects", in order. */
  major: [
    { id: 'forgeweb', name: 'ForgeWeb', featured: true, demoUrl: null, panel: false },
    { id: 'codelens', name: 'CodeLens', featured: true, demoUrl: 'https://codelens-pied.vercel.app', panel: true },
    { id: 'legacyguard', name: 'LegacyGuard', featured: false, demoUrl: null, panel: true },
    { id: 'talkbridge-ai', name: 'TalkBridge AI', featured: false, demoUrl: null, panel: false },
    { id: 'same-heartbeat', name: 'Same Heartbeat', featured: false, demoUrl: 'https://same-heartbeat.streamlit.app/', panel: true },
  ],
  sections: ['home', 'projects', 'skills', 'about', 'contact'],
  demos: 6,
};

const VIEWPORTS = [
  { name: 'mobile-375', width: 375, height: 812, isMobile: true, hasTouch: true },
  { name: 'mobile-430', width: 430, height: 932, isMobile: true, hasTouch: true },
  { name: 'tablet-768', width: 768, height: 1024, isMobile: true, hasTouch: true },
  { name: 'laptop-1366', width: 1366, height: 768 },
  { name: 'desktop-1920', width: 1920, height: 1080 },
];

// Claims the portfolio must never make without evidence. Demo panels are left
// out of this check, because their percentages are computed on the page.
const FORBIDDEN_TEXT = [
  /\bCGPA\b/i,
  /\bGPA\b/i,
  /\b8\.76\b/,
  /\bintern(ship)?s?\b/i,
  /\baward/i,
  /\bcertif/i,
  /years? of experience/i,
  /problems? solved/i,
  /\branking\b/i,
  /\bcontest rating\b/i,
  /\btestimonial/i,
  /\b\d+(\.\d+)?\s?%/,
  /\b\d{1,3}(,\d{3})+\+/,
];

const results = [];
/** Lines of the group that is running, so that groups do not mix their output. */
const groupOutput = new AsyncLocalStorage();
const record = (status, name, details = '') => {
  results.push({ status, name, details });
  const tag = status === 'pass' ? 'PASS' : status === 'warn' ? 'WARN' : 'FAIL';
  const line = `${tag}  ${name}${details ? `\n      ${details}` : ''}`;
  const lines = groupOutput.getStore();
  if (lines) lines.push(line);
  else console.log(line);
};
const check = (name, ok, details = '') => record(ok ? 'pass' : 'fail', name, ok ? '' : details);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------- GitHub fixture (one real response, cached for an hour) ----------

/** Used when GitHub refuses the request, so the checks still run without network luck. */
const STAND_IN = Object.values(EXPECTED.projects)
  .filter((project) => project.repo.startsWith(repo('')))
  .map((project) => ({ name: project.repo.split('/').pop(), html_url: project.repo, pushed_at: '2026-01-01T00:00:00Z' }));

async function loadGitHubFixture() {
  const file = path.join(outDir, 'github-fixture.json');
  if (existsSync(file) && Date.now() - statSync(file).mtimeMs < 60 * 60 * 1000) {
    return { data: JSON.parse(readFileSync(file, 'utf8')), source: 'cached real response' };
  }
  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed&type=owner`,
      { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-qa' } },
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    writeFileSync(file, JSON.stringify(data));
    return { data, source: 'live response' };
  } catch (error) {
    return { data: STAND_IN, source: `stand-in list, because GitHub's was unavailable (${error.message})`, standIn: true };
  }
}

const fixture = await loadGitHubFixture();
record(fixture.standIn ? 'warn' : 'pass', `GitHub API fixture: ${fixture.source}`);

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-expose-headers': 'x-ratelimit-remaining',
};

function answerGitHub(request, mode) {
  if (request.method() === 'OPTIONS') {
    return request.respond({ status: 204, headers: { ...CORS, 'access-control-allow-headers': '*' } });
  }
  switch (mode) {
    case 'fixture':
      return request.respond({ status: 200, contentType: 'application/json', headers: CORS, body: JSON.stringify(fixture.data) });
    case 'rate-limited':
      return request.respond({
        status: 403,
        contentType: 'application/json',
        headers: { ...CORS, 'x-ratelimit-remaining': '0' },
        body: '{"message":"API rate limit exceeded"}',
      });
    case 'server-error':
      return request.respond({ status: 502, contentType: 'text/plain', headers: CORS, body: 'Bad gateway' });
    case 'offline':
      return request.abort('internetdisconnected');
    case 'malformed':
      return request.respond({ status: 200, contentType: 'application/json', headers: CORS, body: '{"unexpected":' });
    case 'empty':
      return request.respond({ status: 200, contentType: 'application/json', headers: CORS, body: '[]' });
    default:
      return request.continue();
  }
}


// ---------- Page helpers ----------

const browser = await launchBrowser({ protocolTimeout: 60000 });

async function openPage(viewport, { github = 'fixture', reducedMotion = false, hash = '' } = {}) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  // Several pages are open at once. Each one behaves as if it had the focus.
  const session = await page.createCDPSession();
  await session.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await page.setViewport({ deviceScaleFactor: 1, ...viewport });
  if (reducedMotion) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);

  const logs = { console: [], pageErrors: [], failedRequests: [] };
  page.on('console', (message) => {
    if (['error', 'warn', 'warning'].includes(message.type())) {
      const location = message.location()?.url ?? '';
      logs.console.push({ type: message.type(), text: message.text(), url: location });
    }
  });
  page.on('pageerror', (error) => logs.pageErrors.push(error.message));
  // A stray click on an external link would open a tab and background this page.
  page.on('popup', (popup) => {
    logs.popups = (logs.popups ?? 0) + 1;
    popup?.close().catch(() => undefined);
  });
  page.on('requestfailed', (request) => {
    if (!request.url().startsWith('https://api.github.com/')) {
      logs.failedRequests.push(`${request.url()} (${request.failure()?.errorText})`);
    }
  });

  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().startsWith('https://api.github.com/')) return answerGitHub(request, github);
    // Tests set page.formReply to answer contact-form submissions without sending real mail.
    if (request.url().startsWith('https://formspree.io/') && page.formReply) {
      return request.respond({ contentType: 'application/json', headers: CORS, ...page.formReply });
    }
    return request.continue();
  });

  await page.goto(`${BASE_URL}${hash}`, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  return { context, page, logs };
}

/** The address shown in the contact section. Used only for comparisons with the page itself. */
const shownAddress = (page) =>
  page.$eval('#contact a[href^="https://mail.google.com/"]', (anchor) => anchor.textContent.match(/\S+@\S+\.\w+/)?.[0] ?? '');

/** Console problems, ignoring the browser's own log line for an intentionally failed API call. */
function consoleProblems(logs, { allowGitHubNetworkErrors = false } = {}) {
  return logs.console.filter(
    (entry) =>
      !(allowGitHubNetworkErrors && /Failed to load resource/i.test(entry.text) && (entry.url.includes('api.github.com') || entry.url === '')),
  );
}

/** Opens or closes every "Try the working demo" and "See how it works" panel. */
const setPanels = (page, open) =>
  page.evaluate((value) => {
    for (const details of document.querySelectorAll('details')) details.open = value;
  }, open);

/** Scrolls one screen at a time so lazy images load, then waits for them to decode. */
async function scrollThrough(page) {
  await page.evaluate(async () => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    document.documentElement.style.scrollBehavior = 'auto';
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
      window.scrollTo(0, y);
      await frame();
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await frame();
    const settle = (promise) => Promise.race([promise.catch(() => undefined), new Promise((resolve) => setTimeout(resolve, 8000))]);
    await Promise.all([...document.images].map((image) => settle(image.decode())));
    window.scrollTo(0, 0);
    await frame();
    document.documentElement.style.scrollBehavior = '';
  });
}

/** A point below the open menu that is not a link or button, for "tap outside" tests. */
async function findInertPoint(page) {
  return page.evaluate(() => {
    for (let y = window.innerHeight - 40; y > 80; y -= 20) {
      for (const x of [8, 12, window.innerWidth - 8]) {
        const element = document.elementFromPoint(x, y);
        if (element && !element.closest('a, button, header, input, label')) return { x, y };
      }
    }
    return null;
  });
}


const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

async function checkAccessibility(page, label) {
  await page.evaluate(axeSource);
  const axe = await page.evaluate(async () => {
    const result = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
    });
    return result.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      wcag: violation.tags.some((tag) => /^wcag\d/.test(tag)),
      nodes: violation.nodes.slice(0, 4).map((node) => node.target.join(' ')),
    }));
  });
  const wcag = axe.filter((violation) => violation.wcag);
  const practice = axe.filter((violation) => !violation.wcag);
  check(`${label} axe-core: no WCAG 2.2 A/AA violations`, wcag.length === 0, JSON.stringify(wcag));
  if (practice.length) record('warn', `${label} axe-core best-practice notes`, JSON.stringify(practice));
  else record('pass', `${label} axe-core: no best-practice issues`);
}

// ---------- Responsive layout ----------

async function checkLayout(viewport) {
  const { context, page, logs } = await openPage(viewport);
  await setPanels(page, true);
  await scrollThrough(page);

  const layout = await page.evaluate(() => {
    const width = window.innerWidth;
    const clippedByAncestor = (element) => {
      for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (['hidden', 'clip'].includes(style.overflowX) || ['hidden', 'clip'].includes(style.overflow)) {
          const rect = node.getBoundingClientRect();
          if (rect.right <= width + 1 && rect.left >= -1) return true;
        }
      }
      return false;
    };
    const offenders = [];
    for (const element of document.body.querySelectorAll('*')) {
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if ((rect.right > width + 1 || rect.left < -1) && !clippedByAncestor(element)) {
        offenders.push(`${element.tagName.toLowerCase()}.${String(element.className).slice(0, 60)} (${Math.round(rect.left)}→${Math.round(rect.right)})`);
      }
    }

    // Text cut off by a card or container (overflow: hidden hides it from the check above).
    const clippedText = [];
    for (const element of document.body.querySelectorAll('*')) {
      const ownText = [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      if (!ownText) continue;
      const style = getComputedStyle(element);
      if (style.textOverflow === 'ellipsis' || element.closest('.sr-only, [aria-hidden="true"]')) continue;
      const rect = element.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1) continue;
      let clipper = element.parentElement;
      while (clipper && clipper !== document.body) {
        const clipStyle = getComputedStyle(clipper);
        if (['hidden', 'clip'].includes(clipStyle.overflowX)) break;
        clipper = clipper.parentElement;
      }
      const bounds = clipper && clipper !== document.body ? clipper.getBoundingClientRect() : { left: 0, right: width };
      if (rect.right > bounds.right + 1 || rect.left < bounds.left - 1) {
        clippedText.push(`"${element.textContent.trim().slice(0, 40)}" (${Math.round(rect.left)}→${Math.round(rect.right)}, container ${Math.round(bounds.left)}→${Math.round(bounds.right)})`);
      }
    }

    const smallTargets = [];
    const tightTargets = [];
    for (const element of document.querySelectorAll('a[href], button')) {
      const style = getComputedStyle(element);
      if (style.display === 'inline' || style.visibility === 'hidden') continue;
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0 || element.closest('[hidden]')) continue;
      if (element.matches('a[href="#main"]')) continue; // skip link is only shown on focus
      const label = (element.textContent || element.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
      if (rect.width < 24 || rect.height < 24) smallTargets.push(`${label} ${Math.round(rect.width)}x${Math.round(rect.height)}`);
      else if (rect.height < 40) tightTargets.push(`${label} ${Math.round(rect.width)}x${Math.round(rect.height)}`);
    }

    return {
      scrollWidth: document.documentElement.scrollWidth,
      width,
      offenders: offenders.slice(0, 12),
      clippedText: clippedText.slice(0, 12),
      smallTargets,
      tightTargets,
    };
  });

  check(
    `[${viewport.name}] no horizontal overflow`,
    layout.scrollWidth <= layout.width && layout.offenders.length === 0,
    `scrollWidth=${layout.scrollWidth} viewport=${layout.width}; ${layout.offenders.join('; ')}`,
  );
  check(`[${viewport.name}] no text clipped by its container`, layout.clippedText.length === 0, layout.clippedText.join('; '));
  check(`[${viewport.name}] tap targets are at least 24x24 px`, layout.smallTargets.length === 0, layout.smallTargets.join('; '));
  if (layout.tightTargets.length) {
    record('warn', `[${viewport.name}] targets under 40 px tall`, layout.tightTargets.join('; '));
  }

  const problems = consoleProblems(logs);
  check(
    `[${viewport.name}] clean console (no errors or warnings)`,
    problems.length === 0 && logs.pageErrors.length === 0 && logs.failedRequests.length === 0,
    [...problems.map((entry) => `${entry.type}: ${entry.text}`), ...logs.pageErrors, ...logs.failedRequests].join(' | '),
  );

  const shown = await page.evaluate(() => {
    const image = document.querySelector('[data-hero-portrait]');
    const rect = image?.getBoundingClientRect();
    return {
      visible: Boolean(rect && rect.width > 0 && rect.height > 0),
      loaded: Boolean(image?.complete && image.naturalWidth > 1),
      source: image?.currentSrc.split('/').pop() ?? null,
      width: rect ? Math.round(rect.width) : 0,
      alt: image?.getAttribute('alt') ?? '',
    };
  });
  check(
    `[${viewport.name}] portrait shown and loaded, with alt text`,
    shown.visible && shown.loaded && /Rajeev Kumar/.test(shown.alt),
    JSON.stringify(shown),
  );

  await setPanels(page, false);
  await wait(400);
  await page.screenshot({ path: path.join(outDir, `${viewport.name}.png`), fullPage: true });
  await context.close();
}

// ---------- Document metadata, structure, links, and content ----------

async function checkContent() {
  const { context, page } = await openPage(VIEWPORTS[3], { reducedMotion: true });
  await setPanels(page, true);
  await scrollThrough(page);
  const info = await page.evaluate(() => {
    const meta = (selector) => document.querySelector(selector)?.getAttribute('content') ?? null;
    const headings = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((heading) => Number(heading.tagName[1]));
    let skipped = null;
    headings.reduce((previous, level) => {
      if (level > previous + 1 && !skipped) skipped = `h${previous} → h${level}`;
      return level;
    }, 1);
    let jsonLd = null;
    try {
      jsonLd = JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent ?? 'null');
    } catch {
      jsonLd = 'invalid';
    }
    const anchors = [...document.querySelectorAll('a')].map((anchor) => ({
      href: anchor.getAttribute('href'),
      target: anchor.getAttribute('target'),
      rel: anchor.getAttribute('rel') ?? '',
      text: anchor.textContent.trim().replace(/\s+/g, ' '),
    }));
    const projects = [...document.querySelectorAll('[data-project-id]')].map((project) => ({
      id: project.dataset.projectId,
      links: [...project.querySelectorAll('a[href^="http"]')].map((anchor) => anchor.getAttribute('href')),
      updated: Boolean(project.querySelector('[data-repo-updated]')),
      steps: project.querySelectorAll('ol li').length,
    }));
    const images = [...document.querySelectorAll('img')];
    const wrongShape = images
      .filter((img) => Math.abs(img.getAttribute('width') / img.getAttribute('height') - img.naturalWidth / img.naturalHeight) > 0.02)
      .map((img) => img.currentSrc.split('/').pop());
    const demos = [...document.querySelectorAll('[data-demo]')];
    for (const demo of demos) demo.style.display = 'none';
    const text = document.body.innerText;
    for (const demo of demos) demo.style.display = '';
    return {
      lang: document.documentElement.lang,
      title: document.title,
      description: meta('meta[name="description"]'),
      ogTitle: meta('meta[property="og:title"]'),
      ogDescription: meta('meta[property="og:description"]'),
      ogImage: meta('meta[property="og:image"]'),
      twitterCard: meta('meta[name="twitter:card"]'),
      favicon: document.querySelector('link[rel="icon"]')?.getAttribute('href') ?? null,
      jsonLd,
      h1Count: headings.filter((level) => level === 1).length,
      skipped,
      imagesMissingAlt: images.filter((img) => !img.hasAttribute('alt')).length,
      imagesLoaded: images.every((img) => img.complete && img.naturalWidth > 0),
      wrongShape,
      ids: [...document.querySelectorAll('[id]')].map((element) => element.id),
      anchors,
      projects,
      demos: demos.length,
      text,
    };
  });
  const address = await shownAddress(page);

  check('html lang is "en"', info.lang === 'en', `lang=${info.lang}`);
  check('page title', info.title === EXPECTED.title, info.title);
  check('meta description', info.description === EXPECTED.description, String(info.description));
  check(
    'Open Graph and Twitter tags',
    info.ogTitle === EXPECTED.title && info.ogDescription === EXPECTED.description && Boolean(info.ogImage) && info.twitterCard === 'summary_large_image',
    JSON.stringify({ ogTitle: info.ogTitle, ogImage: info.ogImage, twitterCard: info.twitterCard }),
  );
  check('favicon linked', Boolean(info.favicon), String(info.favicon));
  check('JSON-LD Person data parses', info.jsonLd && info.jsonLd !== 'invalid' && info.jsonLd['@type'] === 'Person', JSON.stringify(info.jsonLd));
  check('exactly one h1', info.h1Count === 1, `h1 count=${info.h1Count}`);
  check('heading levels never skip', !info.skipped, String(info.skipped));
  check('all images have alt text and load', info.imagesMissingAlt === 0 && info.imagesLoaded, `missing alt=${info.imagesMissingAlt}, loaded=${info.imagesLoaded}`);
  check('image sizes in the config match the files', info.wrongShape.length === 0, info.wrongShape.join(', '));
  check('all five sections exist', EXPECTED.sections.every((id) => info.ids.includes(id)));
  const duplicateIds = info.ids.filter((id, index) => info.ids.indexOf(id) !== index);
  check('ids are unique', duplicateIds.length === 0, duplicateIds.join(', '));

  const badHrefs = info.anchors.filter((anchor) => !anchor.href || anchor.href === '#' || anchor.href.startsWith('javascript:'));
  check('no empty or placeholder links', badHrefs.length === 0, JSON.stringify(badHrefs));
  const brokenHashes = info.anchors.filter((anchor) => anchor.href?.startsWith('#') && !info.ids.includes(anchor.href.slice(1)));
  check('every in-page link has a target', brokenHashes.length === 0, JSON.stringify(brokenHashes.map((anchor) => anchor.href)));
  const unsafeExternal = info.anchors.filter(
    (anchor) => /^https?:/.test(anchor.href) && (anchor.target !== '_blank' || !anchor.rel.includes('noopener')),
  );
  check('external links open in a new tab with rel="noopener"', unsafeExternal.length === 0, JSON.stringify(unsafeExternal));
  const hrefs = new Set(info.anchors.map((anchor) => anchor.href));
  const missing = EXPECTED.profileLinks.filter((link) => !hrefs.has(link));
  check('required profile links present', missing.length === 0, `missing: ${missing.join(', ')}`);
  const otherAccounts = [...hrefs].filter((href) => /^https:\/\/(www\.)?github\.com\//.test(href ?? '') && new URL(href).pathname.split('/')[1] !== GITHUB_USER);
  check(`every GitHub link goes to ${GITHUB_USER}`, otherAccounts.length === 0, otherAccounts.join(', '));
  const composeLinks = [...hrefs].filter((href) => href?.startsWith('https://mail.google.com/'));
  check(
    'email links open a Gmail draft to the address shown on the page',
    /^\S+@\S+\.\S+$/.test(address) && composeLinks.length > 0 && composeLinks.every((href) => new URL(href).searchParams.get('to') === address),
  );
  const mailtoLinks = info.anchors.filter((anchor) => anchor.href?.startsWith('mailto:'));
  check('no mailto: links (they do nothing without a desktop mail app)', mailtoLinks.length === 0, `${mailtoLinks.length} found`);

  // Projects
  const expectedIds = Object.keys(EXPECTED.projects);
  check(
    `all ${expectedIds.length} projects are shown, in order`,
    JSON.stringify(info.projects.map((project) => project.id)) === JSON.stringify(expectedIds),
    info.projects.map((project) => project.id).join(', '),
  );
  const major = await page.evaluate(
    (ids) =>
      ids.map((id) => {
        const card = document.getElementById(`project-${id}`);
        const link = (label) => [...card.querySelectorAll('a')].find((anchor) => anchor.textContent.trim().startsWith(label))?.getAttribute('href') ?? null;
        return {
          id,
          name: card.querySelector('h3').textContent,
          featured: Boolean(card.querySelector('[data-featured]')),
          highlights: card.querySelectorAll('ul[aria-label$="highlights"] li').length,
          technologies: card.querySelectorAll('ul[aria-label^="Built with"] li').length,
          picture: card.querySelector('img').alt.length > 20,
          github: link('GitHub'),
          demoUrl: link('Live demo'),
          panel: Boolean(card.querySelector('details [data-demo]')),
        };
      }),
    EXPECTED.major.map((project) => project.id),
  );
  for (const [index, project] of major.entries()) {
    const expected = EXPECTED.major[index];
    check(
      `selected project ${index + 1}, ${expected.name}: name, label, picture, highlights, technologies and buttons`,
      project.name === expected.name &&
        project.featured === expected.featured &&
        project.highlights >= 4 &&
        project.technologies >= 5 &&
        project.picture &&
        project.github === EXPECTED.projects[project.id].repo &&
        project.demoUrl === expected.demoUrl &&
        project.panel === expected.panel,
      JSON.stringify(project),
    );
  }
  check(
    'Same Heartbeat says that it is a prototype and not a medical device',
    await page.$eval('#project-same-heartbeat', (card) => /research and decision-support prototype/i.test(card.innerText) && /not a medical device/i.test(card.innerText)),
  );
  check(`${EXPECTED.demos} interactive demos are on the page`, info.demos === EXPECTED.demos, String(info.demos));
  for (const project of info.projects) {
    const expected = EXPECTED.projects[project.id];
    const extra = project.links.filter((href) => href !== expected?.repo && !EXPECTED.projectLinks.includes(href));
    check(
      `project "${project.id}": links to its repository, and only to checked pages`,
      project.links.includes(expected?.repo) && extra.length === 0,
      JSON.stringify(project),
    );
    if (!expected?.live) continue;
    check(`project "${project.id}": says how it works`, project.steps >= 3, `steps=${project.steps}`);
    check(`project "${project.id}": shows when its code was last updated`, project.updated, JSON.stringify(project));
  }

  const fabricated = FORBIDDEN_TEXT.filter((pattern) => pattern.test(info.text)).map((pattern) => {
    const match = info.text.match(pattern);
    return `${pattern} → "${match?.[0]}"`;
  });
  check('no fabricated metrics, credentials, or experience claims in page text', fabricated.length === 0, fabricated.join('; '));
  await context.close();

  // External link reachability (outside the browser), all at the same time.
  // Gmail draft links are never requested, because their URL contains the email address.
  const external = [...hrefs].filter((href) => /^https?:/.test(href) && !composeLinks.includes(href));
  await Promise.all(
    external.map(async (url) => {
      // Streamlit sets a cookie through redirects that fetch cannot follow.
      const streamlit = new URL(url).hostname.endsWith('.streamlit.app');
      try {
        const response = await fetch(url, {
          redirect: streamlit ? 'manual' : 'follow',
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' },
          signal: AbortSignal.timeout(30000),
        });
        if (response.ok) record('pass', `link reachable: ${url} (HTTP ${response.status})`);
        else if (streamlit && response.status === 303) record('warn', `link answers, but needs a browser to check fully (HTTP 303): ${url}`);
        else if ([403, 429, 999].includes(response.status) && /linkedin\.com|leetcode\.com/.test(url)) {
          record('warn', `link not verifiable by script (bot protection, HTTP ${response.status}): ${url}`);
        } else record('fail', `link reachable: ${url}`, `HTTP ${response.status}`);
      } catch (error) {
        record('fail', `link reachable: ${url}`, error.message);
      }
    }),
  );
}

// ---------- Desktop navigation, keyboard, and copy button ----------

async function checkNavigation() {
  const { context, page } = await openPage(VIEWPORTS[3], { reducedMotion: true });
  for (const id of EXPECTED.sections) {
    await page.click(`nav[aria-label="Primary"] ul a[href="#${id}"]`);
    await wait(350);
    const state = await page.evaluate((sectionId) => {
      const header = document.querySelector('header').getBoundingClientRect();
      const heading = document.querySelector(`#${sectionId} h1, #${sectionId} h2`).getBoundingClientRect();
      const current = document.querySelector('nav[aria-label="Primary"] ul a[aria-current="location"]')?.getAttribute('href');
      return { hash: location.hash, headerBottom: header.bottom, headingTop: heading.top, viewport: innerHeight, current, scrollY };
    }, id);
    check(
      `nav "${id}": scrolls to section, heading clear of the header, link marked current`,
      state.hash === `#${id}` && state.headingTop >= state.headerBottom && state.headingTop < state.viewport && state.current === `#${id}`,
      JSON.stringify(state),
    );
  }

  // Demo shortcuts under the introduction.
  const shortcuts = await page.$$eval('#home nav a', (anchors) => anchors.map((anchor) => anchor.getAttribute('href')));
  const landed = [];
  for (const href of shortcuts) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.click(`#home nav a[href="${href}"]`);
    await wait(150);
    landed.push(
      await page.evaluate((target) => {
        const headerBottom = document.querySelector('header').getBoundingClientRect().bottom;
        const demo = document.querySelector(`${target} [data-demo]`);
        const { top, height } = demo.getBoundingClientRect();
        return { target, clear: top >= headerBottom && top < innerHeight / 2, demo: height > 200 && demo.checkVisibility({ contentVisibilityAuto: true }) };
      }, href),
    );
  }
  check(
    'demo shortcuts: each opens and lands on a visible demo',
    landed.length === EXPECTED.demos && landed.every((item) => item.clear && item.demo),
    JSON.stringify(landed),
  );

  // Keyboard: the skip link is the first tab stop and moves focus to <main>.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  await page.keyboard.press('Tab');
  await wait(150);
  const skip = await page.evaluate(() => {
    const element = document.activeElement;
    const rect = element.getBoundingClientRect();
    return { text: element.textContent.trim(), visible: rect.top >= 0 && rect.bottom <= innerHeight };
  });
  await page.keyboard.press('Enter');
  await wait(200);
  const afterSkip = await page.evaluate(() => document.activeElement?.id);
  check('skip link is first, visible on focus, and moves focus to main', skip.text === 'Skip to content' && skip.visible && afterSkip === 'main', JSON.stringify({ skip, afterSkip }));

  // Focus ring is drawn for keyboard users.
  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  check('visible focus indicator on keyboard focus', outline !== 'none', `outline-style=${outline}`);
  await page.screenshot({ path: path.join(outDir, 'focus-ring.png') });

  // Copy address button.
  const address = await shownAddress(page);
  await context.overridePermissions(new URL(BASE_URL).origin, ['clipboard-read', 'clipboard-write', 'clipboard-sanitized-write']);
  const copyButton = await page.waitForSelector('xpath/.//button[contains(., "Copy address")]');
  await copyButton.click();
  await wait(250);
  const copied = await page.evaluate(async () => ({
    label: [...document.querySelectorAll('#contact button')].map((button) => button.textContent.trim()).join(' | '),
    clipboard: await navigator.clipboard.readText().catch((error) => `error: ${error.message}`),
    status: document.querySelector('[data-copy-status]')?.textContent ?? '',
  }));
  check(
    'copy address button copies the address and announces it',
    copied.clipboard === address && copied.label.includes('Address copied') && copied.status.includes(address),
    JSON.stringify(copied),
  );

  // Reduced motion.
  const motion = await page.evaluate(() => ({
    longest: Math.max(0, ...document.getAnimations().map((animation) => Number(animation.effect?.getComputedTiming().duration) || 0)),
    smooth: getComputedStyle(document.documentElement).scrollBehavior,
  }));
  check('reduced motion: no visible animation, instant scrolling', motion.longest < 1 && motion.smooth === 'auto', JSON.stringify(motion));
  await context.close();
}

// ---------- Contact form ----------

async function checkContactForm() {
  const { context, page } = await openPage(VIEWPORTS[3], { reducedMotion: true });
  const address = await shownAddress(page);
  // Record window.open calls instead of opening real tabs.
  await page.evaluate(() => {
    window.__opened = [];
    window.open = (url) => {
      window.__opened.push(String(url));
      return { opener: null };
    };
  });

  const form = await page.$('#contact form');
  const mode = await page.$eval('#contact form', (element) => element.dataset.formMode);
  const fields = await page.evaluate(() =>
    ['name', 'email', 'message'].map((name) => {
      const control = document.querySelector(`#contact form [name="${name}"]`);
      const label = control ? document.querySelector(`label[for="${control.id}"]`)?.textContent.trim() : null;
      return { name, present: Boolean(control), label };
    }),
  );
  check('contact form has labelled name, email, and message fields', Boolean(form) && fields.every((field) => field.present && field.label), JSON.stringify(fields));

  // Empty submission: inline errors, focus moves to the first invalid field, nothing is sent.
  await page.click('#contact form button[type="submit"]');
  await wait(150);
  const invalid = await page.evaluate(() => ({
    invalid: [...document.querySelectorAll('#contact form [aria-invalid="true"]')].map((element) => element.getAttribute('name')),
    errors: [...document.querySelectorAll('#contact form [id$="-error"]')].map((element) => element.textContent.trim()),
    focused: document.activeElement?.getAttribute('name'),
    opened: window.__opened.length,
  }));
  check(
    'contact form: empty submit shows three errors, focuses Name, sends nothing',
    invalid.invalid.length === 3 && invalid.errors.length === 3 && invalid.focused === 'name' && invalid.opened === 0,
    JSON.stringify(invalid),
  );

  await page.type('#contact form [name="name"]', 'QA Tester');
  await page.type('#contact form [name="email"]', 'qa.tester@example.com');
  await page.type('#contact form [name="message"]', 'Hello Rajeev, this is an automated QA message.');

  if (mode === 'draft') {
    await page.click('#contact form button[type="submit"]');
    await wait(200);
    const draft = await page.evaluate(() => ({
      opened: window.__opened,
      state: document.querySelector('#contact form')?.dataset.formState,
      status: document.querySelector('[data-form-status]')?.textContent.trim() ?? '',
    }));
    const url = draft.opened[0] ? new URL(draft.opened[0]) : null;
    const params = url?.searchParams;
    check(
      'contact form (Gmail mode): opens a Gmail draft to Rajeev with subject and message, and says so',
      draft.opened.length === 1 &&
        url?.origin === 'https://mail.google.com' &&
        params?.get('to') === address &&
        /QA Tester/.test(params?.get('su') ?? '') &&
        /automated QA message/.test(params?.get('body') ?? '') &&
        /qa\.tester@example\.com/.test(params?.get('body') ?? '') &&
        draft.state === 'draft-opened' &&
        /Press Send/.test(draft.status),
      JSON.stringify(draft),
    );
  } else {
    // Formspree mode: answer the request locally, first with a failure, then with success.
    page.formReply = { status: 500, body: '{"ok":false}' };
    await page.click('#contact form button[type="submit"]');
    await wait(500);
    const failed = await page.evaluate(() => document.querySelector('#contact form')?.dataset.formState);
    check('contact form (Formspree mode): a failed send shows an error, never "sent"', failed === 'error', String(failed));
    page.formReply = { status: 200, body: '{"ok":true}' };
    await page.click('#contact form button[type="submit"]');
    await wait(500);
    const sent = await page.evaluate(() => document.querySelector('[data-form-state="sent"]')?.textContent ?? null);
    check('contact form (Formspree mode): confirmed send shows "Message sent"', /Message sent/.test(sent ?? ''), String(sent));
  }
  await (await page.$('#contact')).screenshot({ path: path.join(outDir, 'contact-form.png') });
  await context.close();
}

// ---------- Mobile menu ----------

async function checkMobileMenu() {
  const { context, page } = await openPage(VIEWPORTS[0], { reducedMotion: true });
  const toggle = 'header button[aria-controls]';
  const menuState = () =>
    page.evaluate((selector) => {
      const button = document.querySelector(selector);
      const menu = document.getElementById(button.getAttribute('aria-controls'));
      return {
        expanded: button.getAttribute('aria-expanded'),
        visible: Boolean(menu && !menu.hidden && menu.getBoundingClientRect().height > 0),
        links: menu ? menu.querySelectorAll('ul a').length : 0,
        focusIsToggle: document.activeElement === button,
      };
    }, toggle);

  const initial = await menuState();
  check('mobile: menu starts closed', initial.expanded === 'false' && !initial.visible, JSON.stringify(initial));

  await page.click(toggle);
  await wait(150);
  const opened = await menuState();
  check('mobile: toggle opens the menu with all five links', opened.expanded === 'true' && opened.visible && opened.links === 5, JSON.stringify(opened));
  await page.screenshot({ path: path.join(outDir, 'mobile-menu-open.png') });

  await page.keyboard.press('Escape');
  await wait(150);
  const escaped = await menuState();
  check('mobile: Escape closes the menu and returns focus to the toggle', escaped.expanded === 'false' && !escaped.visible && escaped.focusIsToggle, JSON.stringify(escaped));

  await page.click(toggle);
  await wait(150);
  const point = await findInertPoint(page);
  if (point) await page.mouse.click(point.x, point.y);
  await wait(150);
  const outside = await menuState();
  check('mobile: tapping outside closes the menu', Boolean(point) && outside.expanded === 'false' && !outside.visible, JSON.stringify({ point, outside }));

  await page.click(toggle);
  await wait(150);
  const menuId = await page.$eval(toggle, (button) => button.getAttribute('aria-controls'));
  await page.click(`[id="${menuId}"] a[href="#projects"]`);
  await wait(400);
  const navigated = await page.evaluate(() => {
    const header = document.querySelector('header').getBoundingClientRect();
    const heading = document.querySelector('#projects h2').getBoundingClientRect();
    return { hash: location.hash, headingTop: heading.top, headerBottom: header.bottom };
  });
  const closed = await menuState();
  check(
    'mobile: menu link navigates, closes the menu, and clears the header',
    navigated.hash === '#projects' && navigated.headingTop >= navigated.headerBottom && closed.expanded === 'false',
    JSON.stringify({ navigated, closed }),
  );
  await context.close();
}

// ---------- Project demos: used the way a visitor would ----------

async function checkDemos(viewport) {
  const { context, page, logs } = await openPage(viewport, { reducedMotion: true });
  const label = `[${viewport.name}]`;
  const demo = (id) => `#project-${id} [data-demo]`;
  const press = async (id, text) => {
    const panel = await page.$(demo(id));
    const button = await panel.waitForSelector(`xpath/.//button[contains(normalize-space(.), "${text}")]`, { timeout: 5000 });
    // Away from the fixed header, which would otherwise catch the click.
    await button.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await button.click();
    await wait(80);
  };
  const read = (id, selector) => page.$eval(`${demo(id)} ${selector}`, (element) => element.innerText.replace(/\s+/g, ' ').trim());

  // The demos of the selected projects start closed.
  const closed = await page.$$eval('details', (panels) => panels.every((panel) => !panel.open));
  for (const { id } of EXPECTED.major) await page.click(`#project-${id} summary`);
  const opened = await page.$$eval('details', (panels) => panels.every((panel) => panel.open));
  check(`${label} selected projects: the panels start closed and open with a click`, closed && opened, JSON.stringify({ closed, opened }));

  // LegacyGuard
  const guard = () =>
    page.evaluate((selector) => {
      const panel = document.querySelector(selector);
      const result = panel.querySelector('[data-guard-outcome]');
      return {
        outcome: result.dataset.guardOutcome,
        text: result.innerText.replace(/\s+/g, ' '),
        setpoint: panel.querySelector('.display.tabular-nums').innerText,
        stopped: [...panel.querySelectorAll('ol li')].find((item) => /^(Stopped|Held) here/.test(item.textContent))?.textContent ?? null,
      };
    }, demo('legacyguard'));

  await press('legacyguard', 'Set 110 °C');
  const attack = await guard();
  check(
    `${label} LegacyGuard: 110 °C is rejected and the freezer stays at −30`,
    attack.outcome === 'rejected' && attack.setpoint === '−30.0 °C' && /safe range/.test(attack.stopped ?? ''),
    JSON.stringify(attack),
  );
  await press('legacyguard', 'Jump to −36');
  const jump = await guard();
  check(
    `${label} LegacyGuard: a 6 °C jump is rejected by the step rule`,
    jump.outcome === 'rejected' && jump.setpoint === '−30.0 °C' && /5 °C at a time/.test(jump.stopped ?? ''),
    JSON.stringify(jump),
  );
  await press('legacyguard', 'Edge up to −27.5');
  const held = await guard();
  check(`${label} LegacyGuard: −27.5 °C waits for a person`, held.outcome === 'held' && held.setpoint === '−30.0 °C', JSON.stringify(held));
  await press('legacyguard', 'Confirm at the freezer');
  const confirmed = await guard();
  check(`${label} LegacyGuard: confirming applies the change`, confirmed.outcome === 'accepted' && confirmed.setpoint === '−27.5 °C', JSON.stringify(confirmed));
  await press('legacyguard', 'Set −32');
  const soon = await guard();
  check(`${label} LegacyGuard: a second change within 5 seconds is rejected`, soon.outcome === 'rejected' && /Too soon/.test(soon.text), JSON.stringify(soon));
  await press('legacyguard', 'Guard is on');
  await press('legacyguard', 'Set 110 °C');
  const unguarded = await guard();
  check(
    `${label} LegacyGuard: with the guard off, 110 °C goes through`,
    unguarded.outcome === 'unguarded' && unguarded.setpoint === '110.0 °C',
    JSON.stringify(unguarded),
  );
  await press('legacyguard', 'Start over');
  await press('legacyguard', 'Send');
  const custom = await guard();
  check(
    `${label} LegacyGuard: starting over and sending a custom −33 °C works`,
    custom.outcome === 'accepted' && custom.setpoint === '−33.0 °C',
    JSON.stringify(custom),
  );

  // CodeLens
  const code = async () => ({
    verdict: await page.$eval(`${demo('codelens')} [data-code-verdict]`, (element) => element.dataset.codeVerdict),
    text: await read('codelens', '[data-code-verdict]'),
    steps: (await page.$$(`${demo('codelens')} ol li`)).length,
  });
  const written = await code();
  check(
    `${label} CodeLens: the original code is critical, with a five-step path to the query`,
    written.verdict === 'Changes needed' &&
      /Critical: SQL built from request data/.test(written.text) &&
      written.steps === 5 &&
      /Line 3: used as SQL text/.test(written.text),
    JSON.stringify(written),
  );
  await press('codelens', 'Strip a quote');
  const stripped = await code();
  check(`${label} CodeLens: stripping one quote does not close the path`, stripped.verdict === 'Changes needed' && stripped.steps === 6, JSON.stringify(stripped));
  await press('codelens', 'Allow known values');
  const allowed = await code();
  check(`${label} CodeLens: a list of known values closes the path but still needs a look`, allowed.verdict === 'Needs a look' && allowed.steps === 0, JSON.stringify(allowed));
  await press('codelens', 'Send it separately');
  const separate = await code();
  check(`${label} CodeLens: a query parameter is ready to merge`, separate.verdict === 'Ready to merge' && /No findings/.test(separate.text), JSON.stringify(separate));

  // Same Heartbeat
  const outcome = () => read('same-heartbeat', '[data-qtc-outcome]');
  const example = { outcome: await outcome(), table: await read('same-heartbeat', 'tbody') };
  check(
    `${label} Same Heartbeat: the real ECG gives 461, 426, 422 and 427 ms, and only Bazett refuses`,
    /^Bazett would refuse/.test(example.outcome) && ['461 ms', '426 ms', '422 ms', '427 ms'].every((value) => example.table.includes(value)),
    JSON.stringify(example),
  );
  await press('same-heartbeat', '470 ms');
  const relaxed = await outcome();
  check(`${label} Same Heartbeat: a 470 ms limit makes all four accept`, /All four formulas accept/.test(relaxed), relaxed);
  await page.focus(`${demo('same-heartbeat')} input[type="range"]`);
  await page.keyboard.press('End');
  await wait(80);
  const longest = await outcome();
  check(`${label} Same Heartbeat: the slider works by keyboard, and a 480 ms QT is refused by all`, /All four formulas refuse/.test(longest), longest);
  await press('same-heartbeat', 'Back to the real patient');
  check(`${label} Same Heartbeat: the reset button restores the example`, (await outcome()) === example.outcome);

  // Vigil
  await press('vigil', 'SOS sent');
  await press('vigil', 'Trapped');
  await press('vigil', 'Fall detected');
  const beacon = {
    tier: await page.$eval(`${demo('vigil')} [data-beacon-tier]`, (element) => element.dataset.beaconTier),
    text: await read('vigil', '[data-beacon-tier]'),
    bytes: await page.$$eval(`${demo('vigil')} ol li > span:first-child`, (spans) => spans.map((span) => span.textContent.trim()).join(' ')),
  };
  check(
    `${label} Vigil: SOS, trapped and a fall become A3 F1 BE 00 0A, score 90, Critical`,
    beacon.tier === 'Critical' && beacon.bytes === 'A3 F1 BE 00 0A' && /score 90/.test(beacon.text),
    JSON.stringify(beacon),
  );

  // Hidden Clause Finder
  for (let step = 0; step < 3; step += 1) await press('hidden-clause-finder', 'Follow the data');
  const contract = await read('hidden-clause-finder', '[data-contract-step]');
  check(
    `${label} Hidden Clause Finder: following the data reaches the clause that breaks both promises`,
    /break both promises/.test(contract) && /30 days of account creation/.test(contract),
    contract,
  );
  await press('hidden-clause-finder', 'Start again');
  check(
    `${label} Hidden Clause Finder: starts again at the first contract`,
    /section 7\.2/.test(await read('hidden-clause-finder', '[data-contract-step]')),
  );

  // TypeForge AI
  const typing = `${demo('typeforge-ai')} input`;
  const passage = (await page.$eval(`${demo('typeforge-ai')} label`, (element) => element.textContent)).replace(/^\s*Type this sentence:\s*/, '').trim();
  await page.type(typing, `x${passage.slice(1)}`, { delay: 8 });
  await wait(300);
  const typed = await page.evaluate((selector) => {
    const panel = document.querySelector(selector);
    const [speed, precision] = [...panel.querySelectorAll('dd')].map((element) => element.textContent);
    return { speed: Number(speed), precision, status: panel.querySelector('output').textContent, locked: panel.querySelector('input').readOnly };
  }, demo('typeforge-ai'));
  const expectedPrecision = `${Math.round(((passage.length - 1) / passage.length) * 1000) / 10}%`;
  check(
    `${label} TypeForge: typing with one mistake gives a speed and ${expectedPrecision} accuracy`,
    typed.speed > 0 && typed.precision === expectedPrecision && typed.locked && /^Finished/.test(typed.status),
    JSON.stringify(typed),
  );
  await press('typeforge-ai', 'Try again');
  check(`${label} TypeForge: try again clears the text`, (await page.$eval(typing, (input) => input.value)) === '');

  // After use: still inside the screen, no errors, and still accessible.
  await press('legacyguard', 'Set 110 °C');
  await press('codelens', 'Strip a quote');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const problems = consoleProblems(logs);
  check(
    `${label} demos: no overflow and no console errors after use`,
    overflow <= 0 && problems.length === 0 && logs.pageErrors.length === 0,
    JSON.stringify({ overflow, problems, errors: logs.pageErrors }),
  );
  await checkAccessibility(page, `${label} demos in use:`);
  const shots = { legacyguard: 'guard', codelens: 'code', 'same-heartbeat': 'qtc', vigil: 'beacon', 'hidden-clause-finder': 'contract', 'typeforge-ai': 'typing' };
  for (const [id, name] of Object.entries(shots)) {
    await (await page.$(demo(id))).screenshot({ path: path.join(outDir, `demo-${name}-${viewport.name}.png`) });
  }
  await context.close();
}

// ---------- GitHub API failures never break the page ----------

async function checkGitHubFailures() {
  const repos = Object.entries(EXPECTED.projects).map(([id, project]) => [id, project.repo]);
  for (const mode of ['rate-limited', 'server-error', 'offline', 'malformed', 'empty']) {
    const { context, page, logs } = await openPage(VIEWPORTS[3], { github: mode, reducedMotion: true });
    await wait(300);
    const state = await page.evaluate(
      (expected) => ({
        projects: document.querySelectorAll('[data-project-id]').length,
        unlinked: expected.filter(([id, href]) => !document.querySelector(`[data-project-id="${id}"] a[href="${href}"]`)).map(([id]) => id),
        dates: document.querySelectorAll('[data-repo-updated]').length,
      }),
      repos,
    );
    const problems = consoleProblems(logs, { allowGitHubNetworkErrors: true });
    check(
      `GitHub API "${mode}": every project keeps its repository link, no dates are shown, no JS errors`,
      state.projects === repos.length && state.unlinked.length === 0 && state.dates === 0 && logs.pageErrors.length === 0 && problems.length === 0,
      JSON.stringify({ state, problems, pageErrors: logs.pageErrors }),
    );
    await context.close();
  }
}

/** A shared link such as /#project-codelens must open at that section. */
async function checkDirectLinks() {
  for (const viewport of [VIEWPORTS[0], VIEWPORTS[3]]) {
    for (const id of ['project-codelens', 'demo-legacyguard', 'contact']) {
      const { context, page } = await openPage(viewport, { hash: `#${id}` });
      const state = await page.evaluate((target) => {
        const headerBottom = document.querySelector('header').getBoundingClientRect().bottom;
        const element = document.getElementById(target);
        const { top } = (element.querySelector(':scope > .shell') ?? element).getBoundingClientRect();
        return { headerBottom, top, height: innerHeight };
      }, id);
      check(`[${viewport.name}] a direct link to #${id} opens there`, state.top >= state.headerBottom && state.top < state.height / 2, JSON.stringify(state));
      await context.close();
    }
  }
}

async function checkAccessibilityAt(viewport) {
  const { context, page } = await openPage(viewport, { reducedMotion: true });
  await checkAccessibility(page, `[${viewport.name}] panels closed:`);
  await setPanels(page, true);
  await checkAccessibility(page, `[${viewport.name}] panels open:`);
  await context.close();
}

// ---------- Groups ----------

const GROUPS = {
  'layout-mobile': async () => {
    for (const viewport of VIEWPORTS.slice(0, 3)) await checkLayout(viewport);
  },
  'layout-desktop': async () => {
    for (const viewport of VIEWPORTS.slice(3)) await checkLayout(viewport);
  },
  content: checkContent,
  navigation: async () => {
    await checkNavigation();
    await checkContactForm();
    await checkMobileMenu();
  },
  'demos-mobile': () => checkDemos(VIEWPORTS[0]),
  'demos-desktop': () => checkDemos(VIEWPORTS[3]),
  'direct-links': checkDirectLinks,
  accessibility: async () => {
    await checkAccessibilityAt(VIEWPORTS[0]);
    await checkAccessibilityAt(VIEWPORTS[3]);
  },
  'github-failures': checkGitHubFailures,
};

async function runGroup(group) {
  const started = Date.now();
  const lines = [];
  await groupOutput.run(lines, async () => {
    try {
      await GROUPS[group]();
    } catch (error) {
      record('fail', `group "${group}" stopped early`, error.stack);
    }
  });
  console.log(`\n${group} (${Math.round((Date.now() - started) / 1000)} s)\n${lines.join('\n')}`);
}

const queue = onlyGroup ? [onlyGroup] : Object.keys(GROUPS);
if (onlyGroup && !GROUPS[onlyGroup]) {
  await browser.close();
  throw new Error(`Unknown group "${onlyGroup}". Choose from: ${Object.keys(GROUPS).join(', ')}`);
}
const worker = async () => {
  for (let group = queue.shift(); group; group = queue.shift()) await runGroup(group);
};
await Promise.all(Array.from({ length: GROUPS_AT_ONCE }, worker));
await browser.close();

// ---------- Summary ----------

const failed = results.filter((result) => result.status === 'fail');
const warned = results.filter((result) => result.status === 'warn');
if (failed.length) console.log(`\nFailed:\n${failed.map((result) => `  ${result.name}`).join('\n')}`);
console.log(`\n${results.length - failed.length - warned.length} passed, ${warned.length} warnings, ${failed.length} failed`);
console.log(`Screenshots: ${path.relative(root, outDir)}`);
process.exitCode = failed.length ? 1 : 0;
