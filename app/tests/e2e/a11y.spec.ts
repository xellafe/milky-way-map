/**
 * M8 acceptance (SPEC §6.8/§6.9): language switching applies across the whole
 * UI and updates <html lang>; the 2D overlay is keyboard operable; axe finds
 * no blocking (serious/critical) violations. The 3D canvas is a documented
 * accessibility boundary (SPEC §6.9) and is excluded from the axe scan.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { expectAriaControlsResolved } from './ariaControls';
import { serveFixtureData } from './fixtures';

async function openApp(page: Page, query = '') {
  await serveFixtureData(page);
  await page.goto(`/${query}`);
  await expect(page.getByTestId('loading-overlay')).toHaveCount(0, { timeout: 15_000 });
}

async function enterTrappist(page: Page) {
  const input = page.getByTestId('search-input');
  await input.click();
  await input.fill('trappist');
  await page.getByRole('option').filter({ hasText: 'TRAPPIST-1' }).first().click();
  await expect(page.getByTestId('system-title')).toHaveText('TRAPPIST-1');
}

const blocking = (impact: string | null | undefined) =>
  impact === 'serious' || impact === 'critical';

test('language selector switches the whole UI and updates <html lang>', async ({ page }) => {
  await openApp(page);

  // Default (Playwright Chromium → en): placeholder is the English one.
  await expect(page.getByTestId('search-input')).toHaveAttribute('placeholder', /Search a star/);
  await expect(page.getByTestId('language-button')).toContainText('EN');

  await page.getByTestId('language-button').click();
  await expect(page.getByTestId('language-menu')).toBeVisible();
  await page.getByTestId('language-option-it').click();

  // Menu closes, the whole UI re-renders in Italian, <html lang> follows.
  await expect(page.getByTestId('language-menu')).toHaveCount(0);
  await expect(page.getByTestId('search-input')).toHaveAttribute('placeholder', /Cerca una stella/);
  await expect(page.getByTestId('language-button')).toContainText('IT');
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');

  // The choice is reflected in the menu (current = aria-checked).
  await page.getByTestId('language-button').click();
  await expect(page.getByTestId('language-option-it')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('language-option-en')).toHaveAttribute('aria-checked', 'false');
});

test('language menu is fully keyboard operable (arrows, Enter, Escape)', async ({ page }) => {
  await openApp(page);

  // Open with the keyboard; focus lands on the active item.
  await page.getByTestId('language-button').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('language-menu')).toBeVisible();
  await expect(page.getByTestId('language-option-en')).toBeFocused();

  // Arrow down to the next language and choose it.
  await page.keyboard.press('ArrowDown');
  await expect(page.getByTestId('language-option-it')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('language-menu')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  // Focus returns to the trigger after selection.
  await expect(page.getByTestId('language-button')).toBeFocused();

  // Escape closes without changing language and returns focus to the button.
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('language-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('language-menu')).toHaveCount(0);
  await expect(page.getByTestId('language-button')).toBeFocused();
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
});

test('language button controls its menu', async ({ page }) => {
  await openApp(page);
  const button = page.getByTestId('language-button');
  await expect(button).not.toHaveAttribute('aria-controls');
  await button.click();
  const menu = page.getByTestId('language-menu');
  await expect(menu).toBeVisible();
  const id = await menu.getAttribute('id');
  expect(id).toBeTruthy();
  await expect(button).toHaveAttribute('aria-controls', id!);
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await expect(button).not.toHaveAttribute('aria-controls');
});

async function scan(page: Page, include?: string) {
  await expectAriaControlsResolved(page);
  const builder = new AxeBuilder({ page }).exclude('canvas');
  const results = await (include ? builder.include(include) : builder).analyze();
  const violations = results.violations.filter((v) => blocking(v.impact));
  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
}

test('search: aria-controls targets exist closed and open', async ({ page }) => {
  await openApp(page);
  const input = page.getByTestId('search-input');
  await expect(input).not.toHaveAttribute('aria-controls');
  await expectAriaControlsResolved(page);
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
  await openApp(page);
  await expectAriaControlsResolved(page);
  await page.getByTestId('language-button').click();
  await expect(page.getByTestId('language-menu')).toBeVisible();
  await expectAriaControlsResolved(page);
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('language-menu')).toHaveCount(0);
  await expectAriaControlsResolved(page);
});

test('music: aria-controls targets exist collapsed and expanded', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('galaxy-map-music-collapsed', '1'));
  await openApp(page);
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
  await openApp(page);
  for (const toggle of ['filters-toggle', 'view-toggle', 'options-toggle']) {
    await expect(page.getByTestId(toggle)).not.toHaveAttribute('aria-controls');
  }
  await expectAriaControlsResolved(page);
  await page.getByTestId('filters-toggle').click();
  await expect(page.getByTestId('dock-panel')).toBeVisible();
  await expect(page.getByTestId('filters-toggle')).toHaveAttribute('aria-controls', 'dock-panel');
  await expect(page.getByTestId('view-toggle')).not.toHaveAttribute('aria-controls');
  await expect(page.getByTestId('options-toggle')).not.toHaveAttribute('aria-controls');
  await expectAriaControlsResolved(page);
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('dock-panel')).toHaveCount(0);
  await expect(page.getByTestId('filters-toggle')).not.toHaveAttribute('aria-controls');
  await expectAriaControlsResolved(page);
});

test('open language menu has no blocking axe violations', async ({ page }) => {
  await openApp(page);
  await page.getByTestId('language-button').click();
  await expect(page.getByTestId('language-menu')).toBeVisible();
  await scan(page);
});

test('galaxy overlay has no blocking axe violations', async ({ page }) => {
  await openApp(page);
  await page.getByTestId('search-input').click();
  await page.getByTestId('search-input').fill('polaris');
  await page.getByRole('option').filter({ hasText: 'Polaris' }).first().click();
  await expect(page.getByTestId('selection-card')).toBeVisible();
  await scan(page);
});

// One test per dock panel (each AxeBuilder.analyze opens a new page, so a single
// test scanning all panels exceeds the timeout under load).
const dockPanels = [
  ['filters', 'filters-toggle'],
  ['view', 'view-toggle'],
  ['options', 'options-toggle'],
] as const;

for (const [id, toggle] of dockPanels) {
  test(`dock panel ${id} has no blocking axe violations`, async ({ page }) => {
    await openApp(page);
    await page.getByTestId(toggle).click();
    await expect(page.getByTestId(toggle)).toHaveAttribute('aria-expanded', 'true');
    await scan(page, '#dock-panel');
  });
}

test('System View options dock panel has no blocking axe violations', async ({ page }) => {
  await openApp(page);
  await enterTrappist(page);
  await page.getByTestId('options-toggle').click();
  await expect(page.getByTestId('option-starColorSaturation')).toBeVisible();
  await scan(page, '#dock-panel');
});

test('music controls have no blocking axe violations', async ({ page }) => {
  await openApp(page);
  await expect(page.getByTestId('music-control')).toBeVisible();
  await scan(page, '[data-testid="music-control"]');
});

test('system overlay has no blocking axe violations', async ({ page }) => {
  await openApp(page);
  await enterTrappist(page);
  await page.getByTestId('planet-chip').first().click();

  const results = await new AxeBuilder({ page }).exclude('canvas').analyze();
  const violations = results.violations.filter((v) => blocking(v.impact));
  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
});

test('reduced motion: System View starts paused', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openApp(page, '?pdb=1');
  await enterTrappist(page);

  const readTimeScale = () =>
    page.evaluate(
      () => (globalThis as Record<string, unknown>).__system as { timeScale: number } | undefined,
    );
  await expect.poll(async () => (await readTimeScale()) !== undefined).toBe(true);
  expect((await readTimeScale())!.timeScale).toBe(0);
  // The pause control reflects the paused state (offers "resume").
  await expect(page.getByTestId('time-pause')).toContainText('▶');
});

test('star card in advanced mode has no blocking axe violations', async ({ page }) => {
  await openApp(page);
  await page.getByTestId('search-input').fill('proxima cen');
  await page.getByRole('option').filter({ hasText: 'Proxima Cen' }).first().click();
  await expect(page.getByTestId('selection-card')).toBeVisible();
  await page.getByTestId('card-mode-advanced').click();
  await expect(page.getByTestId('card-advanced')).toBeVisible();
  await scan(page, '[data-testid="selection-card"]');
});

test('planet panel with the advanced section open has no blocking axe violations', async ({
  page,
}) => {
  await openApp(page);
  await enterTrappist(page);
  await page.getByTestId('planet-chip').first().click();
  // #23: planet details are the anchored card; Advanced via the mode toggle.
  await expect(page.getByTestId('planet-panel')).toBeVisible();
  await page.getByTestId('card-mode-advanced').click();
  await expect(page.getByTestId('planet-panel').getByTestId('card-advanced')).toBeVisible();
  await scan(page, '[data-testid="planet-panel"]');
});

// Proxima Cen has no pl_orbincl in the fixture, so the Advanced card shows the
// schematic-orbit note next to the inclination row.
test('Proxima Cen b advanced card (schematic orbit note) has no blocking axe violations', async ({
  page,
}) => {
  await openApp(page);
  await page.getByTestId('search-input').fill('proxima cen');
  await page.getByRole('option').filter({ hasText: 'Proxima Cen' }).first().click();
  const button = page.getByTestId('view-system-button');
  await expect(button).toBeEnabled({ timeout: 10_000 });
  await button.click();
  await expect(page.getByTestId('system-title')).toHaveText('Proxima Cen');
  await page.getByTestId('planet-chip').filter({ hasText: 'Proxima Cen b' }).click();
  await expect(page.getByTestId('planet-panel')).toBeVisible();
  await page.getByTestId('card-mode-advanced').click();
  await expect(page.getByTestId('planet-panel').getByTestId('card-advanced')).toBeVisible();
  await scan(page, '[data-testid="planet-panel"]');
});

test('galaxy: Advanced card with the dock open has no blocking axe violations', async ({
  page,
}) => {
  await openApp(page);
  await page.getByTestId('search-input').fill('polaris');
  await page.getByRole('option').filter({ hasText: 'Polaris' }).first().click();
  await expect(page.getByTestId('selection-card')).toBeVisible();
  await page.getByTestId('card-mode-advanced').click();
  await expect(page.getByTestId('card-advanced')).toBeVisible();
  await page.getByTestId('filters-toggle').click();
  await expect(page.getByTestId('dock-panel')).toBeVisible();
  await scan(page);
});

test('system view: both panels and the planet card have no blocking axe violations', async ({
  page,
}) => {
  await openApp(page);
  await enterTrappist(page);
  await expect(page.getByTestId('system-star-panel')).toBeVisible();
  await expect(page.getByTestId('planet-list')).toBeVisible();
  await page.getByTestId('planet-list').getByTestId('planet-chip').first().click();
  await expect(page.getByTestId('planet-panel')).toBeVisible();
  await scan(page);
});
