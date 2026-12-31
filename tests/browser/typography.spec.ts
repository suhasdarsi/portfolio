import { test, expect } from '@playwright/test';

// The home page has its own typeface and sizes; type-roles.ts lists them and fonts.spec.ts checks them.
// 15px is all interface text; 18px is reading text.
const allowedSizes = ['15px', '16px', '18px', '20px', '22px', '24px', '28px', '34px', '48px'];

test('Paper Mono loads and respects the type scale', async ({ page }) => {
  for (const path of ['/about', '/notes', '/notes/ai-as-the-ultimate-hub', '/uses', '/swatchbook', '/pocket-card']) {
    await page.goto(path);
    const styles = await page.evaluate(async () => {
      const loaded = await Promise.all([
        document.fonts.load('400 15px "Paper Mono"'),
        document.fonts.load('550 44px "Paper Mono"'),
      ]);
      const sizes = new Set<string>();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const el = node.parentElement;
        if (!el || !node.textContent?.trim() || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName)) continue;
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        sizes.add(style.fontSize);
      }
      const heading = document.querySelector('h1, h2')!;
      return {
        loaded: loaded.every(faces => faces.length > 0 && faces.every(face => face.status === 'loaded')),
        body: getComputedStyle(document.body).fontFamily,
        heading: getComputedStyle(heading).fontFamily,
        sizes: [...sizes],
        fits: document.documentElement.scrollWidth <= window.innerWidth,
      };
    });
    expect(styles.loaded, path).toBe(true);
    expect(styles.body, path).toContain('Paper Mono');
    expect(styles.body, path).not.toContain('Inter');
    expect(styles.heading, path).toContain('Paper Mono');
    expect(styles.sizes.filter(size => !allowedSizes.includes(size)), path).toEqual([]);
    expect(styles.fits, path).toBe(true);
  }
});

test('page titles share one Paper Mono treatment', async ({ page }) => {
  let titleStyle: string[] | undefined;
  for (const path of ['/about', '/notes', '/notes/ai-as-the-ultimate-hub', '/uses', '/swatchbook', '/pocket-card']) {
    await page.goto(path);
    const style = await page.evaluate(() => {
      const heading = getComputedStyle(document.querySelector('h1.title')!);
      return [heading.fontFamily, heading.fontSize, heading.fontWeight];
    });
    expect(style[0], path).toContain('Paper Mono');
    expect(allowedSizes).toContain(style[1]);
    titleStyle ??= style;
    expect(style, path).toEqual(titleStyle);
  }
});

test('reading text has four Paper Mono widths and navigation retains fixed letter widths', async ({ page }) => {
  await page.goto('/notes/ai-as-the-ultimate-hub');
  const widths = await page.evaluate(async () => {
    await document.fonts.ready;
    function measure(selector: string) {
      const parent = document.querySelector(selector)!;
      const probe = document.createElement('span');
      probe.style.cssText = 'position:absolute; white-space:pre; width:max-content; letter-spacing:normal';
      parent.append(probe);
      const em = parseFloat(getComputedStyle(probe).fontSize);
      const result = ['i', 'r', 'n', 'm'].map((letter) => {
        probe.textContent = letter.repeat(32);
        return Math.round(probe.getBoundingClientRect().width / (32 * em) * 1000);
      });
      probe.remove();
      return result;
    }
    return { reading: measure('.article .prose p'), heading: measure('article h1'), nav: measure('.navlink') };
  });
  expect(widths.reading).toEqual([303, 454, 606, 758]);
  expect(widths.heading).toEqual(widths.reading);
  expect(widths.nav).toEqual([606, 606, 606, 606]);
});
