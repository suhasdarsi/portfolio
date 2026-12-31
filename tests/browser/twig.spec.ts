import { test, expect } from '@playwright/test';

const repo = 'https://github.com/suhasdarsi/grove'; // the repository kept the app's old name

test('Twig’s page says what it was called, what it is written in and how to open it the first time', async ({ page }) => {
  await page.goto('/twig');
  await expect(page).toHaveTitle(/^Twig /);
  const main = page.locator('main');
  await expect(main.getByText('Formerly Grove.')).toHaveCount(1);
  expect((await main.innerText()).match(/grove/gi)).toHaveLength(1);
  await expect(main).toContainText('Twig is written in Blood.');
  await expect(main).not.toContainText(/written in Go\b/);
  for (const [name, href] of [['Download for Mac', `${repo}/releases/latest`], ['View on GitHub', repo]] as const) {
    const links = main.getByRole('link', { name });
    await expect(links).toHaveCount(2);
    for (const link of await links.all()) await expect(link).toHaveAttribute('href', href);
  }
  await main.getByRole('link', { name: 'how to open it' }).click();
  await expect(page.locator('#first-launch')).toBeInViewport();
  await expect(page.locator('#first-launch')).toContainText('Open Anyway');
});

test('every picture of Twig loads, in the version that suits light or dark', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto('/twig');
    const shown = page.locator('main img:visible');
    await expect(shown).toHaveCount(5);
    for (const img of await shown.all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(1600);
      expect((await img.getAttribute('src'))!.endsWith('-dark.webp')).toBe(colorScheme === 'dark');
    }
  }
});

test('searching for the old name finds Twig', async ({ page }) => {
  await page.goto('/about');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.getByRole('dialog', { name: 'Search' }).getByRole('searchbox').fill('grove');
  await expect(page.locator('#search-overlay .result').first()).toHaveAttribute('href', '/twig');
});

test('the old address leads to Twig for good', async ({ request }) => {
  test.skip(!process.env.SITE_DIST, 'Cloudflare reads public/_redirects; Astro’s preview does not');
  for (const path of ['/grove', '/grove/', '/grove.html']) {
    const answer = await request.get(path, { maxRedirects: 0 });
    expect([answer.status(), answer.headers().location], path).toEqual([301, '/twig']);
  }
});
