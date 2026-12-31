import { test, expect, type Page } from '@playwright/test';

/*
 * Styling verifier (rendered). Static checks (tokens, dark tokens, literals, !important, font files,
 * img dimensions, inline colours) live in tests/quality/styling.test.ts.
 * Not repeated here: type scale (typography.spec.ts), axe contrast (site.spec.ts), reading
 * controls (reading.spec.ts), swatch page content (swatchbook.spec.ts), body size, line length
 * and paragraph gap (readability.spec.ts).
 */
const WIDTHS = [375, 768, 1280, 1920]; // phone, tablet, laptop, large desktop
const MOBILE_GUTTER_MIN = 16; // px of space between the viewport edge and main content on phones
const MOBILE_MAX_WIDTH = 760; // matches the @media (max-width:760px) breakpoint in site.css
const FOCUSABLES_CHECKED = 3; // the skip link and the first two header controls
const FOCUS_OUTLINE_MIN = 1; // px; WCAG 2.4.7 needs a visible indicator, 2px is the site's own
const ASPECT_TOLERANCE = 0.02; // 2% between rendered and natural aspect ratio
const MOTION_MAX_MS = 300; // longest transition or animation a UI response should take
const HOVER_SIZE_TOLERANCE = 0.5; // px of sub-pixel rounding allowed when comparing hover boxes
const note = '/notes/ai-as-the-ultimate-hub';
// The home page has no header; home.spec.ts covers what is its own.
const HOME = '/';
const pages = [HOME, '/about', '/uses', '/notes', note, '/swatchbook', '/no-such-page-for-styling-check'];

// Blocked storage must not break theme switching (same approach as reading.spec.ts).
async function blockStorage(page: Page) {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error('blocked');
    };
    Storage.prototype.setItem = () => {
      throw new Error('blocked');
    };
  });
}

