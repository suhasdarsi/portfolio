// The home page: a letter held by a small net (src/home/). These cover the letter's content and every state of the net.
import { test, expect, type Browser, type Page } from '@playwright/test';
import { apps } from '../../src/site/sections';
import { site } from '../../src/site/site';

const LOOSE = 'The hub came loose. Its neighbours tied new threads and hold every link.';
const TIED = 'The hub is back, and most threads run through it again.';
const keys = ['superalign', 'latest', 'notes', 'apps', 'printables', 'about', 'email', 'linkedin', 'x'];

const net = (page: Page) => page.locator('svg.net:visible');
const button = (page: Page) => page.locator('[data-hub-toggle]');
const status = (page: Page) => page.locator('[data-net-status]');
const isPhone = (page: Page) => page.viewportSize()!.width <= 760;
const moving = (page: Page) => page.emulateMedia({ reducedMotion: 'no-preference' });

/** Where every bead is drawn. */
const beads = (page: Page) => net(page).locator('.bead').evaluateAll((els) => els.map((el) => el.getAttribute('transform')!.match(/-?[\d.]+/g)!.map(Number)));
const apart = (a: number[][], b: number[][]) => Math.max(...a.map(([x, y], i) => Math.hypot(x - b[i][0], y - b[i][1])));

/** The button is available, the text is straight, the threads match the state, and nothing is drawn differently later. */
async function expectSettled(page: Page, state: 'loose' | 'tied') {
  await expect(button(page)).toHaveAttribute('aria-disabled', 'false', { timeout: 12_000 });
  await expect(button(page)).toHaveText(state === 'loose' ? 'Tie the hub back' : 'Cut the hub loose');
  await expect(status(page)).toHaveText(state === 'loose' ? LOOSE : TIED);
  await expect(status(page)).toBeVisible();
  await expect(page.locator('.letter')).not.toHaveClass(/\bsag\b/);
  expect(await page.locator('.letter .w').evaluateAll((words) => words.filter((word) => (word as HTMLElement).style.top).length)).toBe(0);
  await expect(net(page)).toHaveCount(1);
  await expect(net(page).locator('line.spoke:not(.gone)')).toHaveCount(state === 'loose' ? 0 : 7);
  await expect(net(page).locator('line.catch:not(.gone)')).toHaveCount(state === 'loose' ? 7 : 0);
  await expect(net(page).locator('line.draw, .bead.pop, .bead.held')).toHaveCount(0);
  // Still: a pulled or lifted bead may take a few seconds more to swing out.
  await expect.poll(async () => {
    const before = await beads(page);
    await page.waitForTimeout(250);
    return apart(before, await beads(page));
  }, { timeout: 10_000 }).toBeLessThan(0.2);
}

/** Counts animation frames the page asks for, so a stopped animation can be told from one that draws the same thing. */
const countFrames = (page: Page) => page.addInitScript(() => {
  const ask = window.requestAnimationFrame.bind(window);
  Object.assign(window, { frames: 0 });
  window.requestAnimationFrame = (callback) => { (window as unknown as { frames: number }).frames++; return ask(callback); };
});
const frames = (page: Page) => page.evaluate(() => (window as unknown as { frames: number }).frames);

