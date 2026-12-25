// Browser checks for the built site. Used by the pull request workflow, and locally with:
//   npm run build && npm run preview -- --port 4173
//   npm run test:site
// PLAYWRIGHT_MODULE: path to Playwright's index.mjs. PLAYWRIGHT_CHANNEL: an installed browser such as msedge.
import { mkdir, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const { PLAYWRIGHT_MODULE, PLAYWRIGHT_CHANNEL, SITE_PREVIEW_URL = 'http://127.0.0.1:4173' } = process.env;
if (!PLAYWRIGHT_MODULE) throw new Error('PLAYWRIGHT_MODULE must point to the installed Playwright index.mjs');
const { chromium } = await import(pathToFileURL(PLAYWRIGHT_MODULE).href);

const base = SITE_PREVIEW_URL.replace(/\/+$/, '');
const shots = 'artifacts/site';
const sizes = {
  phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, colorScheme: 'dark' },
  desktop: { viewport: { width: 1440, height: 900 }, colorScheme: 'light' },
};
const content = 'main, #main-content'; // some older pages use a plain block with this id
const failures = [];
const check = (ok, message, detail = '') => {
  if (!ok) failures.push(`${message}${detail === '' ? '' : ` (${detail})`}`);
};

await mkdir(shots, { recursive: true });
const browser = await chromium.launch({ headless: true, channel: PLAYWRIGHT_CHANNEL });