for (const path of pages) {
  test.describe(path, () => {
    test('no horizontal scroll and a phone gutter at 375, 768, 1280 and 1920', async ({ page }) => {
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        const m = await page.evaluate(() => {
          const el = document.documentElement;
          // Home's main is full width for the net; its text is in the letter.
          const main = document.querySelector('.letter') ?? document.querySelector('main')!;
          const r = main.getBoundingClientRect();
          return { scroll: el.scrollWidth, client: el.clientWidth, left: r.left + parseFloat(getComputedStyle(main).paddingLeft), right: el.clientWidth - r.right };
        });
        expect(m.scroll, `scrollWidth at ${width}px`).toBeLessThanOrEqual(m.client);
        if (width < MOBILE_MAX_WIDTH) {
          expect(m.left, `left gutter at ${width}px`).toBeGreaterThanOrEqual(MOBILE_GUTTER_MIN);
          expect(m.right, `right gutter at ${width}px`).toBeGreaterThanOrEqual(MOBILE_GUTTER_MIN);
        }
      }
    });

    test('tabbing shows a visible focus indicator on the first three focusable elements', async ({ page }) => {
      await page.goto(path);
      for (let i = 0; i < FOCUSABLES_CHECKED; i++) {
        await page.keyboard.press('Tab');
        const focus = await page.evaluate(() => {
          const el = document.activeElement!;
          const s = getComputedStyle(el);
          return { tag: el.tagName, outline: s.outlineStyle, width: parseFloat(s.outlineWidth), shadow: s.boxShadow, label: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30) };
        });
        expect(focus.tag, 'focus moved off the page body').not.toBe('BODY');
        const visible = (focus.outline !== 'none' && focus.width >= FOCUS_OUTLINE_MIN) || focus.shadow !== 'none';
        expect(visible, `focus ring on ${focus.tag} "${focus.label}"`).toBe(true);
      }
    });

    if (path !== HOME) test('hovering a header link or control does not change any box size', async ({ page }) => {
      await page.goto(path);
      const targets = page.locator('header a, header button');
      const count = await targets.count();
      expect(count).toBeGreaterThan(0);
      const all = page.locator('header a, header button, main > *');
      const sizes = async () => await all.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height]; }));
      const before = await sizes();
      for (let i = 0; i < count; i++) {
        await targets.nth(i).hover();
        const after = await sizes();
        after.forEach(([w, h], j) => {
          expect(Math.abs(w - before[j][0]), `width of element ${j} while hovering control ${i}`).toBeLessThanOrEqual(HOVER_SIZE_TOLERANCE);
          expect(Math.abs(h - before[j][1]), `height of element ${j} while hovering control ${i}`).toBeLessThanOrEqual(HOVER_SIZE_TOLERANCE);
        });
      }
    });

    test('images keep their natural aspect ratio unless object-fit is set', async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState('load');
      const stretched = await page.evaluate((tol) => {
        const bad: string[] = [];
        document.querySelectorAll('img').forEach((img) => {
          if (!img.complete || !img.naturalWidth || !img.offsetWidth) return;
          if (getComputedStyle(img).objectFit !== 'fill') return;
          const natural = img.naturalWidth / img.naturalHeight;
          const rendered = img.offsetWidth / img.offsetHeight;
          if (Math.abs(rendered / natural - 1) > tol) bad.push(`${img.src} ${rendered.toFixed(3)} vs ${natural.toFixed(3)}`);
        });
        return bad;
      }, ASPECT_TOLERANCE);
      expect(stretched).toEqual([]);
    });

    if (path !== HOME) test('the header sits above the first heading and does not cover it', async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => window.scrollTo(0, 0));
      const box = await page.evaluate(() => {
        const header = document.querySelector('header')!.getBoundingClientRect();
        const h1 = document.querySelector('h1')!.getBoundingClientRect();
        return { headerBottom: header.bottom, h1Top: h1.top };
      });
      expect(box.headerBottom).toBeLessThanOrEqual(box.h1Top);
    });

    test('loads without console errors, page errors or failed requests', async ({ page }) => {
      const problems: string[] = [];
      page.on('console', (m) => {
        // Chrome logs the 404 status of the page itself (the 404 test path) as a console error; that is not a defect.
        if (m.type() === 'error' && m.location().url !== page.url()) problems.push(`console: ${m.text()}`);
      });
      page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
      page.on('response', (r) => {
        // The 404 page is itself served with a 404 status; only its subresources count.
        if (r.status() >= 400 && r.request().resourceType() !== 'document') problems.push(`${r.status()} ${r.url()}`);
      });
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      expect(problems).toEqual([]);
    });
  });
}