test.describe('the letter', () => {
  test('says who Suhas is, takes its addresses from the site data, and has nine links with one bead each', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hi, I’m Suhas.');
    await expect(page.locator('.lead')).toHaveText(site.headline);
    const links = page.locator('.letter a');
    expect(await links.evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.link))).toEqual(keys);
    const href = (key: string) => page.locator(`.letter a[data-link="${key}"]`);
    await expect(href('superalign')).toHaveAttribute('href', site.company.url);
    await expect(href('superalign')).toHaveText(site.company.name);
    await expect(href('email')).toHaveAttribute('href', `mailto:${site.email}`);
    await expect(href('email')).toHaveText(site.email);
    await expect(href('linkedin')).toHaveAttribute('href', site.linkedin);
    await expect(href('x')).toHaveAttribute('href', site.x);
    for (const [key, path] of [['notes', '/notes'], ['apps', '/apps'], ['printables', '/printables'], ['about', '/about']]) await expect(href(key)).toHaveAttribute('href', path);
    // Links that leave the site open a tab and say so.
    for (const key of ['superalign', 'linkedin', 'x']) {
      await expect(href(key)).toHaveAttribute('target', '_blank');
      await expect(href(key)).toHaveAttribute('rel', 'noopener noreferrer');
      await expect(href(key)).toHaveAccessibleDescription(/Opens in a new tab\.$/);
    }
    for (const app of apps) await expect(href('apps')).toHaveAccessibleDescription(new RegExp(app.title));
    await expect(page.locator('a[href*="booking"]')).toHaveCount(0);
    // One bead per link in each drawing, with the same shape and colour.
    for (const name of ['wide', 'phone']) {
      expect((await page.locator(`.net.${name} .bead[data-link]`).evaluateAll((els) => els.map((el) => (el as SVGElement).dataset.link!))).sort()).toEqual([...keys].sort());
      for (const key of keys) {
        const look = (selector: string) => page.locator(selector).evaluate((el) => `${el.tagName} ${el.getAttribute('class')}`);
        expect(await look(`.net.${name} .bead[data-link="${key}"] .in > *`), key).toBe(await look(`.letter a[data-link="${key}"] svg > *`));
      }
    }
  });

  test('the newest note comes from the notes data', async ({ page, request }) => {
    const [newest] = (await (await request.get('/search.json')).json()) as { title: string; href: string; description: string }[];
    await page.goto('/notes');
    const row = page.locator('.cat-row').first();
    await expect(row).toHaveAttribute('href', newest.href);
    const day = new Date((await row.locator('time').getAttribute('datetime'))!);
    const straight = (text: string) => text.replaceAll('’', "'");
    await page.goto('/');
    const link = page.locator('a[data-link="latest"]');
    await expect(link).toHaveAttribute('href', newest.href);
    expect(straight(await link.innerText())).toBe(straight(newest.title));
    const written = day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    expect(straight((await page.locator('#about-latest').textContent())!)).toBe(straight(`${newest.description} ${written}.`));
    const preview = await page.locator('template[data-preview="latest"]').evaluate((el: HTMLTemplateElement) => ({ title: el.content.querySelector('b')!.textContent!, picture: el.content.querySelectorAll('svg > *').length }));
    expect(straight(preview.title)).toBe(straight(newest.title));
    // The same drawing as at the top of the note, unless the note has a banner of its own.
    await page.goto(newest.href);
    const cover = page.locator('.g-cover.banner:not(.has-lanes) svg');
    if (await cover.count()) expect(await cover.evaluate((svg) => svg.children.length)).toBe(preview.picture);
  });

  test('has no top bar, footer or search, and leads to the pages that do', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('header, footer, [data-search-open], #search-overlay')).toHaveCount(0);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main-content$/);
    await page.locator('a[data-link="about"]').click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole('button', { name: 'Search', exact: true })).toBeVisible();
    for (const name of ['Uses', 'RSS']) await expect(page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name })).toBeVisible();
  });

  test('fits every width, even with a very long title', async ({ page }) => {
    for (const width of [1440, 1280, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const overflow = () => page.evaluate(() => {
        const column = document.querySelector('.letter')!.getBoundingClientRect();
        const wide = [...document.querySelectorAll('.letter a, .letter .w')].filter((el) => [...el.getClientRects()].some((line) => line.right > column.right + 1));
        return { page: document.documentElement.scrollWidth - innerWidth, text: wide.map((el) => el.textContent) };
      });
      expect(await overflow(), `${width}px`).toEqual({ page: 0, text: [] });
      const { scroll, inner } = await page.evaluate(() => ({ scroll: document.body.scrollWidth, inner: innerWidth }));
      expect(scroll, `${width}px`).toBeLessThanOrEqual(inner);
      // The title's words after the first; the build keeps the first word on the line with its shape only when it is short.
      await page.locator('a[data-link="latest"]').evaluate((link) => link.append(' What Happens When Every Agent in the Organization Quietly Routes Its Requests Through Supercalifragilisticexpialidociousnessnessnessness'));
      expect(await overflow(), `${width}px with a long title`).toEqual({ page: 0, text: [] });
    }
  });

  test('the theme chosen here holds on other pages, and the other way round', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const toggle = page.locator('[data-theme-toggle]');
    await expect(toggle).toHaveAccessibleName('Dark mode');
    await expect(toggle).toHaveText('Dark mode', { useInnerText: true });
    await toggle.click();
    await expect(toggle).toHaveText('Light mode', { useInnerText: true });
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(29, 20, 38)');
    await page.goto('/about');
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    await page.locator('[data-theme-toggle]').click();
    await page.goto('/');
    await expect(toggle).toHaveText('Dark mode', { useInnerText: true });
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  });

  test('loads Podkova from the site, with its licence beside it, and nothing the security policy blocks', async ({ page, request }) => {
    const problems: string[] = [], fonts: string[] = [];
    page.on('console', (message) => { if (message.type() === 'error') problems.push(message.text()); });
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('response', (response) => { if (/\.woff2/.test(response.url())) fonts.push(`${response.status()} ${new URL(response.url()).pathname}`); });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    expect(fonts).toEqual(['200 /fonts/podkova.woff2']);
    expect(await page.evaluate(() => document.fonts.check('21px Podkova', 'Suhas'))).toBe(true);
    expect(problems).toEqual([]);
    expect(await (await request.get('/fonts/Podkova-OFL.txt')).text()).toContain('The Podkova Project Authors');
  });
});

