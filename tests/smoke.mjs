// Smoke test for the built site. Run it with: npm run test:smoke
// It builds, serves dist/ with vite preview, and checks the main paths in
// headless Chromium. Needs `npx playwright install chromium` once.

import { spawn, spawnSync } from 'node:child_process';
import { chromium } from 'playwright';

const PORT = 4319;
const BASE = `http://127.0.0.1:${PORT}/`;
const failures = [];

function check(name, ok, detail = '') {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(name);
}

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(BASE);
      if (response.ok) return true;
    } catch {
      /* not up yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return false;
}

function stopServer() {
  if (!server) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F']);
  } else {
    server.kill();
  }
}

const server = spawn(`npx vite preview --port ${PORT} --host 127.0.0.1`, { shell: true, stdio: 'ignore' });

try {
  if (!(await waitForServer())) {
    throw new Error(`The preview server did not start on ${BASE}`);
  }

  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  // Home
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForSelector('.video-card', { timeout: 20000 });
  check('home shows video cards', (await page.locator('.video-card').count()) > 0);
  check('home shows the shelves', (await page.locator('.shelf').count()) >= 3);
  check('home shows the latest upload', (await page.locator('.latest').count()) === 1);
  check('no page errors', pageErrors.length === 0, pageErrors.join('; '));

  // Search panel
  await page.fill('#site-search', 'college');
  await page.waitForSelector('.search-dropdown', { timeout: 5000 });
  check('search opens the result panel', (await page.locator('.search-dropdown').count()) === 1);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  check('Escape closes the result panel', (await page.locator('.search-dropdown').count()) === 0);
  await page.fill('#site-search', 'football');
  await page.waitForSelector('.search-dropdown', { timeout: 5000 });
  await page.mouse.click(1100, 700);
  await page.waitForTimeout(200);
  check('a click outside closes the result panel', (await page.locator('.search-dropdown').count()) === 0);

  // Browse deep link
  await page.goto(`${BASE}#browse?sort=popular&year=2025`, { waitUntil: 'networkidle' });
  await page.waitForSelector('.browse-grid .video-card', { timeout: 20000 });
  check('browse deep link shows cards', (await page.locator('.browse-grid .video-card').count()) > 0);
  check(
    'deep link applies the sort',
    (await page.locator('.filter-chip.active').first().innerText()) === 'Most viewed'
  );
  check(
    'deep link applies the school year',
    (await page.locator('.year-dropdown-toggle').innerText()).includes('2025–26')
  );
  await page.click('.filter-chip:has-text("Oldest")');
  await page.waitForTimeout(300);
  check('changing the sort updates the URL', (await page.evaluate(() => location.hash)).includes('sort=oldest'));

  // Failed load, then retry with the network back. A fresh context has no
  // saved copy, so the page must show the error message.
  const offlineContext = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const offline = await offlineContext.newPage();
  await offline.route('**/videos.json', (route) => route.abort());
  await offline.goto(BASE, { waitUntil: 'domcontentloaded' });
  await offline.waitForSelector('.empty-state', { timeout: 15000 });
  check(
    'a failed load shows a visitor message',
    (await offline.locator('.empty-state p').innerText()).includes('could not load')
  );
  await offline.unroute('**/videos.json');
  await offline.click('.empty-state button');
  await offline.waitForSelector('.video-card', { timeout: 20000 });
  check('Try again recovers', (await offline.locator('.video-card').count()) > 0);

  await browser.close();
} finally {
  stopServer();
}

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed: ${failures.join(', ')}`);
  process.exit(1);
}
console.log('\nAll smoke checks passed.');
