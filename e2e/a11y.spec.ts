import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = ['', 'ja/', 'k/protein/', 'ja/k/retraining/', 'ja/k/appetite/', 'program/', 'ja/program/', 'progress/', 'ja/progress/', 'grades/', 'ja/grades/'];

// The site has one light theme, but check both system settings so nothing depends on them.
for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${scheme} system setting`, () => {
    test.use({ colorScheme: scheme });
    for (const path of PAGES) {
      test(`/${path} has no WCAG 2.2 AA violations`, async ({ page }) => {
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      });
    }
  });
}

for (const path of PAGES)
  test(`/${path} never scrolls sideways`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });

test('nothing marked hidden is visible', async ({ page }) => {
  for (const path of ['', 'ja/program/']) {
    await page.goto(path);
    const leaks = await page.$$eval('[hidden]', (els) => els.filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.className));
    expect(leaks, path).toEqual([]);
  }
});
