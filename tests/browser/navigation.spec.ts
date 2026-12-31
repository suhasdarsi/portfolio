import { test, expect } from '@playwright/test';
import { expectEmailButtons } from './contact';

// Every page but home, the section it shows in its line, and that section's bead. The page-not-found line names no section.
const lines: [path: string, section: string, bead: string][] = [
  ['/notes', 'notes', 'rect.bead.green'], ['/notes/ai-as-the-ultimate-hub', 'notes', 'rect.bead.green'],
  ['/apps', 'apps', 'circle.bead.ring'], ['/grove', 'apps', 'circle.bead.ring'], ['/pocket-card', 'apps', 'circle.bead.ring'], ['/swatchbook', 'apps', 'circle.bead.ring'],
  ['/about', 'about', 'path.bead.violet'], ['/printables', 'printables', 'rect.bead'], ['/uses', 'uses', 'path.bead'], ['/missing-page', 'not found', ''],
];

test('every page but home starts with a line that leads home and up to its section', async ({ page, request }) => {
  expect((await request.get('/superalign')).status()).toBe(404);
  for (const [path, section, bead] of lines) {
    await page.goto(path);
    await expect(page.getByRole('navigation', { name: 'Main', exact: true }), path).toHaveCount(0);
    const line = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(line.getByRole('listitem'), path).toHaveCount(2);
    await expect(line.locator('.word'), path).toHaveText(['Suhas', section]);
    await expect(line.getByRole('link', { name: 'Suhas Darsi, home' }), path).toHaveAttribute('href', '/');
    await expect(line.locator('.bead'), path).toHaveCount(bead ? 1 : 0);
    if (bead) await expect(line.locator(bead), path).toHaveCount(1);
    // On the section's own page the second part is where you are; below it, it is the way up.
    const own = path === `/${section}` || !bead;
    await expect(line.locator('[aria-current="page"]'), path).toHaveCount(own ? 1 : 0);
    await expect(line.getByRole('link', { name: section, exact: true }), path).toHaveCount(own ? 0 : 1);
    if (!own) await expect(line.getByRole('link', { name: section, exact: true }), path).toHaveAttribute('href', `/${section}`);
  }
  await page.goto('/grove');
  await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'apps' }).click();
  await expect(page).toHaveURL(/\/apps$/);
  await expect(page.getByRole('heading', { name: 'Tiny apps', level: 1 })).toBeVisible();
  await expect(page.locator('.app .an')).toHaveText(['Grove', 'Pocket Card', 'Swatchbook']);
  await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Suhas Darsi, home' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('the footer lists every page, and a way to write', async ({ page }) => {
  await page.goto('/notes/ai-as-the-ultimate-hub');
  const links = page.getByRole('navigation', { name: 'Footer' }).getByRole('link');
  expect(await links.evaluateAll((els) => els.map((el) => `${el.textContent} ${el.getAttribute('href')}`))).toEqual([
    'Home /', 'Notes /notes', 'Apps /apps', 'About /about', 'Email mailto:suhas@superalign.ai',
    'Pocket Card /pocket-card', 'Grove /grove', 'Swatchbook /swatchbook', 'Printables /printables', 'Uses /uses', 'RSS /rss.xml',
  ]);
});

