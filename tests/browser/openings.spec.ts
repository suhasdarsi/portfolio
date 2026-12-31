// The opening drawings: the two a reader can play with, from first use to the end and back, and how all of them fit.
import { test, expect, type Page } from '@playwright/test';

const badge = '/notes/your-ai-agent-has-a-badge-who-takes-it-back';
const world = '/notes/small-world-networks-and-hubs';
const drawing = (page: Page) => page.locator('.opening svg:visible');
const status = (page: Page) => page.locator('.opening').getByRole('status');
const button = (page: Page, name: string) => page.locator('.opening').getByRole('button', { name });

test('the badge: each credential is cut once, by the button or by clicking it, and all six can be brought back', async ({ page }) => {
  await page.goto(badge);
  const revoke = button(page, 'Revoke one'), again = button(page, 'Start again');
  const cut = drawing(page).locator('line.gone'), atRest = await drawing(page).getAttribute('aria-label');
  // Before anything is used.
  await expect(status(page)).toHaveText('6 of 6 still work.');
  await expect(again).toBeDisabled();
  await expect(cut).toHaveCount(0);
  await revoke.click();
  await expect(status(page)).toHaveText('5 of 6 still work.');
  await expect(again).toBeEnabled();
  // A credential that is already cut stays cut, and counts once.
  const fourth = drawing(page).locator('[data-cred="3"] .n');
  await fourth.click();
  await fourth.click();
  await expect(status(page)).toHaveText('4 of 6 still work.');
  await expect(cut).toHaveCount(2);
  await expect(drawing(page)).toHaveAttribute('aria-label', /4 still work\./);
  // The button passes over the ones that were clicked.
  for (const left of ['3 of 6 still work.', '2 of 6 still work.', '1 of 6 still works.']) {
    await revoke.click();
    await expect(status(page)).toHaveText(left);
  }
  await revoke.press('Enter');
  await expect(status(page)).toHaveText('All six revoked, each on its own. Now test that they fail.');
  await expect(cut).toHaveCount(6);
  await expect(revoke).toBeDisabled();
  await expect(again).toBeFocused();
  await again.press('Enter');
  await expect(status(page)).toHaveText('6 of 6 still work.');
  await expect(cut).toHaveCount(0);
  await expect(again).toBeDisabled();
  await expect(revoke).toBeFocused();
  await expect(drawing(page)).toHaveAttribute('aria-label', atRest!);
});

test('small worlds: moving a bead and cutting the hub\'s threads count the steps, and tying them back returns', async ({ page }) => {
  await page.goto(world);
  const cut = drawing(page).locator('line.gone'), atRest = await drawing(page).getAttribute('aria-label');
  const slider = page.getByRole('slider', { name: 'Move a bead' });
  await expect(status(page)).toHaveText('4 steps apart. Without the hub it would be 9.');
  await button(page, 'Cut the shortcuts').click();
  await expect(status(page)).toHaveText('9 steps apart. Through the hub it was 4.');
  await expect(cut).toHaveCount(5);
  await button(page, 'Tie them back').click();
  await expect(status(page)).toHaveText('4 steps apart. Without the hub it would be 9.');
  await expect(cut).toHaveCount(0);
  await expect(drawing(page)).toHaveAttribute('aria-label', atRest!);
  await slider.press('Home');
  await expect(status(page)).toHaveText('1 step apart. The hub saves nothing here.');
  await expect(slider).toHaveAttribute('aria-valuetext', '1 step apart');
  await button(page, 'Cut the shortcuts').click();
  await expect(status(page)).toHaveText('1 step apart. The hub saved nothing here.');
});

test('a cut thread springs back in under 300ms, or is simply gone with reduced motion', async ({ page }) => {
  const thread = drawing(page).locator('line.gone.now');
  const motion = () => thread.first().evaluate((el) => { const s = getComputedStyle(el); return [s.animationName, s.animationDuration]; });
  for (const [path, control] of [[badge, 'Revoke one'], [world, 'Cut the shortcuts']]) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await button(page, control).click();
    expect((await motion())[0], path).toBe('none');
    await expect(thread.first()).toBeHidden();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.reload();
    await button(page, control).click();
    expect(await motion(), path).toEqual(['snap', '0.28s']);
    await expect(thread.first()).toBeHidden();
  }
});

test('without a script both drawings rest, with no control that could not work', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const path of [badge, world]) {
    await page.goto(baseURL + path);
    await expect(drawing(page)).toBeVisible();
    await expect(page.locator('.opening :is(button, input, [role="status"])')).toHaveCount(0);
  }
  await context.close();
});

test('every drawing fits its page at every width, with labels of 16px or more that touch nothing', async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'one browser is enough: this resizes the window itself');
  const entries = (await (await request.get('/search.json')).json()) as { href: string }[];
  for (const { href } of entries) {
    await page.goto(href);
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const wrong = await drawing(page).evaluate((svg) => {
        const scale = svg.getBoundingClientRect().width / (svg as SVGSVGElement).viewBox.baseVal.width;
        const labels = [...svg.querySelectorAll('text')].map((el) => ({ el, name: el.textContent!, box: el.getBoundingClientRect() }));
        const out: string[] = [];
        for (const [i, { el, name, box }] of labels.entries()) {
          if (parseFloat(getComputedStyle(el).fontSize) * scale < 16) out.push(`${name}: small`);
          if (box.left < 0 || box.right > innerWidth) out.push(`${name}: off the page`);
          // Two lines of one label are 21 apart and 25 tall, so their boxes meet by a few pixels.
          for (const other of labels.slice(i + 1)) if (box.left < other.box.right && other.box.left < box.right && Math.min(box.bottom, other.box.bottom) - Math.max(box.top, other.box.top) > 6) out.push(`${name} over ${other.name}`);
        }
        return out;
      });
      expect(wrong, `${href} at ${width}px`).toEqual([]);
    }
  }
});
