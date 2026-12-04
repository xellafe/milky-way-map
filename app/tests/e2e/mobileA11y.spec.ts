/**
 * Issue #25 (spec §6, AC11): axe finds no serious/critical violations on phone
 * viewports. Same configuration as a11y.spec.ts (the 3D canvas is excluded,
 * SPEC §6.9). The scene runs at a few fps in software rendering: wait on rAF frames.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { expectAriaControlsResolved } from './ariaControls';
import { serveFixtureData, waitForFlyToArrival } from './fixtures';
import { frames, search } from './mobileHelpers';

async function open(page: Page) {
  await serveFixtureData(page);
  await page.goto('/');
  await expect(page.getByTestId('loading-overlay')).toHaveCount(0, { timeout: 15_000 });
  await frames(page, 3);
}

async function selectPolaris(page: Page) {
  await search(page, 'polaris', 'Polaris');
  await expect(page.getByTestId('mobile-sheet')).toHaveAttribute('data-snap', 'base');
  await waitForFlyToArrival(page);
  await frames(page);
}

async function scan(page: Page) {
  await expectAriaControlsResolved(page);
  await frames(page);
  const results = await new AxeBuilder({ page }).exclude('canvas').analyze();
  const violations = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
}

for (const size of [
  { width: 375, height: 812 },
  { width: 812, height: 375 },
]) {
  test.describe(`${size.width}x${size.height}`, () => {
    test.use({ viewport: size });

    test('empty galaxy has no blocking axe violations', async ({ page }) => {
      await open(page);
      await scan(page);
    });

    test('selected star at base has no blocking axe violations', async ({ page }) => {
      await open(page);
      await selectPolaris(page);
      await scan(page);
    });

    test('selected star expanded has no blocking axe violations', async ({ page }) => {
      await open(page);
      await selectPolaris(page);
      await page.getByTestId('sheet-handle').click();
      await expect(page.getByTestId('mobile-sheet')).toHaveAttribute('data-snap', 'expanded');
      await expect(page.getByTestId('card-advanced')).toBeVisible();
      await scan(page);
    });

    test('closed sheet has no blocking axe violations', async ({ page }) => {
      await open(page);
      await selectPolaris(page);
      await page.getByTestId('sheet-handle').focus();
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('mobile-sheet')).toHaveAttribute('data-snap', 'closed');
      await scan(page);
    });

    test('open dock panel has no blocking axe violations', async ({ page }) => {
      await open(page);
      await page.getByTestId('filters-toggle').click();
      await expect(page.getByTestId('mobile-sheet').getByTestId('dock-panel')).toBeVisible();
      await scan(page);
    });

    test('search: aria-controls targets exist closed and open', async ({ page }) => {
      await open(page);
      await expectAriaControlsResolved(page);
      const opener = page.getByTestId('search-open');
      if (await opener.isVisible()) await opener.click();
      const input = page.getByTestId('search-input');
      await expect(input).not.toHaveAttribute('aria-controls');
      await input.click();
      await input.fill('polaris');
      const list = page.getByTestId('search-results');
      await expect(list).toBeVisible();
      const id = await list.getAttribute('id');
      expect(id).toBeTruthy();
      await expect(input).toHaveAttribute('aria-controls', id!);
      await expectAriaControlsResolved(page);
    });

    test('language menu: aria-controls targets exist closed and open', async ({ page }) => {
      await open(page);
      await expectAriaControlsResolved(page);
      await page.getByTestId('language-button').click();
      await expect(page.getByTestId('language-menu')).toBeVisible();
      await expectAriaControlsResolved(page);
    });

    test('mobile sheet: aria-controls targets exist at base and closed', async ({ page }) => {
      await open(page);
      await selectPolaris(page);
      await expect(page.getByTestId('sheet-handle')).toHaveAttribute('aria-controls', /.+/);
      await expectAriaControlsResolved(page);
      await page.getByTestId('sheet-handle').focus();
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('mobile-sheet')).toHaveAttribute('data-snap', 'closed');
      await expectAriaControlsResolved(page);
    });

    test('music: aria-controls targets exist collapsed and expanded', async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('galaxy-map-music-collapsed', '1'));
      await open(page);
      const expand = page.getByTestId('music-expand');
      await expect(expand).toBeVisible();
      await expect(expand).not.toHaveAttribute('aria-controls');
      await expectAriaControlsResolved(page);
      await expand.click();
      const collapse = page.getByTestId('music-collapse');
      await expect(collapse).toBeVisible();
      const id = await collapse.getAttribute('aria-controls');
      expect(id).toBeTruthy();
      await expect(page.locator(`[id="${id}"]`)).toHaveCount(1);
      await expectAriaControlsResolved(page);
      await collapse.click();
      await expect(page.getByTestId('music-expand')).toBeVisible();
      await expectAriaControlsResolved(page);
    });

    test('dock: aria-controls targets exist closed and open', async ({ page }) => {
      await open(page);
      const toggle = page.getByTestId('filters-toggle');
      await expect(toggle).not.toHaveAttribute('aria-controls');
      await expectAriaControlsResolved(page);
      await toggle.click();
      await expect(page.getByTestId('mobile-sheet').getByTestId('dock-panel')).toBeVisible();
      await expect(toggle).toHaveAttribute('aria-controls', 'dock-panel');
      await expectAriaControlsResolved(page);
      await page.getByTestId('sheet-handle').focus();
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('mobile-sheet')).toHaveAttribute('data-snap', 'closed');
      await expect(toggle).not.toHaveAttribute('aria-controls');
      await expectAriaControlsResolved(page);
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expectAriaControlsResolved(page);
    });

    test('System View with a selected planet has no blocking axe violations', async ({ page }) => {
      await open(page);
      await search(page, 'trappist', 'TRAPPIST-1');
      await expect(page.getByTestId('system-title')).toHaveText('TRAPPIST-1');
      const sheet = page.getByTestId('mobile-sheet');
      await sheet.getByTestId('sheet-tab-planets').click();
      await sheet.getByTestId('planet-chip').first().click();
      await expect(sheet.getByTestId('planet-panel')).toBeVisible();
      await scan(page);
    });
  });
}
