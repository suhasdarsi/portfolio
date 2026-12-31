import { test, expect } from '@playwright/test';
import { expectEmailButtons } from './contact';
const note = '/notes/ai-as-the-ultimate-hub';
const long = '/notes/your-ai-agent-has-a-badge-who-takes-it-back'; // nine sections, so its phone row stays at the top

test('with a mouse, beads beside the text open the names of the sections, and a jump lands on the heading', async ({ page, isMobile }) => {
  await page.goto(long);
  const beads = page.locator('.thread'), row = page.locator('details.contents');
  if (isMobile) return void await expect(beads).toBeHidden();
  await expect(beads).toBeVisible();
  await expect(row).toBeHidden();
  const names = () => beads.locator('.label').first().evaluate((el) => getComputedStyle(el).opacity);
  await beads.scrollIntoViewIfNeeded();
  // At rest the beads are clear of the text and the drawings.
  const edge = await page.locator('.prose > *').evaluateAll((all) => Math.min(...all.map((el) => el.getBoundingClientRect().left)));
  const own = (await beads.locator('ol').boundingBox())!;
  expect(own.x + own.width).toBeLessThanOrEqual(edge);
  expect(await names()).toBe('0');
  await beads.locator('.tick').first().hover();
  expect(await names()).toBe('1');
  // Escape puts them away, and they open again once the pointer has left.
  await page.keyboard.press('Escape');
  expect(await names()).toBe('0');
  await page.getByRole('heading', { level: 1 }).hover();
  await beads.locator('.tick').first().hover();
  expect(await names()).toBe('1');
  const link = beads.getByRole('link').nth(4), href = (await link.getAttribute('href'))!;
  await link.click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect.poll(() => page.locator(href).evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(32);
  // Read, being read, ahead: the beads mark the place.
  await expect(beads.locator('a[aria-current]')).toHaveAttribute('href', href);
  await expect(beads.locator('a.past')).toHaveCount(4);
});

test('tabbing to the beads opens the names, and Escape puts them away without losing the place', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones have the row');
  await page.goto(long);
  const beads = page.locator('.thread'), links = beads.getByRole('link');
  const names = () => beads.locator('.label').first().evaluate((el) => getComputedStyle(el).opacity);
  // Escape elsewhere on the page doesn't keep them from opening.
  await page.keyboard.press('Escape');
  await links.first().focus();
  await page.keyboard.press('Tab');
  await expect(links.nth(1)).toBeFocused();
  expect(await names()).toBe('1');
  await page.keyboard.press('Escape');
  expect(await names()).toBe('0');
  await expect(links.nth(1)).toBeFocused();
});

test('on a phone a long note keeps a row at the top that names the section and closes on a jump, on Escape or on a press', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a mouse gets the beads');
  await page.goto(long);
  const row = page.locator('details.contents'), summary = row.locator('summary'), now = row.locator('.now');
  await expect(row).not.toHaveAttribute('open');
  await expect(now).toHaveText('');
  await summary.click();
  const link = row.getByRole('link').nth(4), href = (await link.getAttribute('href'))!, name = (await link.innerText()).trim();
  await link.click();
  await expect(row).not.toHaveAttribute('open');
  await expect(now).toHaveText(name);
  // The heading stops just below the row, which is at the top of the screen.
  await expect.poll(async () => Math.round((await row.boundingBox())!.y)).toBe(0);
  const gap = async () => (await page.locator(href).boundingBox())!.y - (await row.boundingBox())!.height;
  await expect.poll(gap).toBeGreaterThan(0);
  expect(await gap()).toBeLessThan(40);
  await summary.click();
  await expect(row).toHaveAttribute('open');
  // However long the list, all of it can be reached.
  await expect(row.getByRole('link').last()).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(row).not.toHaveAttribute('open');
  await expect(summary).toBeFocused();
});

test('a short note\'s row does not follow the reader', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a mouse gets the beads');
  await page.goto('/notes/small-world-networks-and-hubs');
  await page.locator('.prose h2').last().scrollIntoViewIfNeeded();
  await expect(page.locator('details.contents')).not.toBeInViewport();
});

