import { test, expect, Page } from './fixtures';

const profile = { employee_id: 1, permissions: ['dashboard.view'], name: 'Test Administrator', email: 'admin@example.test', assigned_role: 'admin', status: 'active' };
const envelope = (data: unknown) => ({ success: true, message: 'OK', data });

async function login(page: Page) {
    await page.route('http://127.0.0.1:8000/api/**', async route => {
        if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204 });
        const path = new URL(route.request().url()).pathname;
        if (path.endsWith('/auth/admin/login')) return route.fulfill({ json: envelope({ token: 'assistant-test-token' }) });
        if (path.endsWith('/admin/profile')) return route.fulfill({ json: envelope(profile) });
        if (path.endsWith('/admin/ai/chat')) {
            expect(route.request().headers()['authorization']).toBe('Bearer assistant-test-token');
            expect(route.request().headers()['accept']).toContain('text/event-stream');
            expect(route.request().postDataJSON()).toEqual({ message: 'Summarize today’s work' });
            return route.fulfill({
                status: 200,
                headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache' },
                body: 'event: message\\ndata: {"delta":"Here is "}\\n\\nevent: message\\ndata: {"delta":"your summary."}\\n\\nevent: done\\ndata: [DONE]\\n\\n'
            });
        }
        return route.abort();
    });

    await page.goto('/login');
    await page.getByLabel('Email address', { exact: true }).fill('admin@example.test');
    await page.getByLabel('Password', { exact: true }).fill('password');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
}

test('personal assistant progressively renders authenticated SSE chunks', async ({ page }) => {
    await login(page);
    await page.getByRole('link', { name: 'Personal assistant', exact: true }).click();
    await expect(page).toHaveURL('/assistant');
    await page.getByLabel('Your message', { exact: true }).fill('Summarize today’s work');
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(page.getByText('Summarize today’s work')).toBeVisible();
    await expect(page.getByText('Here is your summary.', { exact: true })).toBeVisible();
});
