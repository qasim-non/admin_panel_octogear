import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AppSettings } from '../../core/app-settings';
import { LocaleService } from '../../core/locale.service';
import { SessionService } from '../../core/session.service';

export interface AssistantToolCapability { name: string; description: string; }
export interface AssistantToolActivity { name: string; status: 'running' | 'completed'; }

@Injectable({ providedIn: 'root' })
export class PersonalAssistantApi {
    private readonly settings = inject(AppSettings);
    private readonly locale = inject(LocaleService);
    private readonly session = inject(SessionService);

    async getCapabilities(): Promise<AssistantToolCapability[]> {
        const baseUrl = this.settings.apiBaseUrl();
        const token = this.session.token();

        if (!baseUrl || !token) {
            throw new Error('An authenticated session is required');
        }

        const response = await fetch(`${baseUrl}/admin/ai/capabilities`, {
            method: 'GET',
            headers: {
                Accept: 'application/json',
                'Accept-Language': this.locale.language(),
                Authorization: `Bearer ${token}`
            },
            cache: 'no-store'
        });

        if (!response.ok) {
            const body = await response.json().catch(() => null);
            if (response.status === 401) this.session.expire(token);
            throw new HttpErrorResponse({
                status: response.status,
                statusText: response.statusText,
                url: response.url,
                error: body
            });
        }

        const body = await response.json() as { data?: { tools?: AssistantToolCapability[] } };
        return Array.isArray(body.data?.tools) ? body.data.tools : [];
    }

    async send(
        message: string,
        onChunk: (chunk: string) => void,
        signal?: AbortSignal,
        onTool?: (activity: AssistantToolActivity) => void
    ): Promise<void> {
        const baseUrl = this.settings.apiBaseUrl();
        const token = this.session.token();

        if (!baseUrl || !token) {
            throw new Error('An authenticated session is required');
        }

        const response = await fetch(`${baseUrl}/admin/ai/chat`, {
            method: 'POST',
            headers: {
                Accept: 'text/event-stream',
                'Content-Type': 'application/json',
                'Accept-Language': this.locale.language(),
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ message }),
            cache: 'no-store',
            signal
        });

        if (!response.ok) {
            const body = await response.json().catch(() => null);
            if (response.status === 401) this.session.expire(token);
            throw new HttpErrorResponse({
                status: response.status,
                statusText: response.statusText,
                url: response.url,
                error: body
            });
        }

        if (!response.headers.get('content-type')?.includes('text/event-stream') || !response.body) {
            throw new Error('The assistant endpoint did not return a valid event stream');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let completed = false;

        const handleFrame = (frame: string): void => {
            let event = 'message';
            const data: string[] = [];

            for (const line of frame.split('\n')) {
                if (line.startsWith('event:')) event = line.slice(6).trim();
                if (line.startsWith('data:')) data.push(line.slice(5).replace(/^ /, ''));
            }

            if (!data.length) return;
            const payload = data.join('\n');

            if (event === 'done' || payload === '[DONE]') {
                completed = true;
                return;
            }

            let parsed: { delta?: unknown; message?: unknown; name?: unknown; status?: unknown };
            try {
                parsed = JSON.parse(payload) as { delta?: unknown; message?: unknown; name?: unknown; status?: unknown };
            } catch {
                throw new Error('The assistant sent an invalid stream event');
            }

            if (event === 'tool') {
                if (typeof parsed.name === 'string' && (parsed.status === 'running' || parsed.status === 'completed')) {
                    onTool?.({ name: parsed.name, status: parsed.status });
                }
                return;
            }

            if (event === 'error') {
                throw new Error(typeof parsed.message === 'string' ? parsed.message : 'The assistant stream failed');
            }

            if (typeof parsed.delta === 'string' && parsed.delta.length) onChunk(parsed.delta);
        };

        try {
            while (!completed) {
                const { value, done } = await reader.read();
                buffer += decoder.decode(value, { stream: !done });
                const trailingCarriageReturn = !done && buffer.endsWith('\r');
                let pending = buffer.replace(/\r\n/g, '\n');
                if (trailingCarriageReturn) pending = pending.slice(0, -1);

                let boundary = pending.indexOf('\n\n');
                while (boundary !== -1) {
                    handleFrame(pending.slice(0, boundary));
                    pending = pending.slice(boundary + 2);
                    if (completed) break;
                    boundary = pending.indexOf('\n\n');
                }

                buffer = pending + (trailingCarriageReturn ? '\r' : '');

                if (done) {
                    if (buffer.trim()) handleFrame(buffer);
                    break;
                }
            }

            if (!completed) throw new Error('The assistant stream ended unexpectedly');
        } finally {
            if (!completed) await reader.cancel().catch(() => undefined);
            reader.releaseLock();
        }
    }
}
