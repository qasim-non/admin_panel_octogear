import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';
import { ApiClient } from './api-client';
import { AppSettings } from './app-settings';

export interface SessionCredentials {
    token: string;
    expires_in: number;
    access_expires_at: string;
    session_id: string;
    session_expires_at: string;
}

/** Access stays in memory; the browser alone owns the HttpOnly refresh cookie. */
@Injectable({ providedIn: 'root' })
export class SessionCredentialsService {
    static readonly markerKey = 'octogear.admin.session';
    private readonly api = inject(ApiClient);
    private readonly settings = inject(AppSettings);
    private access: string | null = null;
    private expires = 0;
    private generation = 0;
    private refreshing?: Promise<string>;
    private pendingId?: string;
    readonly key = signal<string | null>(null);

    token(): string | null { return this.access; }

    saved(): boolean {
        try {
            sessionStorage.removeItem(SessionCredentialsService.markerKey); // Retire old persisted bearers.
            const saved = JSON.parse(localStorage.getItem(SessionCredentialsService.markerKey) ?? 'null');
            if (saved?.apiBaseUrl === this.settings.apiBaseUrl() && typeof saved.sessionId === 'string') return true;
            localStorage.removeItem(SessionCredentialsService.markerKey);
        } catch {
            try { localStorage.removeItem(SessionCredentialsService.markerKey); } catch { /* Storage denial permits in-memory sign-in. */ }
        }
        return false;
    }

    accept(data: SessionCredentials): void {
        if (!data || typeof data.token !== 'string' || !data.token ||
            !Number.isFinite(data.expires_in) || data.expires_in <= 0 ||
            !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(data.session_id) ||
            !Number.isFinite(Date.parse(data.session_expires_at)) || !Number.isFinite(Date.parse(data.access_expires_at))) {
            throw new Error('Invalid authentication response');
        }
        this.access = data.token;
        this.expires = Date.now() + data.expires_in * 1000;
        this.key.set(data.session_id);
        try {
            localStorage.setItem(SessionCredentialsService.markerKey, JSON.stringify({ apiBaseUrl: this.settings.apiBaseUrl(), sessionId: data.session_id }));
        } catch { /* Cookie and memory remain usable when preference storage is denied. */ }
    }

    async validToken(): Promise<string | null> {
        if (!this.access) return null;
        return Date.now() < this.expires - 30000 ? this.access : this.refresh();
    }

    refresh(rejectedToken?: string): Promise<string> {
        if (rejectedToken && this.access && rejectedToken !== this.access) return Promise.resolve(this.access);
        if (this.refreshing) return this.refreshing;
        const generation = this.generation;
        const expectedSession = this.key();
        const request = this.exclusive(async () => {
            if (generation !== this.generation) throw this.ended();
            const receiptKey = `octogear.admin.refresh-request:${this.settings.apiBaseUrl()}`;
            try { this.pendingId ??= sessionStorage.getItem(receiptKey) ?? undefined; } catch { /* Optional receipt recovery. */ }
            this.pendingId ??= crypto.randomUUID();
            try { sessionStorage.setItem(receiptKey, this.pendingId); } catch { /* Keep it in memory. */ }
            try {
                const result = await firstValueFrom(this.api.post<SessionCredentials>('auth/admin/refresh', { request_id: this.pendingId }).pipe(timeout(20000)));
                if (generation !== this.generation) throw this.ended();
                if (!result.success || (expectedSession && result.data?.session_id !== expectedSession)) throw this.ended();
                this.accept(result.data);
                this.pendingId = undefined;
                try { sessionStorage.removeItem(receiptKey); } catch { /* No credential is stored here. */ }
                return result.data.token;
            } catch (error) {
                if (error instanceof HttpErrorResponse && [400, 401, 403, 422].includes(error.status)) {
                    this.pendingId = undefined;
                    try { sessionStorage.removeItem(receiptKey); } catch { /* Optional storage. */ }
                }
                throw error;
            }
        });
        this.refreshing = request;
        void request.finally(() => { if (this.refreshing === request) this.refreshing = undefined; }).catch(() => {});
        return request;
    }

    /** Serializes cookie changes across tabs as well as inside this page. */
    async exclusive<T>(work: () => Promise<T>): Promise<T> {
        return navigator.locks ? await navigator.locks.request(`octogear-auth:${this.settings.apiBaseUrl()}`, work) : await work();
    }

    clear(forget = true): void {
        ++this.generation;
        this.access = null; this.expires = 0; this.key.set(null); this.pendingId = undefined; this.refreshing = undefined;
        try {
            sessionStorage.removeItem(`octogear.admin.refresh-request:${this.settings.apiBaseUrl()}`);
            sessionStorage.removeItem(SessionCredentialsService.markerKey);
            if (forget) localStorage.removeItem(SessionCredentialsService.markerKey);
        } catch { /* Revocation never depends on preference storage. */ }
    }

    private ended(): HttpErrorResponse { return new HttpErrorResponse({ status: 401, statusText: 'Session ended' }); }
}
