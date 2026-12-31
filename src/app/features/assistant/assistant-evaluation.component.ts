import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { errorMessage } from '../../core/api-client';
import { LocaleService } from '../../core/locale.service';
import { AiAssistantRecord, AiEvaluationResult, AiSystemPrompt, PersonalAssistantApi } from './personal-assistant-api.service';

@Component({
    selector: 'app-assistant-evaluation',
    standalone: true,
    imports: [ReactiveFormsModule, ButtonModule],
    templateUrl: './assistant-evaluation.component.html'
})
export class AssistantEvaluationComponent {
    readonly locale = inject(LocaleService);
    private readonly api = inject(PersonalAssistantApi);
    readonly assistants = signal<AiAssistantRecord[]>([]);
    readonly evaluations = signal<AiEvaluationResult[]>([]);
    readonly assistantId = signal<number | null>(null);
    readonly promptId = signal<number | null>(null);
    readonly result = signal<AiEvaluationResult | null>(null);
    readonly running = signal(false);
    readonly error = signal('');
    readonly content = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(20), Validators.maxLength(50000)] });

    selectedAssistant(): AiAssistantRecord | undefined {
        return this.assistants().find(item => item.id === this.assistantId());
    }

    constructor() { void this.load(); }

    async load(): Promise<void> {
        try {
            const [assistants, evaluations] = await Promise.all([
                this.api.getAssistants(),
                this.api.getEvaluations()
            ]);
            this.assistants.set(assistants);
            this.evaluations.set(evaluations);
            if (!this.result() && evaluations.length) this.result.set(evaluations[0]);

            const assistant = assistants.find(item => item.id === this.assistantId()) ?? assistants[0];
            if (assistant) {
                this.assistantId.set(assistant.id);
                const prompt = assistant.prompts.find(item => item.is_active) ?? assistant.prompts[0];
                if (prompt && !this.promptId()) this.selectPrompt(prompt);
            }
        } catch (error) {
            this.error.set(errorMessage(error, this.locale));
        }
    }

    changeAssistant(value: string): void {
        const assistant = this.assistants().find(item => item.id === Number(value));
        this.assistantId.set(assistant?.id ?? null);
        const prompt = assistant?.prompts.find(item => item.is_active) ?? assistant?.prompts[0];
        if (prompt) this.selectPrompt(prompt);
        else {
            this.promptId.set(null);
            this.content.setValue('');
        }
    }

    changePrompt(value: string): void {
        const prompt = this.selectedAssistant()?.prompts.find(item => item.id === Number(value));
        if (prompt) this.selectPrompt(prompt);
    }

    selectEvaluation(evaluation: AiEvaluationResult): void {
        this.result.set(evaluation);
    }

    private selectPrompt(prompt: AiSystemPrompt): void {
        this.promptId.set(prompt.id);
        this.content.setValue(prompt.content);
    }

    async run(): Promise<void> {
        const assistantId = this.assistantId();
        const promptId = this.promptId();
        const prompt = this.selectedAssistant()?.prompts.find(item => item.id === promptId);
        if (!assistantId || !promptId || !prompt || this.content.invalid || this.running()) return;

        this.running.set(true);
        this.error.set('');
        try {
            const input = this.content.value === prompt.content
                ? { assistant_id: assistantId, system_prompt_id: promptId }
                : { assistant_id: assistantId, system_prompt: this.content.value };
            const response = await this.api.runEvaluation(input);
            this.result.set(response.evaluation);
            await this.load();
            this.promptId.set(response.prompt.id);
            const savedPrompt = this.selectedAssistant()?.prompts.find(item => item.id === response.prompt.id);
            if (savedPrompt) this.content.setValue(savedPrompt.content);
        } catch (error) {
            this.error.set(errorMessage(error, this.locale));
        } finally {
            this.running.set(false);
        }
    }
}
