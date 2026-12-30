import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { errorMessage } from '../../core/api-client';
import { LocaleService } from '../../core/locale.service';
import { AssistantToolActivity, AssistantToolCapability, PersonalAssistantApi } from './personal-assistant-api.service';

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
    readonly capabilities = signal<AssistantToolCapability[]>([]);
    readonly toolActivity = signal<AssistantToolActivity | null>(null);
    readonly sending = signal(false);
    readonly error = signal('');

    constructor() {
        void this.loadCapabilities();
    }

    async loadCapabilities(): Promise<void> {
        try {
            this.capabilities.set(await this.api.getCapabilities());
        } catch {
            // Capability hints are optional; Laravel still enforces every tool call.
            this.capabilities.set([]);
        }
    }

    toolLabel(name: string): string {
        const arabic = this.locale.language() === 'ar';
        if (name === 'get_order_details') return arabic ? 'عرض تفاصيل الطلب' : 'View order details';
        if (name === 'get_today_sales_statistics') return arabic ? 'إحصائيات مبيعات اليوم' : "Today's sales statistics";
        return name;
    }

    toolDescription(name: string): string {
        const arabic = this.locale.language() === 'ar';
        if (name === 'get_order_details') return arabic
            ? 'يمكنك سؤال المساعد عن طلب محدد إذا كانت صلاحية عرض الطلبات متاحة لحسابك.'
            : 'Ask about a specific order when your account has permission to view orders.';
        if (name === 'get_today_sales_statistics') return arabic
            ? 'يمكنك طلب عدد المدفوعات المكتملة وإجمالي مبيعات اليوم إذا كان حسابك يملك صلاحية لوحة المعلومات.'
            : 'Ask for today’s paid-payment count and sales total when your account can view the dashboard.';
        return '';
    }

    async send(): Promise<void> {
        const prompt = this.message.value.trim();
        if (!prompt || prompt.length > 4000 || this.sending()) return;

        this.sending.set(true);
        this.error.set('');
        this.messages.update(current => [
            ...current,
            { role: 'user', content: prompt },
            { role: 'assistant', content: '' }
        ]);
        this.message.setValue('');

        try {
            await this.api.send(prompt, chunk => {
                this.toolActivity.set(null);
                this.messages.update(current => {
                    const updated = [...current];
                    const last = updated[updated.length - 1];
                    if (last?.role === 'assistant') {
                        updated[updated.length - 1] = { ...last, content: last.content + chunk };
                    }
                    return updated;
                });
            }, undefined, activity => this.toolActivity.set(activity));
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
        this.toolActivity.set(null);
        this.error.set('');
    }
}