test('a note lists its linked notes in one list, on every screen size', async ({ page }) => {
  await page.goto(note);
  const links = page.getByRole('region', { name: 'Linked notes', exact: true }).getByRole('listitem').getByRole('link');
  await expect(links).toHaveCount(4);
  const first = links.first();
  const href = await first.getAttribute('href');
  expect(href).toMatch(/^\/notes\//);
  await first.click();
  await expect(page).toHaveURL(new RegExp(href! + '$'));
});
test('notes offer older and newer neighbours without a text-size control', async ({ page }) => {
  await page.goto(note);
  // Getting in touch is one step from any note.
  await expectEmailButtons(page, 1);
  await expect(page.getByRole('navigation', { name: 'More notes' }).getByRole('link').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Larger text' })).toHaveCount(0);
});
test('note text stays comfortable with blocked storage', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error('blocked');
    };
    Storage.prototype.setItem = () => {
      throw new Error('blocked');
    };
  });
  await page.goto(note);
  const type = await page.locator('.prose').first().evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      family: s.fontFamily,
      size: parseFloat(s.fontSize),
      leading: parseFloat(s.lineHeight) / parseFloat(s.fontSize),
    };
  });
  expect(type.family).toContain('Podkova');
  const phone = page.viewportSize()!.width <= 760;
  expect(type.size).toBe(phone ? 19 : 21);
  expect(type.leading).toBeCloseTo(phone ? 1.55 : 1.58, 2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('copying a note uses its canonical URL and announces success', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          (window as unknown as { copied: string }).copied = text;
        },
      },
    });
  });
  await page.goto(note + '?from=reader');
  await page.getByRole('button', { name: 'Copy link', exact: true }).click();
  await expect(page.locator('#copy-link-status')).toHaveText('Link copied.');
  expect(await page.evaluate(() => (window as unknown as { copied: string }).copied)).toBe(
    'https://suhasdarsi.com' + note
  );
});
test('section navigation and article content work without JavaScript', async ({ browser, isMobile, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: isMobile ? { width: 412, height: 915 } : undefined });
  const page = await context.newPage();
  await page.goto(baseURL + note);
  if (!isMobile) {
    await expect(
      page.getByRole('navigation', { name: 'On this page' }).getByRole('link').first()
    ).toBeVisible();
  } else {
    await page.locator('details.contents summary').click();
    await expect(page.getByRole('navigation', { name: 'On this page' }).getByRole('link').first()).toBeVisible();
  }
  // Only a script closes the row, so without one it doesn't stay over the text.
  expect(await page.locator('details.contents').evaluate((el) => getComputedStyle(el).position)).not.toBe('sticky');
  // A drawing rests finished, and there is no button that could not work.
  await expect(page.locator('.play, .play-row, .copy-code')).toHaveCount(0);
  await expect(page.locator('.fig :is(.gf-dot, .gf-hit, .hf-dot, .ill-dot):visible')).toHaveCount(0);
  await expect(page.locator('.prose p').first()).toBeVisible();
  await context.close();
});
test('clipboard failure gives a useful fallback', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw new Error('denied');
        },
      },
    });
  });
  await page.goto(note);
  await page.getByRole('button', { name: 'Copy link', exact: true }).click();
  await expect(page.locator('#copy-link-status')).toContainText(
    'Copy the address from your browser'
  );
});
test('a drawing plays only when asked, for nine seconds or until Stop, and never with reduced motion', async ({ page }) => {
  await page.goto('/notes/rethinking-ai-safety-through-network-science');
  const figure = page.locator('.fig:has(.play)').first();
  await expect(figure.locator('.play')).toBeHidden(); // this project asks for reduced motion
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const button = figure.locator('.play');
  const paused = () => figure.locator('svg.gf').first().evaluate((svg: SVGSVGElement) => svg.animationsPaused());
  const rests = async () => {
    await expect(button).toHaveText('Play the drawing');
    await expect(figure).not.toHaveClass(/\bplaying\b/);
    expect(await paused()).toBe(true);
    await expect(figure.locator(':is(.gf-dot, .gf-hit, .hf-dot):visible')).toHaveCount(0);
  };
  await rests();
  await page.clock.install();
  await button.click();
  await expect(button).toHaveText('Stop');
  await expect(figure).toHaveClass(/\bplaying\b/);
  expect(await paused()).toBe(false);
  // The clock also runs by itself, so these leave a slow machine two seconds.
  await page.clock.runFor(7000);
  await expect(button).toHaveText('Stop');
  await page.clock.runFor(2100);
  await rests();
  // Stop ends it early, and the run that was stopped does not end the next one.
  await button.click();
  await page.clock.runFor(4000);
  await button.click();
  await rests();
  await button.click();
  await page.clock.runFor(4000);
  await expect(button).toHaveText('Stop');
  // Asking for less motion while it plays stops it.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(figure).not.toHaveClass(/\bplaying\b/);
  await expect(button).toBeHidden();
});
test('a wide table scrolls inside a labelled frame the keyboard can reach, and the page stays put', async ({ page }) => {
  for (const slug of ['the-eu-can-now-ask-your-ai-vendor-questions', 'your-ai-agent-has-a-badge-who-takes-it-back']) {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`/notes/${slug}`);
    const frame = page.getByRole('region', { name: 'Table' }).first();
    await frame.focus();
    await expect(frame).toBeFocused();
    const { inner, outer } = await frame.evaluate((el) => ({ inner: el.scrollWidth, outer: el.clientWidth }));
    expect(inner).toBeGreaterThan(outer);
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => frame.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});
test('a block of code has a Copy button that is always in view and says how it went', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text: string) => {
      if ((window as unknown as { refuse?: boolean }).refuse) throw new Error('denied');
      (window as unknown as { copied: string }).copied = text;
    } } });
  });
  // No published note has a block of code, so one is put in the page on its way to the browser.
  await page.route('**' + note, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace(/(<div class="prose"[^>]*>)/, `$1<div class="code"><pre tabindex="0"><code>${'long '.repeat(60)}\n</code></pre></div>`) });
  });
  await page.goto(note);
  const button = page.getByRole('button', { name: 'Copy', exact: true });
  await page.locator('.code').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await expect(button).toBeInViewport();
  await button.click();
  const block = page.locator('.code');
  await expect(block.getByRole('button')).toHaveText('Copied');
  expect(await page.evaluate(() => (window as unknown as { copied: string }).copied)).toBe('long '.repeat(60) + '\n');
  await expect(button).toBeVisible({ timeout: 4000 });
  await page.evaluate(() => { (window as unknown as { refuse: boolean }).refuse = true; });
  await button.click();
  await expect(block.getByRole('button')).toHaveText('Copy failed');
  // Long lines scroll inside; the button stays at the edge.
  const before = (await block.getByRole('button').boundingBox())!.x;
  expect(await block.locator('pre').evaluate((pre) => { pre.scrollLeft = 200; return pre.scrollLeft; })).toBeGreaterThan(0);
  expect((await block.getByRole('button').boundingBox())!.x).toBe(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('a link to another note starts with that note\'s series bead, and a link elsewhere does not', async ({ page }) => {
  await page.goto('/notes');
  const series = Object.fromEntries(await page.locator('a.cat-row').evaluateAll((rows) => rows.map((row) => [row.getAttribute('href')!, row.querySelector('.sdot')!.getAttribute('data-series')])));
  await page.goto(note);
  const links = await page.locator('.prose a.wikilink, .link').evaluateAll((els) => els.map((el) => ({ href: el.getAttribute('href')!.split('#')[0], bead: el.firstElementChild?.matches('.sdot') ? el.firstElementChild.getAttribute('data-series') : 'missing' })));
  expect(links.length).toBeGreaterThan(4);
  for (const { href, bead } of links) expect(bead, href).toBe(series[href]);
  await expect(page.locator('.prose a[href^="http"] .sdot')).toHaveCount(0);
});
test('a note opens with its name, its description, its date and a drawing; its growth stage and planting day follow the text', async ({ page }) => {
  await page.goto(note);
  await expect(page.locator('article header > *')).toHaveCount(2);
  await expect(page.locator('article header .when')).toHaveText(/^[A-Z][a-z]{2} \d{1,2}, \d{4}, \d+ min read$/);
  const drawing = page.locator('.opening');
  await expect(drawing.getByRole('img')).toHaveCount(1);
  await expect(drawing.locator('figcaption')).toBeVisible();
  const meta = page.locator('article .note-foot .g-meta');
  await expect(meta.locator('.stage')).toHaveText(/Seedling|Budding|Evergreen/);
  await expect(meta).toContainText('Planted');
});
test('the text is one centred 676px column, and only drawings, figures and tables reach past it, on the right', async ({ page, isMobile }) => {
  test.skip(isMobile, 'on a phone the column is the screen');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(long);
  const text = (await page.locator('.prose > p').first().boundingBox())!;
  expect(text.width).toBe(676);
  expect(text.x).toBe((1440 - 676) / 2);
  expect((await page.locator('h1').boundingBox())!.x).toBe(text.x);
  for (const part of ['.open-wide', '.prose > .fig', '.prose > .table-wrap']) {
    const box = (await page.locator(part).first().boundingBox())!;
    expect(box.width, part).toBe(796);
    expect(box.x, part).toBe(text.x);
  }
});
test('on a tablet, the row that stays at the top covers the full width of the figures and tables that scroll under it', async ({ page, isMobile }) => {
  test.skip(isMobile, 'one browser is enough: this resizes the window itself');
  await page.goto(long);
  for (const width of [1000, 880, 768]) {
    await page.setViewportSize({ width, height: 900 });
    const row = (await page.locator('.contents.long').boundingBox())!;
    for (const part of ['.prose > .fig', '.prose > .table-wrap']) {
      const box = (await page.locator(part).first().boundingBox())!;
      expect(box.x, `${part} at ${width}px`).toBeGreaterThanOrEqual(row.x);
      expect(box.x + box.width, `${part} at ${width}px`).toBeLessThanOrEqual(row.x + row.width + 0.5);
    }
  }
});
test('pointing at a link to another note previews it, and Escape puts the preview away', async ({ page }) => {
  await page.goto(note);
  const link = page.locator('.prose a.wikilink').first();
  const preview = page.locator(`.peek[data-peek="${await link.getAttribute('href')}"]`);
  await expect(preview).toBeHidden();
  if ((page.viewportSize()?.width ?? 0) < 760) return; // touch screens follow the link; there is no hover
  // Scrolling puts a preview away, so bring the link into view and let the page settle before pointing at it.
  await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await link.hover();
  await expect(preview).toBeVisible();
  await expect(preview).toContainText(await link.innerText());
  await expect(preview).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(preview).toBeHidden();
  // Keyboard: tabbing to the link opens the same preview, even when that scrolls the page.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.keyboard.press('Tab');
  await link.focus();
  await expect(preview).toBeVisible();
  await page.waitForTimeout(400);
  await expect(preview).toBeVisible();
});
test('the graph of linked notes is at the end of the note on every screen, and each bead opens its note', async ({ page, isMobile }) => {
  await page.goto(note);
  const nodes = page.getByRole('navigation', { name: 'Graph of linked notes' }).getByRole('link');
  await expect(nodes).toHaveCount(4);
  const first = nodes.first().locator('.node');
  if (!isMobile) {
    await first.hover();
    await expect(page.locator('.peek:visible')).toHaveCount(1);
  }
  const href = await nodes.first().getAttribute('href');
  await first.click();
  await expect(page).toHaveURL(new RegExp(href! + '$'));
});
test('two drawings on a page have Play buttons a screen reader can tell apart', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const slug of ['questions-boards-should-ask-ai-agent-security', 'cybersecurity-built-for-human-speed']) {
    await page.goto(`/notes/${slug}`);
    const buttons = page.getByRole('button', { name: 'Play the drawing' });
    await expect(buttons).toHaveCount(2);
    const about = await buttons.evaluateAll((all) => all.map((el) => document.getElementById(el.getAttribute('aria-describedby') ?? '')?.textContent?.trim()));
    expect(about.every(Boolean)).toBe(true);
    expect(new Set(about).size).toBe(2);
  }
});
