/** Every id an `aria-controls` points to must exist in the DOM (playbook, #43); presence only, hidden elements count. */
import { expect, type Page } from '@playwright/test';

export async function expectAriaControlsResolved(page: Page) {
  const missing = await page.evaluate(() =>
    [...document.querySelectorAll('[aria-controls]')].flatMap((el) =>
      (el.getAttribute('aria-controls') ?? '')
        .split(/\s+/)
        .filter((id) => id !== '' && document.getElementById(id) === null)
        .map((id) => `${el.getAttribute('data-testid') ?? el.tagName.toLowerCase()}: #${id}`),
    ),
  );
  expect(missing).toEqual([]);
}
