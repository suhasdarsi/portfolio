import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const note = '/notes/ai-as-the-ultimate-hub';

test('the notes list shows every note, newest first, with no filter to pick', async ({ page }) => {
  // Every published note is listed; the count grows as notes are added.
  await expect(async () => {
    await page.goto('/notes');
    expect(await page.locator('[data-note-id]:visible').count()).toBeGreaterThan(1);
  }).toPass();
  // Search lives in the header on every page, and every note is on AI security, so the list has no search or filter.
  await expect(page.getByRole('searchbox')).toHaveCount(0);
  await expect(page.locator('main .chips, main [data-thread]')).toHaveCount(0);
  const dates = await page.locator('[data-note-id] time').evaluateAll((els) => els.map((el) => el.getAttribute('datetime') ?? ''));
  expect(dates).toEqual([...dates].sort().reverse());
});

const sheet = (page: Page) => page.locator('.sheet > div:visible');
const wide = (page: Page) => page.viewportSize()!.width > 1000;

test('beside the list is the drawing of the note last pointed at or tabbed to, and it stays in view', async ({ page }) => {
  await page.goto('/notes');
  const rows = page.locator('[data-note-id]');
  const id = (n: number) => rows.nth(n).getAttribute('data-note-id');
  if (!wide(page)) {
    await expect(page.locator('.sheet')).toBeHidden();
    await expect(page.locator('.views')).toBeHidden();
    return;
  }
  await expect(sheet(page)).toHaveAttribute('data-for', (await id(0))!); // the newest, before anything is pointed at
  const list = (await page.locator('.cat-list').boundingBox())!;
  expect((await sheet(page).boundingBox())!.x).toBeGreaterThanOrEqual(list.x + list.width);
  await rows.nth(3).hover();
  await expect(sheet(page)).toHaveAttribute('data-for', (await id(3))!);
  // Leaving the list keeps the last one.
  await page.getByRole('heading', { level: 1 }).hover();
  await expect(sheet(page)).toHaveAttribute('data-for', (await id(3))!);
  await rows.nth(1).getByRole('link').focus();
  await expect(sheet(page)).toHaveAttribute('data-for', (await id(1))!);
  await rows.last().scrollIntoViewIfNeeded();
  await expect(sheet(page).locator('svg')).toBeInViewport({ ratio: 1 });
  // Every note has its drawing.
  expect(await page.locator('.sheet > div').evaluateAll((all) => all.map((el) => (el as HTMLElement).dataset.for))).toEqual(await rows.evaluateAll((all) => all.map((el) => (el as HTMLElement).dataset.noteId)));
});

test('the other view is the graph, where a line and its note light each other; on a phone the graph follows the list', async ({ page }) => {
  await page.goto('/notes');
  const graph = page.getByRole('navigation', { name: 'Graph of all notes' });
  if (!wide(page)) {
    await expect(graph).toBeVisible();
    const list = (await page.locator('.cat-list').boundingBox())!;
    expect((await graph.boundingBox())!.y).toBeGreaterThan(list.y + list.height);
    await expect(page.getByRole('heading', { name: 'Every note as a net' })).toBeVisible();
    return;
  }
  await expect(graph).toBeHidden();
  await page.getByRole('radio', { name: 'Every note as a net' }).check();
  await expect(graph).toBeVisible();
  await expect(page.locator('.sheet')).toBeHidden();
  const row = page.locator('.cat-row').first();
  await row.hover();
  await expect(graph.locator(`svg.art:visible a[href="${await row.getAttribute('href')}"]`)).toHaveClass(/\blit\b/);
  // The graph stays in view while the list scrolls.
  await page.locator('.cat-row').last().scrollIntoViewIfNeeded();
  await expect(graph).toBeInViewport();
  // Pointing at a note in the graph lights its line in the list.
  const other = graph.locator('svg.art:visible a.node-group').nth(1);
  await other.locator('.node').hover();
  await expect(page.locator(`.cat-row[href="${await other.getAttribute('href')}"]`)).toHaveClass(/\blit\b/);
  await page.getByRole('radio', { name: 'Drawing' }).check();
  await expect(graph).toBeHidden();
  await expect(sheet(page)).toHaveCount(1);
});