// A note's own column, and so its title, is laid out by the note page.
for (const width of [1440, 1024, 768, 390, 379, 320]) {
  test(`at ${width}px the line, titles and footer start where the home letter does, and controls are 44px and apart`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'one browser is enough: this resizes the window itself');
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const edge = await page.locator('.letter h1').evaluate((el) => el.getBoundingClientRect().left);
    const corner = await page.locator('[data-theme-toggle]').evaluate((el) => { const box = el.getBoundingClientRect(); return { right: box.right, middle: box.top + box.height / 2 }; });
    for (const [path] of lines) {
      await page.goto(path);
      const at = await page.evaluate(() => {
        const box = (el: Element) => { const { left, right, top, bottom, width: w, height: h } = el.getBoundingClientRect(); return { left, right, top, bottom, w, h, name: el.textContent!.trim() }; };
        return {
          scroll: document.documentElement.scrollWidth,
          line: box(document.querySelector('.crumbs a')!).left,
          title: box(document.querySelector('h1')!).left,
          footer: box(document.querySelector('.foot > span')!).left,
          theme: box(document.querySelector('.corner [data-theme-toggle]')!),
          controls: [...document.querySelectorAll('.crumbs :is(a, button), .foot a')].map(box),
        };
      });
      expect(at.scroll, path).toBeLessThanOrEqual(width);
      expect(Math.abs(at.line - edge), `${path}: the line`).toBeLessThan(1);
      expect(Math.abs(at.footer - edge), `${path}: the footer`).toBeLessThan(1);
      if (!path.startsWith('/notes/')) expect(Math.abs(at.title - edge), `${path}: the title`).toBeLessThan(1);
      // Light/dark is level with home's, and in the same place while it is in words.
      expect(Math.abs(at.theme.top + at.theme.h / 2 - corner.middle), path).toBeLessThan(1);
      if (width >= 380) expect(Math.abs(at.theme.right - corner.right), path).toBeLessThan(1);
      at.controls.forEach((a, i) => {
        expect(Math.min(a.w, a.h), `${path}: ${a.name}`).toBeGreaterThanOrEqual(44);
        for (const b of at.controls.slice(i + 1)) expect(a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5, `${path}: ${a.name} over ${b.name}`).toBe(false);
      });
    }
  });
}

test('with text twice the size, search and light/dark move below the line instead of covering it', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'one browser is enough: this resizes the window itself');
  for (const width of [390, 320]) for (const path of ['/printables', '/missing-page']) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(path);
    await page.addStyleTag({ content: '.crumbs { font-size: 34px; } .crumbs .corner button { font-size: 30px; }' });
    const { line, corner, right } = await page.evaluate(() => {
      const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      return { line: box('.crumbs ol').bottom, corner: box('.corner').top, right: Math.max(...[...document.querySelectorAll('.crumbs :is(a, .here, button)')].map((el) => el.getBoundingClientRect().right)) };
    });
    expect(corner, `${path} at ${width}px`).toBeGreaterThanOrEqual(line);
    expect(right, `${path} at ${width}px`).toBeLessThanOrEqual(width);
  }
});

test('a part of the line answers to the keyboard as it does to pointing, and its bead keeps still with reduced motion', async ({ page }) => {
  const part = page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'apps' });
  const look = () => part.evaluate((el) => {
    const bead = getComputedStyle(el.querySelector('.bead')!);
    return { ink: getComputedStyle(el).color === getComputedStyle(document.body).color, line: getComputedStyle(el.querySelector('.word')!).textDecorationLine, scale: bead.scale, rotate: bead.rotate };
  });
  for (const [reducedMotion, scale, rotate] of [['no-preference', '1.35', '20deg'], ['reduce', 'none', 'none']] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/grove');
    expect(await look()).toEqual({ ink: false, line: 'none', scale: 'none', rotate: 'none' });
    for (let i = 0; i < 3; i++) await page.keyboard.press('Tab'); // the skip link, home, the section
    await expect(part).toBeFocused();
    await expect.poll(look).toEqual({ ink: true, line: 'underline', scale, rotate });
    await part.blur();
    await part.hover();
    await expect.poll(look).toEqual({ ink: true, line: 'underline', scale, rotate });
    await page.mouse.move(0, 0);
  }
});

test('search and light/dark keep their names as icons, and work', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/uses');
  const icon = page.locator('.corner .theme-btn .ic:visible');
  await expect(icon).toHaveClass(/i-moon/);
  await page.getByRole('button', { name: 'Dark mode', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Light mode', exact: true })).toBeVisible();
  await expect(icon).toHaveClass(/i-sun/);
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Search' })).toBeVisible();
});

test('without JavaScript the line and footer work and the two buttons are gone; on paper only the line stays', async ({ browser, page, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const plain = await context.newPage();
  await plain.goto('/notes/ai-as-the-ultimate-hub');
  await expect(plain.locator('.corner')).toBeHidden();
  await plain.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'notes' }).click();
  await expect(plain).toHaveURL(/\/notes$/);
  await expect(plain.getByRole('navigation', { name: 'Footer' })).toBeVisible();
  await context.close();
  await page.goto('/uses');
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
  await expect(page.locator('.corner')).toBeHidden();
  await expect(page.locator('.foot nav')).toBeHidden();
});