test.describe('the net', () => {
  test('first load: the opening plays once, with the text readable and every link usable', async ({ page }) => {
    test.setTimeout(45_000);
    await moving(page);
    await countFrames(page);
    const start = Date.now();
    await page.goto('/');
    // While it plays: the button is unavailable, the text is there, and links take clicks.
    await expect(button(page)).toHaveAttribute('aria-disabled', 'true');
    await expect(net(page).locator('line.draw').first()).toBeAttached();
    await expect(page.locator('.letter')).toHaveClass(/\bsag\b/, { timeout: 5000 });
    for (const key of keys) {
      const reachable = await page.locator(`a[data-link="${key}"]`).evaluate((link) => {
        link.scrollIntoView({ block: 'center' });
        const line = link.getClientRects()[0];
        const hit = document.elementFromPoint(line.x + line.width / 2, line.y + line.height / 2);
        return getComputedStyle(link).visibility === 'visible' && link.contains(hit);
      });
      expect(reachable, key).toBe(true);
    }
    // Not announced: nobody asked for it.
    await expect(status(page)).toHaveAttribute('aria-live', 'off');
    await expectSettled(page, 'loose');
    expect(Date.now() - start).toBeLessThan(10_000);
    // The animation has stopped, not just slowed down.
    const count = await frames(page);
    await page.waitForTimeout(600);
    expect(await frames(page)).toBe(count);
    expect(await page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === 'running').length)).toBe(0);
  });

  test('cut and tied repeatedly, it always ends settled and says what happened', async ({ page }) => {
    test.setTimeout(60_000);
    await moving(page);
    await page.goto('/');
    await expectSettled(page, 'loose');
    for (const state of ['tied', 'loose', 'tied', 'loose'] as const) {
      await button(page).click();
      await expect(button(page)).toHaveAttribute('aria-disabled', 'true');
      await expect(status(page)).toHaveAttribute('aria-live', 'polite');
      // Impatient presses do nothing while the net moves by itself.
      const label = await button(page).textContent();
      await button(page).dispatchEvent('click'); // a plain click would wait until the button is available
      await button(page).press('Enter');
      expect(await button(page).textContent()).toBe(label);
      await expectSettled(page, state);
    }
  });

  test('a bead pulled with the mouse springs back', async ({ page }) => {
    test.skip(isPhone(page), 'a mouse');
    await moving(page);
    await page.goto('/');
    await expectSettled(page, 'loose');
    const before = await beads(page);
    const bead = net(page).locator('.bead[data-link="latest"]');
    await bead.scrollIntoViewIfNeeded();
    const box = (await bead.boundingBox())!;
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await expect(bead).toHaveClass(/\bheld\b/);
    await page.mouse.move(x + 40, y - 90, { steps: 12 });
    await page.waitForTimeout(150);
    expect(apart(before, await beads(page))).toBeGreaterThan(20);
    await page.mouse.up();
    await expect(bead).not.toHaveClass(/\bheld\b/);
    // The loose hub (last) may have been nudged along the floor.
    await expect.poll(async () => apart(before.slice(0, 9), (await beads(page)).slice(0, 9)), { timeout: 10_000 }).toBeLessThan(4);
    await expectSettled(page, 'loose');
  });

  test('on a phone a swipe up from a bead scrolls the page, and a sideways pull moves the bead', async ({ page }) => {
    test.skip(!isPhone(page), 'touch');
    await moving(page);
    await page.goto('/');
    await expectSettled(page, 'loose');
    const touch = await page.context().newCDPSession(page);
    const swipe = async (dx: number, dy: number, during?: () => Promise<void>) => {
      const box = (await net(page).locator('.bead[data-link="superalign"]').boundingBox())!;
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (let i = 1; i <= 12; i++) {
        await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * i) / 12, y: y + (dy * i) / 12 }] });
        await page.waitForTimeout(16);
      }
      await during?.();
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    await net(page).evaluate((svg) => svg.scrollIntoView({ block: 'end' }));
    const top = await page.evaluate(() => scrollY);
    expect(top).toBeGreaterThan(100);
    await swipe(0, 150); // finger down the screen: back up the page
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(top - 60);
    await expectSettled(page, 'loose');
    // Let the page finish coasting, or it would carry the bead out from under the next finger.
    await expect.poll(async () => { const y = await page.evaluate(() => scrollY); await page.waitForTimeout(200); return (await page.evaluate(() => scrollY)) - y; }).toBe(0);

    await net(page).evaluate((svg) => svg.scrollIntoView({ block: 'end' }));
    const before = await beads(page), rest = await page.evaluate(() => scrollY);
    await swipe(110, 0, async () => { expect(apart(before, await beads(page))).toBeGreaterThan(20); });
    expect(await page.evaluate(() => scrollY)).toBe(rest);
    await expect.poll(async () => apart(before.slice(0, 9), (await beads(page)).slice(0, 9)), { timeout: 10_000 }).toBeLessThan(4);
    await expectSettled(page, 'loose');
  });

  // Pretends the visitor switched to another tab and back.
  const setHidden = (page: Page, hidden: boolean) => page.evaluate((hidden) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);

  for (const [moment, ms] of [['while the threads draw', 500], ['while the text sags', 2200], ['while the neighbours catch it', 3000]] as const) {
    test(`interrupted ${moment}: switching tabs, or turning the phone, still ends settled`, async ({ page }) => {
      await moving(page);
      const size = page.viewportSize()!;
      const other = isPhone(page) ? { width: 915, height: 412 } : { width: 600, height: 800 };
      await page.goto('/');
      await page.waitForTimeout(ms);
      await setHidden(page, true);
      await setHidden(page, false);
      await expectSettled(page, 'loose');

      await page.goto('/');
      await page.waitForTimeout(ms);
      await page.setViewportSize(other);
      await expectSettled(page, 'loose');
      // And from rest: the other drawing is in the same state.
      await button(page).click();
      await page.waitForTimeout(200);
      await page.setViewportSize(size);
      await expectSettled(page, 'tied');
    });
  }

  test('opened in a background tab, it waits to be looked at', async ({ page }) => {
    await moving(page);
    await page.addInitScript(() => Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }));
    await page.goto('/');
    await page.waitForTimeout(500);
    await expect(page.locator('line.draw')).toHaveCount(0);
    await setHidden(page, false);
    await expect(page.locator('line.draw').first()).toBeAttached();
    await expectSettled(page, 'loose');
  });

  test('reduced motion: the finished page shows straight away and the button changes state without movement', async ({ page }) => {
    await countFrames(page);
    await page.goto('/');
    const drawn = await (await page.request.get('/')).text();
    await expectSettled(page, 'loose');
    await button(page).click();
    await expectSettled(page, 'tied');
    await button(page).click();
    await expectSettled(page, 'loose');
    expect(await frames(page)).toBe(0);
    // The still drawing in the HTML is where the simulation comes to rest (the hub may lie elsewhere on the floor).
    await page.goto('/');
    await expectSettled(page, 'loose');
    const name = await net(page).getAttribute('data-net');
    const still = drawn.slice(drawn.indexOf(`data-net="${name}"`)).split('</svg>')[0].matchAll(/translate\((-?[\d.]+) (-?[\d.]+)\)/g);
    expect(apart([...still].map(([, x, y]) => [Number(x), Number(y)]), await beads(page))).toBeLessThan(0.5);
  });

  test('without JavaScript the letter, all nine links and a still net show, and the controls do not', async ({ browser, baseURL, viewport }) => {
    const context = await (browser as Browser).newContext({ javaScriptEnabled: false, viewport, reducedMotion: 'no-preference' });
    const page = await context.newPage();
    await page.goto(baseURL + '/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    for (const key of keys) await expect(page.locator(`.letter a[data-link="${key}"]`)).toBeVisible();
    await expect(net(page)).toHaveCount(1);
    for (const bead of await net(page).locator('.bead').all()) await expect(bead).toBeVisible();
    for (const control of ['[data-hub-toggle]', '[data-net-status]', '[data-copy-address]', '[data-theme-toggle]']) await expect(page.locator(control)).toBeHidden();
    await context.close();
  });
});

