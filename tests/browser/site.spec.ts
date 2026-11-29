import { test, expect } from '@playwright/test';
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

test('on a wide screen the notes list has the graph beside it, and a line and its note light each other', async ({ page }) => {
  await page.goto('/notes');
  const graph = page.locator('.cat-graph .graph');
  if ((page.viewportSize()?.width ?? 0) <= 900) {
    // On a phone the list comes first and alone; the graph is on the home page.
    await expect(graph).toBeHidden();
    await expect(page.locator('.cat-d').first()).toBeVisible();
    return;
  }
  const list = (await page.locator('.cat-list').boundingBox())!, box = (await graph.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(list.x + list.width);
  // No reading times on the list.
  await expect(page.locator('.cat-row').first()).not.toContainText('min');
  const row = page.locator('.cat-row').first();
  const href = await row.getAttribute('href');
  const node = graph.locator(`svg.art:visible a[href="${href}"]`);
  await row.hover();
  await expect(node).toHaveClass(/\blit\b/);
  // The graph stays in view while the list scrolls.
  await page.locator('.cat-row').last().scrollIntoViewIfNeeded();
  await expect(graph).toBeInViewport();
  // Pointing at a note in the graph lights its line in the list.
  const other = graph.locator('svg.art:visible a.node-group').nth(1);
  await other.locator('.node').hover();
  await expect(page.locator(`.cat-row[href="${await other.getAttribute('href')}"]`)).toHaveClass(/\blit\b/);
});

test('search keyboard navigation and focus return', async ({ page }) => {
  await page.goto('/');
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
  await page.goto('/');
  await open.click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#search-overlay')).toBeHidden();
  await expect(open).toBeFocused();
});

test('Cmd/Ctrl+K opens and closes search', async ({ page }) => {
  await page.goto('/');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('ControlOrMeta+k');
  await expect(page.locator('#search-overlay')).toBeVisible();
  await expect(page.locator('#site-q')).toBeFocused();
  await page.keyboard.press('ControlOrMeta+k');
  await expect(page.locator('#search-overlay')).toBeHidden();
});

test('themes persist and disabled storage does not break search', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Switch to .* mode/ }).click();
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
  await page.goto('/');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.locator('#site-q').fill('network');
  await expect(page.locator('#search-overlay .result').first()).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })) }))).toEqual([]);
});

test('article includes a real social-preview PNG', async ({ page, request }) => {
  await page.goto(note);
  const url = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(url).toContain('/og/ai-as-the-ultimate-hub.png');
  const response = await request.get(new URL(url!).pathname);
  expect(response.headers()['content-type']).toContain('image/png');
  const bytes = await response.body();
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(630);
});

test('printables are a catalogue: one line per sheet, with the sheet previewed beside the list on a wide screen', async ({ page }) => {
  await page.goto('/printables');
  const row = page.locator('a.cat-row[data-printable="board-scorecard"]');
  await expect(row).toHaveAttribute('href', '/printables/board-scorecard');
  const preview = page.locator('.pr-card[data-for="board-scorecard"]');
  const goesWith = page.getByRole('link', { name: 'Questions Boards Should Ask About AI Agent Security' });
  if ((page.viewportSize()?.width ?? 0) <= 900) {
    await expect(preview).toBeHidden();
    await expect(row.locator('.cat-d')).toBeVisible();
    await expect(goesWith).toBeVisible();
    return;
  }
  await expect(preview).toBeVisible();
  const [listBox, previewBox] = [await row.boundingBox(), await preview.boundingBox()];
  expect(previewBox!.x).toBeGreaterThan(listBox!.x + listBox!.width);
  await expect(preview.getByRole('link', { name: 'Open and fill in' })).toHaveAttribute('href', '/printables/board-scorecard');
  await expect(goesWith).toBeVisible();
});