test.describe('theme', () => {
  const colours = (page: Page) =>
    page.evaluate(() => {
      const s = getComputedStyle(document.body);
      return { bg: s.backgroundColor, text: s.color, dark: document.documentElement.classList.contains('dark') };
    });

  for (const path of ['/', note]) {
    test(`the theme button switches background and text colour on ${path}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto(path);
      const light = await colours(page);
      expect(light.dark).toBe(false);
      await page.locator('[data-theme-toggle]').first().click();
      const dark = await colours(page);
      expect(dark.dark).toBe(true);
      expect(dark.bg).not.toBe(light.bg);
      expect(dark.text).not.toBe(light.text);
      // Reload: the choice persists (stored per browser, applied before paint).
      await page.reload();
      expect((await colours(page)).bg).toBe(dark.bg);
      await page.locator('[data-theme-toggle]').first().click();
      expect((await colours(page)).bg).toBe(light.bg);
    });
  }

  test('the theme button still switches when storage is blocked', async ({ page }) => {
    await blockStorage(page);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const light = await colours(page);
    await page.locator('[data-theme-toggle]').first().click();
    const dark = await colours(page);
    expect(dark.bg).not.toBe(light.bg);
    expect(dark.text).not.toBe(light.text);
  });

  test('the system dark setting is honoured when nothing is stored', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    expect((await colours(page)).dark).toBe(true);
  });
});

test.describe('fonts', () => {
  test('Podkova loads with no failed font request', async ({ page }) => {
    const fonts: { url: string; status: number }[] = [];
    page.on('response', (r) => {
      if (/\.woff2?(\?|$)/.test(r.url())) fonts.push({ url: r.url(), status: r.status() });
    });
    await page.goto(note);
    await page.evaluate(() => document.fonts.ready);
    expect(fonts.length).toBeGreaterThan(0);
    expect(fonts.filter((f) => f.status >= 400)).toEqual([]);
    const loaded = await page.evaluate(() => ({
      body: document.fonts.check('16px Podkova', 'Hello'),
      family: getComputedStyle(document.body).fontFamily,
    }));
    expect(loaded.family).toMatch(/^Podkova,/);
    expect(loaded.body).toBe(true);
  });
});

test.describe('motion', () => {
  test('with reduced motion nothing animates for longer than 300ms on the homepage', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const durations = await page.evaluate(() => document.getAnimations().map((a) => Number(a.effect?.getComputedTiming().duration ?? 0) + Number(a.effect?.getComputedTiming().delay ?? 0)));
    for (const d of durations) expect(d).toBeLessThanOrEqual(MOTION_MAX_MS);
  });

  const longMotion = (page: Page) => page.evaluate((max) => {
    const toMs = (v: string) => v.split(',').map((x) => (x.trim().endsWith('ms') ? parseFloat(x) : parseFloat(x) * 1000));
    const bad: { el: string; ms: number }[] = [];
    document.querySelectorAll('body, body *').forEach((el) => {
      const s = getComputedStyle(el);
      const t = Math.max(...toMs(s.transitionDuration), 0) + Math.max(...toMs(s.transitionDelay), 0);
      const a = s.animationName === 'none' ? 0 : Math.max(...toMs(s.animationDuration), 0) + Math.max(...toMs(s.animationDelay), 0);
      if (Math.max(t, a) > max) bad.push({ el: `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? el.id}`, ms: Math.max(t, a) });
    });
    return bad;
  }, MOTION_MAX_MS);

  test('without the reduced-motion setting every declared transition and animation is 300ms or shorter', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    for (const path of ['/about', '/notes', '/apps', '/grove', '/printables', '/no-such-page-for-styling-check', '/uses', '/swatchbook', '/pocket-card']) {
      await page.goto(path);
      expect(await longMotion(page), path).toEqual([]);
    }
  });

  test('nothing in a note moves by itself', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    for (const path of [note, '/notes/small-world-networks-and-hubs', '/notes/your-ai-agent-has-a-badge-who-takes-it-back', '/notes/rethinking-ai-safety-through-network-science', '/notes/the-attacker-doesnt-sleep-anymore']) {
      await page.goto(path);
      expect(await longMotion(page), path).toEqual([]);
      // Every drawing's own clock is stopped, and its travelling dots are out of sight.
      expect(await page.locator('.prose .fig svg').evaluateAll((svgs) => svgs.filter((svg) => svg.querySelector('animate, animateMotion') && !(svg as SVGSVGElement).animationsPaused()).length), path).toBe(0);
      await expect(page.locator('.fig :is(.gf-dot, .gf-hit, .hf-dot, .ill-dot):visible')).toHaveCount(0);
    }
  });

  test('the home page goes over 300ms only for the net, the words that sag with it, the preview card and the profiles', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(HOME);
    // Words spring back in 550ms, a link's shape turns in 500ms, a thread draws in 900ms after a wait of up to 760ms and
    // a bead pops in 450ms after up to 830ms, so the opening's drawing is over before the hub drops at 1750ms.
    const allowed: [RegExp, number][] = [[/^span\.w$/, 660], [/^svg\.w$/, 660], [/^line\..*\bdraw\b/, 1750], [/^g\.in$/, 1750], [/^div\.preview$/, 800], [/^svg\.$/, 500]];
    const tooLong = (found: { el: string; ms: number }[]) => found.filter(({ el, ms }) => !allowed.some(([name, max]) => name.test(el) && ms <= max));
    expect(tooLong(await longMotion(page)), 'during the opening').toEqual([]);
    await expect(page.locator('[data-hub-toggle]')).toHaveAttribute('aria-disabled', 'false', { timeout: 12_000 });
    expect(tooLong(await longMotion(page)), 'at rest').toEqual([]);
  });
});
