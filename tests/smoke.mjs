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
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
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
  check('the tab title names the site', (await page.title()).includes('CSHS AVP'), await page.title());

  // A card opens the in-page player, and the player links out to YouTube.
  await page.locator('.shelf .video-card').first().click();
  await page.waitForSelector('.watch-player iframe, .watch-blocked', { timeout: 20000 });
  check('a card opens the watch page', (await page.evaluate(() => location.hash)).startsWith('#watch/'));
  const playerFrames = await page.locator('.watch-player iframe').count();
  const blockedPanels = await page.locator('.watch-blocked').count();
  check('the watch page shows a player or a reason', playerFrames === 1 || blockedPanels === 1);
  check(
    'the watch page links to YouTube',
    (await page.locator('.watch-actions a').first().getAttribute('href')).startsWith(
      'https://www.youtube.com/watch?v='
    )
  );
  const pagerHref = await page.locator('.watch-pager a').first().getAttribute('href');
  check('the watch page has a previous or next link', pagerHref.startsWith('#watch/'), pagerHref);

  const videoTitle = await page.locator('.watch-side h2').innerText();
  check('the tab title names the video', (await page.title()).includes(videoTitle), await page.title());
  check(
    'the description says "This website"',
    (await page.locator('.watch-desc').innerText()).includes('This website does not own the rights')
  );

  await page.click('.copy-link');
  await page.waitForTimeout(300);
  check('the copy button confirms', (await page.locator('.copy-link').innerText()) === 'Copied');
  const copiedLink = await page.evaluate(() => navigator.clipboard.readText());
  check('the copy button copies the video link', copiedLink.includes('#watch/'), copiedLink);

  // Theater widens the player. Lights off dims the page around it.
  await page.click('.watch-tools .filter-chip:has-text("Theater")');
  await page.waitForTimeout(400);
  const theaterWidth = await page.evaluate(() =>
    Math.round(document.querySelector('.watch-player').getBoundingClientRect().width)
  );
  check('theater mode widens the player', (await page.evaluate(() => document.documentElement.classList.contains('theater'))) && theaterWidth > 1200, `${theaterWidth}px`);
  check(
    'theater mode does not add a sideways scroll',
    (await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 0
  );

  await page.click('.watch-tools .filter-chip:has-text("Lights off")');
  await page.waitForTimeout(300);
  check(
    'lights off dims the page',
    (await page.evaluate(() => document.documentElement.classList.contains('lights-off'))) &&
      (await page.evaluate(() => getComputedStyle(document.body, '::before').content)) !== 'none'
  );

  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  check(
    'Escape leaves both modes',
    await page.evaluate(() => !document.documentElement.classList.contains('theater') && !document.documentElement.classList.contains('lights-off'))
  );

  // T and L work like YouTube, but not while typing in the search field.
  await page.keyboard.press('t');
  await page.waitForTimeout(300);
  check(
    'T turns theater on',
    await page.evaluate(() => document.documentElement.classList.contains('theater'))
  );
  await page.keyboard.press('l');
  await page.waitForTimeout(300);
  check(
    'L turns the lights off',
    await page.evaluate(() => document.documentElement.classList.contains('lights-off'))
  );
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  await page.click('#site-search');
  await page.keyboard.type('t');
  await page.waitForTimeout(300);
  check(
    'T does not fire in the search field',
    (await page.inputValue('#site-search')) === 't' &&
      (await page.evaluate(() => !document.documentElement.classList.contains('theater')))
  );
  await page.fill('#site-search', '');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);

  // A browser add-on can block the player script. The plain frame must take over.
  const noScript = await context.newPage();
  await noScript.route('**/iframe_api', (route) => route.abort());
  await noScript.goto(`${BASE}#watch/_yHh_Y8_nDY`, { waitUntil: 'domcontentloaded' });
  await noScript.waitForSelector('.watch-plain-frame', { timeout: 20000 });
  check('a blocked player script still shows the video', (await noScript.locator('.watch-plain-frame').count()) === 1);
  await noScript.close();

  await page.click('.watch-back');
  await page.waitForTimeout(500);
  check('Back returns to the videos', (await page.locator('.video-card').count()) > 0);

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
