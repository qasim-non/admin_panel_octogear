import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { errorMessage } from '../../core/api-client';
import { LocaleService } from '../../core/locale.service';
import { AiAssistantRecord, AiSystemPrompt, PersonalAssistantApi } from './personal-assistant-api.service';

@Component({
    selector: 'app-system-prompts',
    standalone: true,
    imports: [ReactiveFormsModule, ButtonModule],
    template: `
        <header class="page-heading">
            <div>
                <p class="eyebrow">{{ locale.language() === 'ar' ? 'إعدادات الذكاء الاصطناعي' : 'AI configuration' }}</p>
                <h1>{{ locale.language() === 'ar' ? 'مساعدو الذكاء الاصطناعي والتعليمات' : 'AI assistants & system prompts' }}</h1>
                <p>{{ locale.language() === 'ar' ? 'إدارة المساعدين وإصدارات تعليمات النظام وتفعيل الإصدار المطلوب.' : 'Manage assistants, prompt versions, and the active version for each assistant.' }}</p>
            </div>
        </header>

        @if (loading()) {
            <p role="status">{{ locale.language() === 'ar' ? 'جارٍ التحميل…' : 'Loading…' }}</p>
        }
        @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }

        <div class="surface-panel" style="padding: 1.25rem">
            @for (assistant of assistants(); track assistant.id) {
                <section style="margin-bottom: 2rem">
                    <h2>{{ assistant.name }}</h2>
                    <p>{{ assistant.description }}</p>
                    <div style="display:flex; flex-wrap:wrap; gap:.5rem; margin-bottom:1rem">
                        @for (prompt of assistant.prompts; track prompt.id) {
                            <button type="button" class="p-button p-button-outlined p-button-secondary"
                                [attr.aria-pressed]="selected()?.id === prompt.id"
                                (click)="selectPrompt(assistant.id, prompt)">
                                v{{ prompt.version }} {{ prompt.is_active ? '• Active' : '' }}
                            </button>
                        }
                    </div>
                    @if (selectedAssistantId() === assistant.id && selected()) {
                        <article class="surface-panel" style="padding:1rem">
                            <h3>System Prompt — v{{ selected()?.version }}</h3>
                            <pre style="white-space:pre-wrap; overflow-wrap:anywhere">{{ selected()?.content }}</pre>
                            @if (selected()?.latest_evaluation; as evaluation) {
                                <p>
                                    {{ locale.language() === 'ar' ? 'آخر تقييم' : 'Latest evaluation' }}:
                                    {{ evaluation.overall_score }}% ·
                                    {{ locale.language() === 'ar' ? 'اجتاز' : 'Passed' }}
                                    {{ evaluation.passed_cases }}/{{ evaluation.total_cases }}
                                </p>
                            }
                            @if (!selected()?.is_active) {
                                <p-button [label]="locale.language() === 'ar' ? 'تفعيل هذا الإصدار' : 'Activate this version'"
                                    icon="pi pi-check" [loading]="saving()" (onClick)="activate()" />
                            } @else {
                                <span>{{ locale.language() === 'ar' ? 'هذا هو الإصدار النشط' : 'This is the active version' }}</span>
                            }
                        </article>
                    }
                </section>
            } @empty {
                @if (!loading()) {
                    <p>{{ locale.language() === 'ar' ? 'لا يوجد مساعدون حتى الآن.' : 'No AI assistants have been configured yet.' }}</p>
                }
            }
        </div>

        <section class="surface-panel" style="padding:1.25rem; margin-top:1.25rem">
            <h2>{{ locale.language() === 'ar' ? 'إنشاء إصدار جديد' : 'Create a new prompt version' }}</h2>
            <p>{{ locale.language() === 'ar' ? 'الإصدار الجديد لن يصبح نشطًا تلقائيًا.' : 'A new version is saved as inactive until you explicitly activate it.' }}</p>
            <label for="prompt-content">{{ locale.language() === 'ar' ? 'محتوى System Prompt' : 'System prompt content' }}</label>
            <textarea id="prompt-content" [formControl]="content" rows="12" style="width:100%; margin:.75rem 0"></textarea>
            <p-button [label]="locale.language() === 'ar' ? 'حفظ إصدار جديد' : 'Save new version'"
                icon="pi pi-save" [loading]="saving()" [disabled]="!selectedAssistantId() || content.invalid"
                (onClick)="createVersion()" />
        </section>
        <section class="surface-panel" style="padding:1.25rem; margin-top:1.25rem">
            <h2>{{ locale.language() === 'ar' ? 'إنشاء مساعد جديد' : 'Create another AI assistant' }}</h2>
            <label for="new-assistant-name">{{ locale.language() === 'ar' ? 'اسم المساعد' : 'Assistant name' }}</label>
            <input id="new-assistant-name" [formControl]="newAssistantName" style="display:block;width:100%;margin:.5rem 0" />
            <label for="new-assistant-slug">Slug</label>
            <input id="new-assistant-slug" [formControl]="newAssistantSlug" placeholder="customer-assistant" style="display:block;width:100%;margin:.5rem 0" />
            <label for="new-assistant-description">{{ locale.language() === 'ar' ? 'الوصف' : 'Description' }}</label>
            <input id="new-assistant-description" [formControl]="newAssistantDescription" style="display:block;width:100%;margin:.5rem 0" />
            <label for="new-assistant-prompt">Initial System Prompt</label>
            <textarea id="new-assistant-prompt" [formControl]="newAssistantPrompt" rows="8" style="display:block;width:100%;margin:.5rem 0 1rem"></textarea>
            <p-button [label]="locale.language() === 'ar' ? 'إنشاء المساعد' : 'Create assistant'" icon="pi pi-plus"
                [loading]="saving()" [disabled]="saving() || newAssistantName.invalid || newAssistantSlug.invalid || newAssistantPrompt.invalid"
                (onClick)="createAssistant()" />
        </section>
    `
})
export class SystemPromptsComponent {
    readonly locale = inject(LocaleService);
    private readonly api = inject(PersonalAssistantApi);
    readonly assistants = signal<AiAssistantRecord[]>([]);
    readonly selected = signal<AiSystemPrompt | null>(null);
    readonly selectedAssistantId = signal<number | null>(null);
    readonly loading = signal(false);
    readonly saving = signal(false);
    readonly error = signal('');
    readonly content = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(20), Validators.maxLength(50000)] });
    readonly newAssistantSlug = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^[a-z0-9-]+$/), Validators.maxLength(100)] });
    readonly newAssistantName = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(150)] });
    readonly newAssistantDescription = new FormControl('', { nonNullable: true, validators: [Validators.maxLength(1000)] });
    readonly newAssistantPrompt = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(20), Validators.maxLength(50000)] });

    constructor() { void this.load(); }

    async load(): Promise<void> {
        this.loading.set(true);
        this.error.set('');
        try {
            this.assistants.set(await this.api.getAssistants());
        } catch (error) {
            this.error.set(errorMessage(error, this.locale));
        } finally {
            this.loading.set(false);
        }
    }

    selectPrompt(assistantId: number, prompt: AiSystemPrompt): void {
        this.selectedAssistantId.set(assistantId);
        this.selected.set(prompt);
        this.content.setValue(prompt.content);
    }

    async activate(): Promise<void> {
        const prompt = this.selected();
        if (!prompt || this.saving()) return;
        this.saving.set(true);
        this.error.set('');
        try {
            await this.api.activatePrompt(prompt.id);
            await this.load();
            const assistant = this.assistants().find(item => item.id === this.selectedAssistantId());
            this.selected.set(assistant?.prompts.find(item => item.id === prompt.id) ?? null);
        } catch (error) {
            this.error.set(errorMessage(error, this.locale));
        } finally {
            this.saving.set(false);
        }
    }

    async createAssistant(): Promise<void> {
        if (this.newAssistantName.invalid || this.newAssistantSlug.invalid || this.newAssistantPrompt.invalid || this.saving()) return;
        this.saving.set(true);
        this.error.set('');
        try {
            const assistant = await this.api.createAssistant({
                name: this.newAssistantName.value.trim(),
                slug: this.newAssistantSlug.value.trim(),
                description: this.newAssistantDescription.value.trim(),
                system_prompt: this.newAssistantPrompt.value
            });
            await this.load();
            this.selectedAssistantId.set(assistant.id);
            const prompt = assistant.prompts?.[0];
            if (prompt) this.selectPrompt(assistant.id, prompt);
            this.newAssistantName.reset('');
            this.newAssistantSlug.reset('');
            this.newAssistantDescription.reset('');
            this.newAssistantPrompt.reset('');
        } catch (error) {
            this.error.set(errorMessage(error, this.locale));
        } finally {
            this.saving.set(false);
        }
    }

    async createVersion(): Promise<void> {
        const assistantId = this.selectedAssistantId();
        if (!assistantId || this.content.invalid || this.saving()) return;
        this.saving.set(true);
        this.error.set('');
        try {
            const prompt = await this.api.createPrompt(assistantId, this.content.value);
            await this.load();
            this.selected.set(prompt);
        } catch (error) {
            this.error.set(errorMessage(error, this.locale));
        } finally {
            this.saving.set(false);
        }
    }
}
