import { Editor, MarkdownView, Notice, Plugin } from 'obsidian';
import { DEFAULT_SETTINGS, LanguagePartnerSettings, LanguagePartnerSettingTab } from "./settings";
import { AVAILABLE_PROVIDERS, Config } from './types';
import { CreateClient } from './services/LLM';
import { createVocabularyPrompt } from './services/LLM/prompts/generate';
import { createCheckPrompt } from './services/LLM/prompts/check';
import { createRewritePrompt } from './services/LLM/prompts/rewrite';
import { FeedbackModal } from './ui/feedback-modal';

type ProviderType = typeof AVAILABLE_PROVIDERS[number];

export default class LanguagePartner extends Plugin {
	settings: LanguagePartnerSettings;

	private getClient() {
		const { activeProvider } = this.settings;
		const providerSettings = this.settings[activeProvider];
		
		const config: Config = {
			provider: activeProvider,
			model: providerSettings.model,
			apiKey: providerSettings.apiKey,
			baseUrl: providerSettings.baseUrl,
			streaming: this.settings.streaming,
		};

		const client = CreateClient(config);
		if (!client) {
			throw new Error('Failed to create LLM client');
		}
		return client;
	}

	private parseWords(selection: string): string[] {
		return selection
			.split('\n')
			.map(line => line.replace(/^[-*]\s*/, '').trim())
			.filter(Boolean);
	}

	private async generateVocabulary(editor: Editor): Promise<void> {
		const selection = editor.getSelection();
		if (!selection) {
			new Notice('Please select text first');
			return;
		}

		const words = this.parseWords(selection);
		if (words.length === 0) {
			new Notice('No words found in selection');
			return;
		}

		new Notice(`Processing ${words.length} words...`);

		try {
			const client = this.getClient();
			const messages = createVocabularyPrompt(words, this.settings.targetLanguage);

			if (this.settings.streaming) {
				const modal = new FeedbackModal(this.app, '', editor, 'generate');
				modal.open();
				
				await client.chat(messages, (chunk) => {
					modal.appendChunk(chunk);
				});
				
				await modal.finishStreaming();
			} else {
				const response = await client.chat(messages);
				new FeedbackModal(this.app, response.content, editor, 'generate').open();
			}
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			new Notice(`Error: ${message}`);
		}
	}

	private async checkWriting(editor: Editor): Promise<void> {
		const selection = editor.getSelection();
		if (!selection) {
			new Notice('Please select text first');
			return;
		}

		new Notice('Analyzing text...');

		try {
			const client = this.getClient();
			const messages = createCheckPrompt(selection, this.settings.targetLanguage);

			if (this.settings.streaming) {
				const modal = new FeedbackModal(this.app, '', editor, 'check');
				modal.open();
				
				await client.chat(messages, (chunk) => {
					modal.appendChunk(chunk);
				});
				
				await modal.finishStreaming();
			} else {
				const response = await client.chat(messages);
				new FeedbackModal(this.app, response.content, editor, 'check').open();
			}
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			new Notice(`Error: ${message}`);
		}
	}

	private async rewriteText(editor: Editor): Promise<void> {
		const selection = editor.getSelection();
		if (!selection) {
			new Notice('Please select text first');
			return;
		}

		new Notice('Generating alternatives...');

		try {
			const client = this.getClient();
			const messages = createRewritePrompt(selection, this.settings.targetLanguage);

			if (this.settings.streaming) {
				const modal = new FeedbackModal(this.app, '', editor, 'rewrite');
				modal.open();
				
				await client.chat(messages, (chunk) => {
					modal.appendChunk(chunk);
				});
				
				await modal.finishStreaming();
			} else {
				const response = await client.chat(messages);
				new FeedbackModal(this.app, response.content, editor, 'rewrite').open();
			}
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			new Notice(`Error: ${message}`);
		}
	}

	async onload() {
		await this.loadSettings();
		this.addSettingTab(new LanguagePartnerSettingTab(this.app, this));

		this.addCommand({
			id: 'lp-generate-vocabulary',
			name: 'Generate Vocabulary',
			editorCallback: (editor, _view) => this.generateVocabulary(editor),
		});

		this.addCommand({
			id: 'lp-check-writing',
			name: 'Check Writing',
			editorCallback: (editor, _view) => this.checkWriting(editor),
		});

		this.addCommand({
			id: 'lp-rewrite-text',
			name: 'Rewrite (How Can I Write)',
			editorCallback: (editor, _view) => this.rewriteText(editor),
		});
	}

	onunload() {}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<LanguagePartnerSettings>);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