test.describe('controls', () => {
  test('pointing at a link lifts its bead and opens a preview above it; Escape and leaving close it', async ({ page }) => {
    await moving(page);
    await page.goto('/');
    await expectSettled(page, 'loose');
    const preview = page.locator('#preview');
    const link = page.locator('a[data-link="about"]');
    if (isPhone(page)) {
      // One tap opens the link.
      await link.tap();
      await expect(page).toHaveURL(/\/about$/);
      return;
    }
    const before = await beads(page);
    await link.hover();
    await expect(preview).toBeVisible();
    await expect(preview).toContainText('Background and current work.');
    await expect(net(page).locator('.bead.on')).toHaveAttribute('data-link', 'about');
    await page.waitForTimeout(900);
    expect(apart(before, await beads(page))).toBeGreaterThan(4);
    const card = await preview.evaluate((el: HTMLElement) => ({ width: el.offsetWidth, bottom: new DOMMatrix().m42 + parseFloat(el.style.translate.split(' ')[1]) + el.offsetHeight - scrollY }));
    expect(card.width).toBe(264);
    expect(Math.abs((await link.boundingBox())!.y - card.bottom - 14)).toBeLessThan(3);
    await page.keyboard.press('Escape');
    await expect(preview).toBeHidden();
    // The keyboard opens it too, and it stays while pointed at.
    await page.locator('a[data-link="printables"]').focus();
    await page.keyboard.press('Tab');
    await expect(preview).toContainText('Background and current work.');
    await preview.hover();
    await page.waitForTimeout(300);
    await expect(preview).toBeVisible();
    await page.mouse.move(2, 2);
    await expect(preview).toBeHidden();
    await expectSettled(page, 'loose');
  });

  test('copies the address, and selects it when the browser refuses', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text: string) => {
        if ((window as unknown as { refuse?: boolean }).refuse) throw new Error('denied');
        (window as unknown as { copied: string }).copied = text;
      } } });
    });
    await page.goto('/');
    const copy = page.locator('[data-copy-address]');
    await copy.click();
    await expect(copy).toHaveText('Copied');
    expect(await page.evaluate(() => (window as unknown as { copied: string }).copied)).toBe(site.email);
    await expect(copy).toHaveText('Copy address', { timeout: 4000 });
    await page.evaluate(() => { (window as unknown as { refuse: boolean }).refuse = true; });
    await copy.click();
    await expect(copy).toHaveText('Selected, now copy');
    expect(await page.evaluate(() => String(getSelection()))).toBe(site.email);
    await expect(copy).toHaveText('Copy address', { timeout: 4000 });
  });
});
