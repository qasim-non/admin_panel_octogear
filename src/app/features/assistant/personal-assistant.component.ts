import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { errorMessage } from '../../core/api-client';
import { LocaleService } from '../../core/locale.service';
import { PersonalAssistantApi } from './personal-assistant-api.service';

interface AssistantMessage {
    role: 'user' | 'assistant';
    content: string;
}

@Component({
    selector: 'app-personal-assistant',
    standalone: true,
    imports: [ReactiveFormsModule, ButtonModule],
    templateUrl: './personal-assistant.component.html',
    styleUrls: ['./personal-assistant.component.scss']
})
export class PersonalAssistantComponent {
    readonly locale = inject(LocaleService);
    private readonly api = inject(PersonalAssistantApi);

    readonly message = new FormControl('', { nonNullable: true, validators: [Validators.maxLength(4000)] });
    readonly messages = signal<AssistantMessage[]>([]);
    readonly sending = signal(false);
    readonly error = signal('');

    async send(): Promise<void> {
        const prompt = this.message.value.trim();
        if (!prompt || prompt.length > 4000 || this.sending()) return;

        this.sending.set(true);
        this.error.set('');
        try {
            const reply = await firstValueFrom(this.api.send(prompt));
            this.messages.update(current => [
                ...current,
                { role: 'user', content: prompt },
                { role: 'assistant', content: reply }
            ]);
            this.message.setValue('');
        } catch (error) {
            if (error instanceof HttpErrorResponse && error.status === 403) {
                this.error.set(this.locale.t('assistantDenied'));
            } else if (error instanceof HttpErrorResponse && error.status === 422) {
                this.error.set(this.locale.t('assistantInvalidMessage'));
            } else if (error instanceof HttpErrorResponse && error.status === 429) {
                this.error.set(this.locale.t('assistantRateLimited'));
            } else {
                this.error.set(errorMessage(error, this.locale));
            }
        } finally {
            this.sending.set(false);
        }
    }

    onKeydown(event: KeyboardEvent): void {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            void this.send();
        }
    }

    clear(): void {
        if (this.sending()) return;
        this.messages.set([]);
        this.error.set('');
    }
}
