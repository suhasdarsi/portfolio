import { test, expect } from '@playwright/test';
import { expectEmailButtons } from './contact';

test('every page but home has the main navigation, and every page links home', async ({ page, request }) => {
  await page.goto('/about');
  await expect(page.locator('a[href="/superalign"]')).toHaveCount(0);
  expect((await request.get('/superalign')).status()).toBe(404);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole('link', { name: 'X', exact: true })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'On this site' })).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Micro-apps' })).toHaveCount(0);

  const main = page.getByRole('navigation', { name: 'Main', exact: true });
  await expect(main.getByRole('link')).toHaveText(['Notes', 'Apps', 'Printables', 'About', 'Uses']);

  // The brand link is a way home from every page, including the apps and the 404 page.
  for (const path of ['/about', '/notes', '/notes/ai-as-the-ultimate-hub', '/uses', '/pocket-card', '/swatchbook', '/printables', '/missing-page']) {
    await page.goto(path);
    const home = page.locator('a[href="/"]:visible', { hasText: 'Suhas Darsi' }).first();
    await expect(home, path).toBeVisible();
  }

  await page.goto('/about');
  await expect(page.getByRole('navigation', { name: 'Main', exact: true }).getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: 'About', level: 1 })).toBeVisible();
  await expectEmailButtons(page, 1);
  await expect(page.getByRole('link', { name: 'LinkedIn', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy email address suhas@superalign.ai', exact: true })).toBeVisible();
  await expect(page.getByText('I’m a co-founder at', { exact: false })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Currently' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Previously' })).toBeVisible();

  await page.goto('/notes');
  await page.getByRole('navigation', { name: 'Main', exact: true }).getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/\/about\/?$/);
});

