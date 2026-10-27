import { test as base } from '@playwright/test';
export { expect } from '@playwright/test';
export type { Page, Route, WebSocketRoute } from '@playwright/test';

export const testSessionId = '11111111-1111-4111-8111-111111111111';
export function sessionData(token: string, expires = 600) {
    return { token, token_type: 'Bearer', expires_in: expires, access_expires_at: new Date(Date.now() + expires * 1000).toISOString(),
        session_id: testSessionId, session_expires_at: new Date(Date.now() + 14 * 86400000).toISOString() };
}

// Never let a hosted app-config.json send browser regression traffic to retained data.
export const test = base.extend({ page: async ({ page }, use) => {
    await page.route('**/app-config.json', route => route.fulfill({ json: { apiBaseUrl: 'http://127.0.0.1:8000/api' } }));
    await use(page);
} });
export const allPermissions = ['dashboard.view', 'users.view', 'users.manage', 'stores.view', 'stores.manage', 'requests.view', 'requests.manage', 'orders.view', 'orders.manage', 'payments.view', 'payments.manage', 'support.access', 'catalog.view', 'catalog.manage', 'admins.view', 'admins.manage'];
