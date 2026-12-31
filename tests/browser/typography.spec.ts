import { test, expect } from '@playwright/test';

// type-roles.ts lists every size in use and fonts.spec.ts checks them. These cover what the roles leave out.
const paths = ['/', '/about', '/notes', '/notes/ai-as-the-ultimate-hub', '/uses', '/swatchbook', '/pocket-card'];

test('every page is set in Podkova, headings included, and fits the screen', async ({ page }) => {
  for (const path of paths) {
    await page.goto(path);
    const styles = await page.evaluate(async () => {
      const faces = await document.fonts.load('400 17px Podkova');
      const family = (el: Element) => getComputedStyle(el).fontFamily.split(',')[0].replaceAll('"', '');
      return {
        loaded: faces.length > 0 && faces.every((face) => face.status === 'loaded'),
        families: [...new Set([document.body, ...document.querySelectorAll('h1, h2, h3, button, input')].map(family))],
        fits: document.documentElement.scrollWidth <= window.innerWidth,
      };
    });
    expect(styles, path).toEqual({ loaded: true, families: ['Podkova'], fits: true });
  }
});

test('page titles share one treatment, and a note\'s title is a little smaller on a desktop', async ({ page }) => {
  const phone = page.viewportSize()!.width <= 760;
  for (const path of ['/about', '/notes', '/uses', '/swatchbook', '/pocket-card', '/notes/ai-as-the-ultimate-hub']) {
    await page.goto(path);
    const size = await page.locator('h1.title').evaluate((el) => getComputedStyle(el).fontSize);
    expect(size, path).toBe(phone ? '38px' : path.startsWith('/notes/') ? '48px' : '52px');
  }
});

test('keys are big enough to read and code is set in Paper Mono', async ({ page }) => {
  await page.goto('/about');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  expect(await page.locator('.kbd, kbd').first().evaluate((el) => getComputedStyle(el).fontSize)).toMatch(/^1[5-7]/);
  await page.goto('/notes/ai-as-the-ultimate-hub');
  // No published note has a block of code, so one is put in.
  const family = await page.locator('.prose').evaluate((prose) => {
    prose.insertAdjacentHTML('beforeend', '<div class="code"><pre tabindex="0"><code>let a;</code></pre></div>');
    return getComputedStyle(prose.querySelector('pre code')!).fontFamily;
  });
  expect(family).toMatch(/^"Paper Mono"/);
});
