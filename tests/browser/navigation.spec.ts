import { test, expect } from '@playwright/test';

test('homepage is the introduction and the garden, and every page links home', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText("I study how AI systems fail");
  expect(await page.locator('#writing a[href^="/notes/"]').count()).toBeGreaterThanOrEqual(5);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Notes', 'Working through an AI security problem?']);
  // The site's one ask: a booking button in the introduction and again after the notes.
  await expect(page.getByRole('link', { name: 'Book a time to talk' })).toHaveCount(2);
  await expect(page.getByRole('link', { name: 'Book a time to talk' }).first()).toHaveAttribute('href', 'https://booking.akiflow.com/suhas--a84d');
  // The graph has a node for every note, and each node opens its note.
  const graph = page.getByRole('navigation', { name: 'Graph of all notes' });
  const entries = (await (await request.get('/search.json')).json()) as { kind: string }[];
  await expect(graph.getByRole('link')).toHaveCount(entries.filter((entry) => entry.kind === 'Note').length);
  const node = graph.getByRole('link').first();
  const nodeHref = await node.getAttribute('href');
  expect(nodeHref).toMatch(/^\/notes\//);
  await expect(page.getByRole('link', { name: 'RSS' }).first()).toHaveAttribute('href', '/rss.xml');
  await expect(page.locator('a[href="/superalign"]')).toHaveCount(0);
  expect((await request.get('/superalign')).status()).toBe(404);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole('link', { name: 'LinkedIn', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'X', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy email address suhas@superalign.ai', exact: true })).toHaveCount(2);
  await expect(page.getByRole('navigation', { name: 'On this site' })).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Micro-apps' })).toHaveCount(0);

  const main = page.getByRole('navigation', { name: 'Main', exact: true });
  await expect(main.getByRole('link')).toHaveText(['Notes', 'Apps', 'Printables', 'About', 'Uses']);

  // The brand link is a way home from every page, including the apps and the 404 page.
  for (const path of ['/', '/about', '/notes', '/notes/ai-as-the-ultimate-hub', '/uses', '/pocket-card', '/swatchbook', '/printables', '/missing-page']) {
    await page.goto(path);
    const home = page.locator('a[href="/"]:visible', { hasText: 'Suhas Darsi' }).first();
    await expect(home, path).toBeVisible();
  }

  await page.goto('/about');
  await expect(page.getByRole('navigation', { name: 'Main', exact: true }).getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: 'About', level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: 'LinkedIn', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy email address suhas@superalign.ai', exact: true })).toBeVisible();
  await expect(page.getByText('I’m a co-founder at', { exact: false })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Currently' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Previously' })).toBeVisible();

  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main', exact: true }).getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/\/about\/?$/);
});

test('the Apps link in the header opens a page listing the tiny apps', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main', exact: true }).getByRole('link', { name: 'Apps' }).click();
  await expect(page).toHaveURL(/\/apps\/?$/);
  await expect(page.getByRole('heading', { name: 'Tiny apps', level: 1 })).toBeVisible();
  await expect(page.locator('.app .an')).toHaveText(['Grove', 'Pocket Card', 'Swatchbook']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('the home graph names its hub, names a note when pointed at, can be tapped on a phone, and its previews open beside it', async ({ page }) => {
  await page.goto('/');
  const graph = page.getByRole('navigation', { name: 'Graph of all notes' });
  const nodes = graph.getByRole('link');
  const drawing = graph.locator('svg.art:visible');
  // Every note is named by its link, and each target is at least 44px across so a finger can hit it.
  for (const node of await nodes.all()) {
    expect(await node.getAttribute('aria-label')).toBeTruthy();
    expect((await node.locator('.hit').boundingBox())!.width).toBeGreaterThanOrEqual(43.5);
  }
  // Only the hub's name is on show; every other note has a name waiting for when it is pointed at.
  await expect(drawing.locator('.hub text')).toBeVisible();
  await expect(drawing.locator('.name')).toHaveCount((await nodes.count()) - 1);
  for (const name of await drawing.locator('.name').all()) await expect(name).toBeHidden();
  // The graph opens the section, before the note cards.
  const cards = page.locator('.g-card').first();
  expect((await graph.boundingBox())!.y).toBeLessThan((await cards.boundingBox())!.y);
  // A note that has a card on the page, so the card and its node can light each other.
  const href = await cards.getAttribute('href');
  const target = graph.locator(`svg.art:visible a[href="${href}"]`);
  if ((page.viewportSize()?.width ?? 0) < 760) {
    // One tap on the note opens it: nothing on the graph reacts to touch first.
    await target.scrollIntoViewIfNeeded();
    const dot = (await target.locator('.node').boundingBox())!;
    await page.touchscreen.tap(dot.x + dot.width / 2, dot.y + dot.height / 2);
    await expect(page).toHaveURL(new RegExp(href! + '$'));
    return;
  }
  // Pointing at a note card lights its note in the graph and shows its name.
  await page.locator(`.g-card[href="${href}"]`).hover();
  await expect(target).toHaveClass(/\blit\b/);
  await expect(drawing.locator(`.name[data-for="${await target.getAttribute('data-id')}"]`)).toBeVisible();
  // Pointing at a note in the graph opens its preview beside the drawing, not over it.
  await target.locator('.node').hover();
  const preview = page.locator('.peek:visible');
  await expect(preview).toHaveCount(1);
  const card = (await preview.boundingBox())!, box = (await drawing.boundingBox())!;
  expect(card.x + card.width <= box.x || card.x >= box.x + box.width).toBe(true);
});

test('the home graph zooms to show names that never cover each other, keeps dots and names at size, and pans without opening a note', async ({ page }) => {
  await page.goto('/');
  const graph = page.getByRole('navigation', { name: 'Graph of all notes' });
  const drawing = graph.locator('svg.art:visible');
  await drawing.scrollIntoViewIfNeeded();
  const zoomIn = graph.getByRole('button', { name: 'Zoom in' });
  const whole = graph.getByRole('button', { name: 'Show the whole graph' });
  // Every note has a colour from its series, with no key under the drawing.
  await expect(graph.locator('a.node-group[data-series]')).not.toHaveCount(0);
  await expect(graph.locator('.graph-key')).toHaveCount(0);
  await expect(whole).toBeDisabled();
  const dot = drawing.locator('a.node-group:not(.hub) .node').first();
  const size = (await dot.boundingBox())!.width;
  await zoomIn.click();
  await zoomIn.click();
  // Zoomed in, the notes spread apart but a dot is the size it was.
  await expect(drawing).toHaveClass(/\bnames-all\b/);
  expect(Math.abs((await dot.boundingBox())!.width - size)).toBeLessThan(1);
  // Names are out, every one at 15px, inside the frame and clear of every other name shown.
  const shown = await drawing.evaluate((svg) => {
    const frame = svg.getBoundingClientRect();
    return [...svg.querySelectorAll<SVGTextElement>('.name, .hub text')].filter((el) => getComputedStyle(el).visibility === 'visible').map((el) => {
      const box = el.getBoundingClientRect();
      return { id: el.dataset.for ?? 'hub', size: parseFloat(getComputedStyle(el).fontSize), box: { left: box.left - frame.left, top: box.top - frame.top, right: box.right - frame.left, bottom: box.bottom - frame.top }, inside: box.left >= frame.left - 1 && box.right <= frame.right + 1 && box.top >= frame.top - 1 && box.bottom <= frame.bottom + 1 };
    });
  });
  const names = shown.filter((name) => name.id !== 'hub');
  expect(names.length).toBeGreaterThan(0);
  for (const name of names) {
    expect(name.size).toBe(15);
    expect(name.inside, name.id).toBe(true);
  }
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
    const a = names[i].box, b = names[j].box;
    expect(a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, `${names[i].id} and ${names[j].id}`).toBe(false);
  }
  // And none goes under the zoom buttons.
  const bar = (await graph.locator('.zoom').boundingBox())!, frame = (await drawing.boundingBox())!;
  for (const name of names) {
    const left = name.box.left + frame.x, top = name.box.top + frame.y, right = name.box.right + frame.x, bottom = name.box.bottom + frame.y;
    expect(left < bar.x + bar.width && bar.x < right && top < bar.y + bar.height && bar.y < bottom, `${name.id} under the buttons`).toBe(false);
  }
  // Dragging pans the drawing and does not open the note it started on.
  const url = page.url();
  const start = (await dot.boundingBox())!;
  const at = { x: start.x + start.width / 2, y: start.y + start.height / 2 };
  if ((page.viewportSize()?.width ?? 0) >= 760) {
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    await page.mouse.move(at.x + 60, at.y + 40, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(200);
    expect(page.url()).toBe(url);
  }
  // Back to the whole graph: names are waiting again, the hub's is on show.
  await whole.click();
  await expect(drawing).not.toHaveClass(/\bzoomed\b/);
  for (const name of await drawing.locator('.name').all()) await expect(name).toBeHidden();
  await expect(drawing.locator('.hub text')).toBeVisible();
});

test('the zoom buttons sit inside the graph, in a corner kept clear of every note and the hub\'s name, at every home layout', async ({ page }) => {
  for (const width of [1280, 1000, 600, 360, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const graph = page.getByRole('navigation', { name: 'Graph of all notes' });
    const drawing = graph.locator('svg.art:visible');
    await expect(drawing).toHaveCount(1);
    const frame = (await drawing.boundingBox())!, bar = (await graph.locator('.zoom').boundingBox())!;
    // Inside the drawing, in its bottom-right corner.
    expect(bar.x, `${width}`).toBeGreaterThan(frame.x + frame.width / 2);
    expect(bar.y, `${width}`).toBeGreaterThan(frame.y + frame.height / 2);
    expect(bar.x + bar.width, `${width}`).toBeLessThanOrEqual(frame.x + frame.width);
    expect(bar.y + bar.height, `${width}`).toBeLessThanOrEqual(frame.y + frame.height);
    for (const el of await drawing.locator('.node, .hub text, .pill').all()) {
      const b = (await el.boundingBox())!;
      expect(b.x < bar.x + bar.width && bar.x < b.x + b.width && b.y < bar.y + bar.height && bar.y < b.y + b.height, `${width}px: something under the buttons`).toBe(false);
    }
  }
});

test('every visible dot opens its own note at each graph size', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'resizes through all four layouts');
  await page.goto('/');
  for (const width of [320, 390, 480, 1180]) {
    await page.setViewportSize({ width, height: 800 });
    const drawing = page.locator('.graph svg.art:visible');
    await drawing.scrollIntoViewIfNeeded();
    const obscured = await drawing.locator('a.node-group .node').evaluateAll((dots) => dots.flatMap((dot) => {
      const { x, y, width, height } = dot.getBoundingClientRect();
      const hit = document.elementFromPoint(x + width / 2, y + height / 2);
      return hit?.closest('a') === dot.closest('a') ? [] : [dot.closest('a')?.getAttribute('href')];
    }));
    expect(obscured, `${width}px: another link intercepted the dot`).toEqual([]);
  }
});

test('a graph preview with no room beside, above or below the drawing stays closed rather than cover it', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'previews need a mouse');
  await page.setViewportSize({ width: 420, height: 568 });
  await page.goto('/');
  const drawing = page.locator('.graph svg.art:visible');
  // Graph in the middle of the window: no side has room for a 250px card.
  await drawing.evaluate((svg) => window.scrollBy(0, svg.getBoundingClientRect().top + svg.getBoundingClientRect().height / 2 - window.innerHeight / 2));
  await page.waitForTimeout(300);
  await drawing.locator('a.node-group .node').first().hover();
  const box = (await drawing.boundingBox())!;
  for (const card of await page.locator('.peek:visible').all()) {
    const at = (await card.boundingBox())!;
    expect(at.y + at.height <= box.y || at.y >= box.y + box.height || at.x + at.width <= box.x || at.x >= box.x + box.width).toBe(true);
  }
});