const open = async (size, path) => {
  const context = await browser.newContext(sizes[size]);
  // Only this site is under test, so a slow outside service cannot fail or delay a run.
  await context.route((url) => url.origin !== new URL(base).origin && url.protocol.startsWith('http'), (route) => route.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.crashes = [];
  page.on('pageerror', (error) => page.crashes.push(error.message));
  await page.goto(base + path, { waitUntil: 'domcontentloaded' });
  await page.locator(content).first().waitFor();
  return page;
};

const routes = await readFile('src/app/routes.js', 'utf8');
const paths = [...new Set([...routes.matchAll(/^ {2}'(\/[^']*)':/gm)].map((match) => match[1]))];
check(paths.length > 30, 'routes.js could not be read', paths.length);

const jobs = [];
const job = (name, size, path, run) => jobs.push(async () => {
  let page;
  try {
    page = await open(size, path);
    await run(page, `${size} ${name}`);
    check(!page.crashes.length, `${size} ${name}: page errors`, page.crashes[0]);
  } catch (error) {
    failures.push(`${size} ${name}: ${error.message.split('\n')[0]}`);
    await page?.screenshot({ path: `${shots}/failed-${size}-${name.replace(/\W+/g, '-')}.png` }).catch(() => {});
  } finally {
    await page?.context().close();
  }
});

for (const size of Object.keys(sizes)) {
  for (const path of [...paths, '/archive/2025', '/no-such-page']) {
    job(`page ${path}`, size, path, async (page, name) => {
      await page.waitForFunction((selector) => {
        const area = document.querySelector(selector);
        return area?.innerText.length > 40 || area?.querySelector('img');
      }, content);
      await page.waitForTimeout(600);
      const seen = await page.evaluate(() => ({
        title: document.title,
        wider: document.documentElement.scrollWidth - window.innerWidth,
        heading: Boolean(document.querySelector('h1, h2')),
        broken: [...document.images].filter((image) => image.src.startsWith(window.location.origin) && image.complete && !image.naturalWidth).map((image) => image.src),
      }));
      check(seen.title.includes('TEDxIIMT'), `${name}: title`, seen.title);
      check(seen.wider <= 1, `${name}: wider than the screen`, `${seen.wider}px`);
      check(seen.heading, `${name}: no heading`);
      check(!seen.broken.length, `${name}: broken image`, seen.broken[0]);
    });
  }

  job('home and player', size, '/', async (page, name) => {
    await page.locator('.flow-dot').first().waitFor();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${shots}/home-${size}.png` });
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    check(await page.locator('meta[property="og:description"]').getAttribute('content') === description, `${name}: share description is stale`);
    check((await page.locator('link[rel="canonical"]').getAttribute('href'))?.startsWith(base), `${name}: canonical address`);

    await page.locator('.talk-open').first().click();
    await page.locator('.player[data-mode="full"]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('.player[data-mode="mini"]').waitFor();
    await page.locator('a[href="/talks"]:visible').first().click();
    await page.waitForURL('**/talks');
    check(await page.locator('.player[data-mode="mini"]').count() === 1, `${name}: the mini player should survive a page change`);
  });

  job('footer', size, '/about', async (page, name) => {
    check(await page.locator('.brand').textContent() === 'TEDxIIMT' && !await page.locator('.brand svg').count(), `${name}: the logo should be plain letters`);
    const links = await page.locator('.foot nav a').evaluateAll((all) => all.map((link) => link.getAttribute('href')));
    check(links.length >= 15 && links.every((link) => paths.includes(link)), `${name}: a link leads nowhere`, links.find((link) => !paths.includes(link)));
    await page.locator('.foot').getByRole('button', { name: 'Dark', exact: true }).click();
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
  });

  job('talks', size, '/talks', async (page, name) => {
    const cards = page.locator('.talk-grid .talk-open');
    await cards.first().waitFor();
    const all = await cards.count();
    check(all >= 7, `${name}: talks missing`, all);
    await page.locator('.talk-grid button[aria-label*="ave"]').first().click();
    await page.getByRole('button', { name: 'Saved', exact: true }).click();
    await page.waitForFunction(() => document.querySelectorAll('.talk-grid .talk-open').length === 1);
    await page.getByRole('button', { name: 'All', exact: true }).click();
    await page.getByRole('searchbox').fill('zzz');
    await page.locator('.empty-state').waitFor();
  });

  job('pass', size, '/pass', async (page, name) => {
    await page.getByRole('button', { name: /your name/i }).first().click();
    await page.locator('#pass-name').fill('Test Visitor');
    await page.getByRole('button', { name: 'Make my pass' }).last().click();
    const saved = page.waitForEvent('download');
    await page.getByRole('button', { name: /save image/i }).click();
    check((await saved).suggestedFilename().endsWith('.png'), `${name}: pass image`);
    await page.screenshot({ path: `${shots}/pass-${size}.png` });
  });

  job('theme', size, '/more', async (page, name) => {
    for (const theme of ['Dark', 'Light']) {
      await page.locator('main').getByRole('button', { name: theme, exact: true }).click();
      await page.waitForFunction((value) => document.documentElement.dataset.theme === value, theme.toLowerCase());
    }
    await page.reload();
    await page.locator(content).first().waitFor();
    check(await page.evaluate(() => document.documentElement.dataset.theme) === 'light', `${name}: the choice should survive a reload`);
  });

  // The server never answers here, so a form has to say so and must not claim it was sent.
  job('contact without a server', size, '/contact', async (page, name) => {
    await page.route('**/api/**', (route) => route.abort());
    const form = page.locator('form');
    await form.locator('input').nth(0).fill('Test Visitor');
    await form.locator('input[type="email"]').fill('visitor@example.com');
    await form.locator('textarea').fill('Is parking available?');
    await form.locator('button[type="submit"]').click();
    const link = await page.locator('.mail-fallback a').getAttribute('href');
    check(link.startsWith('mailto:') && link.includes('parking'), `${name}: the email should carry the message`);
    check(await form.locator('textarea').inputValue() === 'Is parking available?', `${name}: the typed message was lost`);
    await page.locator('.mail-fallback').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${shots}/contact-${size}.png` });
  });

  if (!process.env.VITE_API_BASE_URL) {
    job('no dead ends without a backend', size, '/more', async (page, name) => {
      check(!await page.locator('a[href="/login"], a[href="/stories"]').count(), `${name}: More links to a closed page`);
      for (const [path, heading] of [['/login', 'You don’t need an account.'], ['/register', 'You don’t need an account.'], ['/stories', 'No stories yet.']]) {
        await page.goto(base + path);
        await page.getByRole('heading', { name: heading }).waitFor();
      }
    });
  }

  job('portal needs a sign-in', size, '/', async (page, name) => {
    await page.evaluate(() => localStorage.setItem('tedx_user', JSON.stringify({ name: 'X', role: 'admin' })));
    await page.goto(`${base}/portal/admin`);
    await page.getByText('This page broke the flow').waitFor();
    check(!/Command Center/.test(await page.locator('body').innerText()), `${name}: the portal opened without a sign-in`);
  });
}

const total = jobs.length;
const worker = async () => { while (jobs.length) await jobs.shift()(); };
await Promise.all(Array.from({ length: 8 }, worker));
await browser.close();

if (failures.length) {
  console.error(`${failures.length} problems in ${total} checks:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log(`All ${total} browser checks passed.`);