test('a note\'s "See every note as a net" opens the list on the graph', async ({ page }) => {
  await page.goto(note);
  await page.getByRole('link', { name: 'See every note as a net' }).click();
  await expect(page).toHaveURL(/\/notes#net$/);
  await expect(page.getByRole('navigation', { name: 'Graph of all notes' })).toBeInViewport();
  if (wide(page)) await expect(page.getByRole('radio', { name: 'Every note as a net' })).toBeChecked();
});

test('without a script the list shows the newest drawing, and the two views still switch', async ({ browser, isMobile, baseURL }) => {
  test.skip(isMobile, 'phones have one view');
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${baseURL}/notes#net`);
  const graph = page.getByRole('navigation', { name: 'Graph of all notes' });
  await expect(sheet(page)).toHaveCount(1);
  await expect(graph).toBeHidden();
  await page.getByRole('radio', { name: 'Every note as a net' }).check();
  await expect(graph).toBeVisible();
  await expect(sheet(page)).toHaveCount(0);
  await context.close();
});

test('each line has a title, a date that never stands alone, and a description', async ({ page }) => {
  await page.goto('/notes');
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const wrong = await page.locator('.cat-row').evaluateAll((rows) => rows.flatMap((row) => {
      const title = [...row.querySelector('.cat-t')!.getClientRects()].at(-1)!, date = row.querySelector('time')!.getBoundingClientRect();
      return Math.abs(title.bottom - date.bottom) < 8 && row.querySelector('.cat-d')!.getBoundingClientRect().height > 0 ? [] : [`${row.textContent}`];
    }));
    expect(wrong, `${width}px`).toEqual([]);
    // The title of the page and the list start on one line.
    const [title, list] = await Promise.all(['h1', '.cat-list'].map(async (part) => (await page.locator(part).boundingBox())!.x));
    expect(title, `${width}px`).toBe(list);
  }
  await expect(page.locator('.cat-row').first()).not.toContainText('min');
});

test('search keyboard navigation and focus return', async ({ page }) => {
  await page.goto('/about');
  const open = page.getByRole('button', { name: 'Search', exact: true });
  await open.click();
  const input = page.locator('#site-q');
  await expect(input).toBeFocused();
  await input.fill('network');
  await expect(page.locator('#search-overlay .result').first()).toBeVisible();
  await input.press('ArrowDown');
  const href = await page.locator('#search-overlay .result.active').getAttribute('href');
  await input.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await page.goto('/about');
  await open.click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#search-overlay')).toBeHidden();
  await expect(open).toBeFocused();
});

test('Cmd/Ctrl+K opens and closes search', async ({ page }) => {
  await page.goto('/about');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('ControlOrMeta+k');
  await expect(page.locator('#search-overlay')).toBeVisible();
  await expect(page.locator('#site-q')).toBeFocused();
  await page.keyboard.press('ControlOrMeta+k');
  await expect(page.locator('#search-overlay')).toBeHidden();
});

test('themes persist and disabled storage does not break search', async ({ page }) => {
  await page.goto('/about');
  await page.getByRole('button', { name: /^(Dark|Light) mode$/ }).click();
  const theme = await page.locator('html').getAttribute('class');
  await page.reload();
  expect(await page.locator('html').getAttribute('class')).toBe(theme);
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw Error('disabled'); };
    Storage.prototype.setItem = () => { throw Error('disabled'); };
  });
  await page.reload();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.locator('#search-overlay .result').first()).toBeVisible();
});

test('404 search recovers after a failed request', async ({ page }) => {
  let failed = false;
  await page.route('**/search.json', (route) => {
    if (!failed) { failed = true; return route.abort(); }
    return route.continue();
  });
  await page.goto('/404');
  const input = page.getByLabel('Search all notes');
  await input.fill('network');
  await expect(page.locator('#error-search-status')).toContainText('unavailable');
  await input.fill('network risk');
  const result = page.locator('.error-search-result').first();
  await expect(result).toBeVisible();
  // Rows built at runtime still get the site's row style and the note's date.
  await expect(result).toHaveCSS('border-bottom-style', 'solid');
  await expect(result.locator('.l')).toHaveText(/^[A-Z][a-z]{2} \d{1,2}$/);
});

for (const path of ['/', '/about', '/notes', note, '/uses', '/404']) {
  test(`accessible and fits viewport: ${path}`, async ({ page }) => {
    await page.goto(path);
    for (const theme of ['light', 'dark']) {
      await page.evaluate((theme) => document.documentElement.classList.toggle('dark', theme === 'dark'), theme);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(results.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })) }))).toEqual([]);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test('open search dialog passes accessibility checks', async ({ page }) => {
  await page.goto('/about');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.locator('#site-q').fill('network');
  await expect(page.locator('#search-overlay .result').first()).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })) }))).toEqual([]);
});

test('article includes a real social-preview PNG', async ({ page, request }) => {
  await page.goto(note);
  const url = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(url).toContain('/og/ai-as-the-ultimate-hub.png?v=2');
  const { pathname, search } = new URL(url!);
  const response = await request.get(pathname + search);
  expect(response.headers()['content-type']).toContain('image/png');
  const bytes = await response.body();
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(630);
});

test('printables are simple cards: the sheet drawing, its title, and the note it goes with', async ({ page }) => {
  await page.goto('/printables');
  const card = page.locator('article.printable').first();
  await expect(card.getByRole('link', { name: 'Board scorecard: AI agent security' })).toHaveAttribute('href', '/printables/board-scorecard');
  await expect(card.getByRole('link', { name: /Read the note it goes with/ })).toHaveAttribute('href', '/notes/questions-boards-should-ask-ai-agent-security');
});
