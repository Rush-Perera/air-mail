import { test, expect } from '@playwright/test';

const origin = process.env.AIRMARK_DEMO_URL;
const password = process.env.AIRMARK_DEMO_PASSWORD;

test.beforeEach(async ({ page }) => {
    if (!origin || !/^http:\/\/127\.0\.0\.1:\d+$/.test(origin) || !password) {
        throw new Error(
            'Use a disposable loopback DemoSeeder database and supply its URL and temporary demo password.',
        );
    }
    await page.goto(origin);
    await page.getByLabel('Email address').fill('alex@example.test');
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page
        .getByTestId('login-button')
        .or(page.locator('[data-test="login-button"]'))
        .first()
        .click();
    await expect(
        page.getByText('Simulation', { exact: true }).first(),
    ).toBeVisible();
});

test('schedules a simulated message and cancels before cron', async ({
    page,
}) => {
    await page.setViewportSize({ width: 1366, height: 860 });
    await expect(
        page.getByRole('heading', { name: 'Launch day photography' }),
    ).toBeVisible();
    await page.screenshot({ path: 'test-results/inbox.png' });
    await page.keyboard.press('c');
    const dialog = page.getByRole('dialog');
    await dialog.locator('input[name=to]').fill('demo@example.test');
    const subject = 'Review ' + Date.now();
    await dialog.getByLabel('Subject').fill(subject);
    await dialog.getByLabel('Message').fill('Local browser check');
    await expect(dialog.getByText('Draft saved')).toBeVisible();
    await dialog.getByRole('button', { name: 'Send later' }).click();
    await dialog.locator('input[name=when]').fill('2099-01-04T08:00');
    await expect(dialog.getByLabel('Time zone')).toHaveValue('Asia/Colombo');
    await dialog.getByRole('button', { name: 'Schedule', exact: true }).click();
    await page.getByRole('button').filter({ hasText: subject }).click();
    await page.getByRole('button', { name: 'cancel', exact: true }).click();
    await expect(page.getByText(subject)).toHaveCount(0);
});
test('opens mail on a narrow viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page
        .getByRole('button')
        .filter({ hasText: 'Launch day photography' })
        .click();
    await expect(
        page.getByRole('button', { name: 'Reply', exact: true }),
    ).toBeVisible();
    await page.screenshot({ path: 'test-results/reader-mobile.png' });
    await page.getByRole('button', { name: 'Back to messages' }).click();
    await expect(page.getByText('Weekend cycling route')).toBeVisible();
});
