import { test, expect } from '@playwright/test';

test('the bar is drawn cleanly while it loads', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('');
  await expect(page.locator('[data-ask]')).toHaveAttribute('data-state', 'ask');
  await page.waitForTimeout(2800);
  expect(errors).toEqual([]);
});

test('answering lifts the plate that settles the question and keeps score', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('[data-q]')).toHaveText('You have to train to failure to grow.');
  await page.getByRole('button', { name: 'Not true' }).click();
  await expect(page.locator('[data-q]')).toHaveText("Right. It's not true.");
  await expect(page.locator('[data-claim]')).toContainText('leaving reps in reserve produced the same hypertrophy');
  await expect(page.locator('[data-src-link]')).toHaveAttribute('href', /k\/effort-load-rest\/#claim-2$/);
  await expect(page.locator('.is-out:visible')).toHaveCount(1);
  await expect(page.locator('[data-score]')).toHaveAttribute('aria-label', '1 of 1 right');

  await page.getByRole('button', { name: 'Next one' }).click();
  await page.getByRole('button', { name: 'Not true' }).click();
  await expect(page.locator('[data-q]')).toHaveText("Nope. It's true.");
  await expect(page.locator('[data-score]')).toHaveAttribute('aria-label', '1 of 2 right');
});

test('all questions can be played through, then started again', async ({ page }) => {
  await page.goto('ja/');
  for (let i = 0; i < 12; i++) {
    await page.locator('[data-answer="0"]').click();
    await page.locator('[data-next]').click();
  }
  await expect(page.locator('[data-q]')).toContainText('12問中7問正解');
  await page.locator('[data-next]').click();
  await expect(page.locator('[data-q]')).toHaveText('限界まで追い込まないと、筋肉は増えない。');
  await expect(page.locator('.is-right')).toHaveCount(0);
});

test('a plate can be pulled by pointer or keyboard without losing the question', async ({ page }) => {
  await page.goto('');
  const bar = page.getByRole('slider');
  const box = (await bar.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.42, box.y + box.height * 0.45);
  await expect(page.locator('[data-src-label]')).toHaveText('Strong evidence');
  await bar.press('Home');
  await expect(bar).toHaveAttribute('aria-valuenow', '1');
  await expect(page.locator('[data-src-label]')).toHaveText('Little evidence');
  await bar.press('End');
  await expect(bar).toHaveAttribute('aria-valuenow', '82');
  await page.getByRole('button', { name: 'Back to the question' }).click();
  await expect(page.locator('[data-q]')).toHaveText('You have to train to failure to grow.');
});