test('graph names stay at 15px and targets at 44px or more at every width, on home and on a note', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'one browser is enough: this resizes the window itself');
  const measure = () => page.evaluate(() => {
    const svg = [...document.querySelectorAll<SVGSVGElement>('.graph svg.art')].find((s) => s.getBoundingClientRect().width > 0)!;
    const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
    return {
      shown: document.querySelectorAll('.graph svg.art').length - [...document.querySelectorAll('.graph svg.art')].filter((s) => !s.getBoundingClientRect().width).length,
      // Names ready to show: the hub's, and one per other note.
      names: svg.querySelectorAll('text').length,
      text: 15 * scale,
      hit: Math.min(...[...svg.querySelectorAll('.hit')].map((hit) => hit.getBoundingClientRect().width)),
      // The drawing is a plain block, not a second sticky element in the rail.
      position: getComputedStyle(svg).position,
      // A tap on any part of a name opens that name's note, not a neighbour whose target reaches over it.
      stolen: [...svg.querySelectorAll('.node-group tspan')].flatMap((tspan) => {
        const box = tspan.getBoundingClientRect(), own = tspan.closest('.node-group');
        const xs = Array.from({ length: Math.floor(box.width / 3) + 1 }, (_, i) => box.left + 1 + i * 3).filter((x) => x < box.right - 1);
        return xs.map((x) => document.elementFromPoint(x, box.top + box.height / 2)?.closest('.node-group'))
          .filter((hit) => hit && hit !== own).slice(0, 1).map(() => tspan.textContent);
      }),
    };
  });
  for (const width of [320, 347, 360, 390, 760, 901, 1000, 1179, 1180, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const home = await measure();
    expect(home.shown, `${width}px: one drawing shown`).toBe(1);
    expect(home.names, `${width}px: every note has a name`).toBe(await page.getByRole('navigation', { name: 'Graph of all notes' }).getByRole('link').count());
    expect(home.text, `${width}px: names at 15px`).toBeGreaterThanOrEqual(14.9);
    expect(home.hit, `${width}px: targets 44px or more`).toBeGreaterThanOrEqual(44);
    expect(home.stolen, `${width}px: names tap through to their own note`).toEqual([]);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/notes/ai-as-the-ultimate-hub');
  const local = await measure();
  expect(local.text).toBeGreaterThanOrEqual(14.9);
  expect(local.names).toBeGreaterThan(1);
  expect(local.position).toBe('static');
  expect(local.stolen).toEqual([]);
});
