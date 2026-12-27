import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { ApiClient } from '../../core/api-client';

@Injectable({ providedIn: 'root' })
export class PersonalAssistantApi {
    private readonly api = inject(ApiClient);

    send(message: string) {
        return this.api.post<{ reply: string }>('admin/ai/chat', { message }).pipe(map(response => {
            if (!response.success || typeof response.data?.reply !== 'string' || !response.data.reply.trim()) {
                throw new Error('Invalid personal assistant response');
            }
            return response.data.reply;
        }));
    }
}