test('the Apps link in the header opens a page listing the tiny apps', async ({ page }) => {
  await page.goto('/about');
  await page.getByRole('navigation', { name: 'Main', exact: true }).getByRole('link', { name: 'Apps' }).click();
  await expect(page).toHaveURL(/\/apps\/?$/);
  await expect(page.getByRole('heading', { name: 'Tiny apps', level: 1 })).toBeVisible();
  await expect(page.locator('.app .an')).toHaveText(['Grove', 'Pocket Card', 'Swatchbook']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

// The graph of every note is the second view beside the notes list, which #net opens; on phones it follows the list (site.spec.ts).
test('the graph of every note names its hub, has a node for every note, and keeps the other names until asked', async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'pointing, zooming by wheel and tabbing need a mouse and a keyboard');
  await page.goto('/notes#net');
  const graph = page.getByRole('navigation', { name: 'Graph of all notes' });
  const nodes = graph.getByRole('link');
  const drawing = graph.locator('svg.art:visible');
  const entries = (await (await request.get('/search.json')).json()) as { kind: string }[];
  await expect(nodes).toHaveCount(entries.filter((entry) => entry.kind === 'Note').length);
  // Every note is named by its link, and each target is at least 44px across so a finger can hit it.
  for (const node of await nodes.all()) {
    expect(await node.getAttribute('href')).toMatch(/^\/notes\//);
    expect(await node.getAttribute('aria-label')).toBeTruthy();
    expect((await node.locator('.hit').boundingBox())!.width).toBeGreaterThanOrEqual(43.5);
  }
  // Only the hub's name is on show; every other note has a name waiting for when it is pointed at.
  await expect(drawing.locator('.hub text')).toBeVisible();
  await expect(drawing.locator('.name')).toHaveCount((await nodes.count()) - 1);
  for (const name of await drawing.locator('.name').all()) await expect(name).toBeHidden();
  const target = drawing.locator('a.node-group:not(.hub)').first();
  await target.locator('.node').hover();
  await expect(drawing.locator(`.name[data-for="${await target.getAttribute('data-id')}"]`)).toBeVisible();
});

test('the graph zooms to show names that never cover each other, keeps beads and names at size, and pans without opening a note', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'pointing, zooming by wheel and tabbing need a mouse and a keyboard');
  await page.goto('/notes#net');
  const graph = page.getByRole('navigation', { name: 'Graph of all notes' });
  const drawing = graph.locator('svg.art:visible');
  await drawing.scrollIntoViewIfNeeded();
  const zoomIn = graph.getByRole('button', { name: 'Zoom in' });
  const whole = graph.getByRole('button', { name: 'Show the whole graph' });
  // Every note has its series' bead; the key is under the page's intro, not the drawing.
  await expect(page.getByRole('list', { name: 'Series' }).getByRole('listitem').last()).toHaveText('No series');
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
  // Names are out, every one at 17px, inside the frame and clear of every other name shown.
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
    expect(name.size).toBe(17);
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

test('the zoom buttons sit inside the graph, in a corner kept clear of every note and the hub\'s name, in every layout', async ({ page }) => {
  for (const width of [1280, 1000, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/notes#net');
    const graph = page.getByRole('navigation', { name: 'Graph of all notes' });
    const drawing = graph.locator('svg.art:visible');
    await expect(drawing).toHaveCount(1);
    const frame = (await drawing.boundingBox())!, bar = (await graph.locator('.zoom').boundingBox())!;
    // Inside the drawing, in its bottom-right corner.
    expect(bar.x, `${width}`).toBeGreaterThan(frame.x + frame.width / 2);
    expect(bar.y, `${width}`).toBeGreaterThan(frame.y + frame.height / 2);
    expect(bar.x + bar.width, `${width}`).toBeLessThanOrEqual(frame.x + frame.width);
    expect(bar.y + bar.height, `${width}`).toBeLessThanOrEqual(frame.y + frame.height);
    for (const el of await drawing.locator('.node, .here, .hub text').all()) {
      const b = (await el.boundingBox())!;
      expect(b.x < bar.x + bar.width && bar.x < b.x + b.width && b.y < bar.y + bar.height && bar.y < b.y + b.height, `${width}px: something under the buttons`).toBe(false);
    }
  }
});

test('every visible dot opens its own note at each graph size', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'one browser is enough: this resizes the window itself');
  await page.goto('/notes#net');
  for (const width of [320, 390, 768, 901, 1180]) {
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

test('graph names stay at 17px and targets at 44px or more at every width, on the notes list and on a note', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'one browser is enough: this resizes the window itself');
  const measure = () => page.evaluate(() => {
    const svg = [...document.querySelectorAll<SVGSVGElement>('.graph svg.art')].find((s) => s.getBoundingClientRect().width > 0)!;
    const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
    return {
      shown: document.querySelectorAll('.graph svg.art').length - [...document.querySelectorAll('.graph svg.art')].filter((s) => !s.getBoundingClientRect().width).length,
      // Names ready to show: the hub's, and one per other note.
      names: svg.querySelectorAll('text').length,
      text: parseFloat(getComputedStyle(svg.querySelector('text')!).fontSize) * scale,
      hit: Math.min(...[...svg.querySelectorAll('.hit')].map((hit) => hit.getBoundingClientRect().width)),
      // The drawing is a plain block, not sticky by itself.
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
  for (const width of [320, 390, 480, 481, 768, 901, 1000, 1180, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/notes#net');
    const all = await measure();
    expect(all.shown, `${width}px: one drawing shown`).toBe(1);
    expect(all.names, `${width}px: every note has a name`).toBe(await page.getByRole('navigation', { name: 'Graph of all notes' }).getByRole('link').count());
    expect(all.text, `${width}px: names at 17px`).toBeGreaterThanOrEqual(16.9);
    expect(all.hit, `${width}px: targets 44px or more`).toBeGreaterThanOrEqual(44);
    expect(all.stolen, `${width}px: names tap through to their own note`).toEqual([]);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/notes/ai-as-the-ultimate-hub');
  const local = await measure();
  expect(local.text).toBeGreaterThanOrEqual(16.9);
  expect(local.hit).toBeGreaterThanOrEqual(44);
  expect(local.names).toBeGreaterThan(1);
  expect(local.position).toBe('static');
  expect(local.stolen).toEqual([]);
});

test('the keyboard goes from the search button into the graph\'s own controls and links, never to the drawing itself', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'pointing, zooming by wheel and tabbing need a mouse and a keyboard');
  for (const path of ['/notes#net', '/notes/ai-as-the-ultimate-hub']) {
    await page.goto(path);
    const graph = page.locator('.graph');
    const links = graph.locator('svg.art:visible a');
    // From just before the first bead: the next stop is the bead, and its ring shows.
    await page.evaluate(() => {
      const first = [...document.querySelectorAll('.graph svg.art')].find((svg) => svg.getBoundingClientRect().width)!;
      const stop = document.createElement('button');
      first.before(stop);
      stop.focus();
    });
    await page.keyboard.press('Tab');
    await expect(links.first(), path).toBeFocused();
    expect(await links.first().locator('.hit').evaluate((ring) => getComputedStyle(ring).stroke)).not.toBe('none');
    await expect(graph.locator('svg.focused')).not.toHaveCount(0);
    expect(await page.locator('.graph svg.art').evaluateAll((svgs) => svgs.map((svg) => (svg as SVGSVGElement).tabIndex))).not.toContain(0);
  }
});

test('the header marks the page you are on with its bead, and the footer leads home', async ({ page }) => {
  for (const [path, bead] of [['/notes', 'square'], ['/notes/ai-as-the-ultimate-hub', 'square'], ['/apps', 'ring'], ['/about', 'diamond'], ['/printables', 'sheet'], ['/uses', 'plus']]) {
    await page.goto(path);
    await expect(page.locator('header .mk')).toHaveCount(1);
    await expect(page.locator('header a[aria-current="page"] .mk')).toHaveClass(`mk ${bead}`);
  }
  await page.goto('/missing-page');
  await expect(page.locator('header .mk')).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'Home' }).click();
  await expect(page).toHaveURL(/\/$/);
});
