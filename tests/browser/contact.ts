import { expect, type Page } from '@playwright/test';
import { site } from '../../src/site/site';

/** The page's contact buttons open an email in the same tab, and nothing offers to book a time. */
export async function expectEmailButtons(page: Page, count: number) {
  const buttons = page.getByRole('link', { name: 'Email me', exact: true });
  await expect(buttons).toHaveCount(count);
  for (const button of await buttons.all()) {
    await expect(button).toHaveAttribute('href', `mailto:${site.email}`);
    await expect(button).not.toHaveAttribute('target');
  }
  await expect(page.locator('a[href*="booking"]')).toHaveCount(0);
  await expect(page.getByText(/book a time/i)).toHaveCount(0);
}