test('About has its contact links and its roles', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('link', { name: 'X', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'About', level: 1 })).toBeVisible();
  await expectEmailButtons(page, 1);
  await expect(page.getByRole('link', { name: 'LinkedIn', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy email address suhas@superalign.ai', exact: true })).toBeVisible();
  await expect(page.getByText('I’m a co-founder at', { exact: false })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Currently' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Previously' })).toBeVisible();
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
  for (const width of [1280, 1001, 1000, 768, 390, 320]) {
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
  for (const width of [320, 390, 768, 1000, 1001, 1180]) {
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
  for (const width of [320, 390, 480, 481, 768, 1000, 1001, 1180, 1440]) {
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

test('every page has one left edge: the line, title, content and footer, at every width', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'one browser is enough: this resizes the window itself');
  test.setTimeout(90_000);
  const withTable = '/notes/your-ai-agent-has-a-badge-who-takes-it-back'; // and figures
  const paths = ['/about', '/apps', '/printables', '/uses', '/grove', '/swatchbook', '/pocket-card', '/notes', '/notes/ai-as-the-ultimate-hub', withTable, '/no-such-page'];
  const tops = new Map<string, number>();
  for (const path of paths) {
    await page.goto(path);
    if (path === withTable) for (const part of ['.opening', '.prose > .fig', '.prose > .table-wrap']) expect(await page.locator(part).count(), part).toBeGreaterThan(0);
    for (const width of [1440, 1280, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const found = await page.evaluate(() => {
        const left = (el: Element) => el.getBoundingClientRect().left;
        const shown = (el: Element) => el.getClientRects().length > 0;
        const edge = left(document.querySelector('.crumbs .word')!);
        // Every block on the page, and in a note its drawing, figures, tables and their captions, the first text under the title, and the footer's words (its links have padding).
        const blocks = [...document.querySelectorAll('h1, main > *, .cat-mh, .prose, .prose > *, .opening > *, .prose > .fig .caption, .prose > .table-wrap > table, .sec-label h2, .apps > :first-child, .foot > span')].filter(shown);
        const foot = document.querySelector('.foot ul a')!;
        const out = blocks.filter((el) => Math.abs(left(el) - edge) > 1).map((el) => `${el.tagName}.${el.className} at ${left(el)}, not ${edge}`);
        const footText = left(foot) + parseFloat(getComputedStyle(foot).paddingLeft);
        if (Math.abs(footText - edge) > 1) out.push(`footer at ${footText}, not ${edge}`);
        const past = [...document.querySelectorAll('main .uitem, main .uitem *')].filter((el) => el.getBoundingClientRect().right > innerWidth);
        return { out, past: past.length, wide: document.documentElement.scrollWidth - innerWidth, top: document.querySelector('h1')!.getBoundingClientRect().top };
      });
      expect(found.out, `${path} at ${width}px`).toEqual([]);
      expect(found.past, `${path} at ${width}px: past the screen edge`).toBe(0);
      expect(found.wide, `${path} at ${width}px: sideways scroll`).toBeLessThanOrEqual(0);
      tops.set(`${path} ${width}`, found.top);
    }
  }
  // Going between About, the notes list and a note, the title keeps its height too.
  for (const width of [1440, 1280, 1024, 768, 390, 320]) {
    for (const path of ['/notes', '/notes/ai-as-the-ultimate-hub']) {
      expect(Math.abs(tops.get(`${path} ${width}`)! - tops.get(`/about ${width}`)!), `${path} at ${width}px: title height`).toBeLessThanOrEqual(1);
    }
  }
});
