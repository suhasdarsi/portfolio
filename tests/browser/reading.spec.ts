import { test, expect } from '@playwright/test';
import { expectEmailButtons } from './contact';
const note = '/notes/ai-as-the-ultimate-hub';
test('readers can jump to a section from the contents list: beside the text, or in a closed row before it on phones', async ({ page }) => {
  await page.goto(note);
  const rail = page.getByRole('navigation', { name: 'In this note' });
  const row = page.locator('details.contents');
  const phone = page.viewportSize()!.width <= 1000;
  await expect(phone ? row : rail).toBeVisible();
  await expect(phone ? rail : row).toBeHidden();
  const guide = phone ? page.getByRole('navigation', { name: 'On this page' }) : rail;
  if (phone) {
    await expect(guide.getByRole('link').first()).toBeHidden();
    await row.locator('summary').click();
  }
  // The second section: the first is already under the top of a short window.
  const link = guide.getByRole('link').nth(1);
  const href = (await link.getAttribute('href'))!;
  await link.click();
  await expect(page).toHaveURL(new RegExp(href + '$'));
  await expect(page.locator(href)).toBeInViewport();
  // Read, being read, ahead: the list marks the place.
  await expect(page.locator('.rail .guide a[aria-current]')).toHaveAttribute('href', href);
  await expect(page.locator('.rail .guide a').first()).toHaveClass(/\bpast\b/);
  if (phone) await expect(row).not.toHaveAttribute('open');
});
test('a note lists its linked notes in one list, on every screen size', async ({ page }) => {
  await page.goto(note);
  const links = page.getByRole('navigation', { name: 'Linked notes', exact: true }).getByRole('link');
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
      page.getByRole('navigation', { name: 'In this note' }).getByRole('link').first()
    ).toBeVisible();
  } else {
    await page.locator('details.contents summary').click();
    await expect(page.getByRole('navigation', { name: 'On this page' }).getByRole('link').first()).toBeVisible();
  }
  // A drawing rests finished, and there is no button that could not work.
  await expect(page.locator('.play, .copy-code')).toHaveCount(0);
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
  const links = await page.locator('.prose a.wikilink, .connected a').evaluateAll((els) => els.map((el) => ({ href: el.getAttribute('href')!.split('#')[0], bead: el.firstElementChild?.matches('.sdot') ? el.firstElementChild.getAttribute('data-series') : 'missing' })));
  expect(links.length).toBeGreaterThan(4);
  for (const { href, bead } of links) expect(bead, href).toBe(series[href]);
  await expect(page.locator('.prose a[href^="http"] .sdot')).toHaveCount(0);
});
test('a note opens with a way back, its name and its description; its growth stage and planting day follow the text', async ({ page }) => {
  await page.goto(note);
  await expect(page.locator('article header > *')).toHaveCount(3);
  await expect(page.locator('article header a')).toHaveAttribute('href', '/notes');
  const meta = page.locator('article .note-foot .g-meta');
  await expect(meta.locator('.stage')).toHaveText(/Seedling|Budding|Evergreen/);
  await expect(meta).toContainText('Planted');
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
test('the local graph links to each linked note and is hidden on phones', async ({ page }) => {
  await page.goto(note);
  const graph = page.getByRole('navigation', { name: 'Graph of linked notes' });
  if ((page.viewportSize()?.width ?? 0) < 760) {
    await expect(graph).toBeHidden();
    return;
  }
  const nodes = graph.getByRole('link');
  await expect(nodes).toHaveCount(4);
  await nodes.first().locator('.node').hover();
  await expect(page.locator('.peek:visible')).toHaveCount(1);
  const href = await nodes.first().getAttribute('href');
  await nodes.first().locator('.node').click();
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
