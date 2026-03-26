import { App, PluginSettingTab, Setting } from "obsidian";
import LanguagePartner from "./main";
import { AvailableProviders, AVAILABLE_PROVIDERS } from "types";
export type TargetLanguage = 'en' | 'es' | 'ru' | 'zh' | 'ja' | 'de';
export type ProviderType = typeof AVAILABLE_PROVIDERS[number];

export interface ProviderConfig {
	baseUrl?: string;
	apiKey?: string;
	model: string;
}


export interface LanguagePartnerSettings {
	activeProvider: AvailableProviders;
	openai: ProviderConfig;
	gemini: ProviderConfig;
	anthropic: ProviderConfig;
	ollama: ProviderConfig;
	minimax: ProviderConfig;
	qwen: ProviderConfig;
	targetLanguage: TargetLanguage;
	showModalAfterGenerate: boolean;
	autoInsertFeedback: boolean;
	streaming: boolean;
}

export const DEFAULT_SETTINGS: LanguagePartnerSettings = {
	activeProvider: 'openai',
	openai: { apiKey: '', model: 'gpt-5.4-nano' },
	gemini: { apiKey: '', model: 'gemini-3.1-flash-lite-preview' },
	anthropic: { apiKey: '', model: 'claude-sonnet-4-6' },
	ollama: { baseUrl: 'http://localhost:11434', model: 'llama3.2:1b' },
	minimax: { baseUrl: 'https://api.minimax.io/anthropic', apiKey: '', model: 'MiniMax-M2.7-highspeed' },
	qwen: { apiKey: '', model: 'qwen-turbo' },
	targetLanguage: 'en',
	showModalAfterGenerate: true,
	autoInsertFeedback: false,
	streaming: false,
};

export class LanguagePartnerSettingTab extends PluginSettingTab {
	plugin: LanguagePartner;

	constructor(app: App, plugin: LanguagePartner) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		this.addProviderSection();
		this.addLanguageSection();
		this.addBehaviorSection();
	}

	private addProviderSection(): void {
		const header = document.createElement('h3');
		header.textContent = 'Provider configuration';
		header.addClass('lp-settings-section');
		this.containerEl.appendChild(header);

		new Setting(this.containerEl)
			.setName('Active provider')
			// eslint-disable-next-line obsidianmd/ui/sentence-case
			.setDesc('Select the LLM provider to use')
			.addDropdown(drop => {
				// eslint-disable-next-line obsidianmd/ui/sentence-case
				drop.addOption('openai', 'OpenAI');
				drop.addOption('gemini', 'Gemini');
				drop.addOption('anthropic', 'Anthropic');
				drop.addOption('ollama', 'Ollama');
				// eslint-disable-next-line obsidianmd/ui/sentence-case
				drop.addOption('minimax', 'MiniMax');
				drop.setValue(this.plugin.settings.activeProvider);
				drop.onChange(async (value) => {
					this.plugin.settings.activeProvider = value as ProviderType;
					await this.plugin.saveSettings();
				});
			});

		this.addApiKeyField('openai', 'OpenAI API key', 'sk-...');
		this.addApiKeyField('gemini', 'Gemini API key', '...');
		this.addApiKeyField('anthropic', 'Anthropic API key', 'sk-ant-...');
		this.addApiKeyField('minimax', 'MiniMax API key', '...');
		this.addApiKeyField('qwen', 'Qwen API key', '...');

		new Setting(this.containerEl)
			.setName('Ollama base URL')
			// eslint-disable-next-line obsidianmd/ui/sentence-case
			.setDesc('Local Ollama server URL')
			.addText(text => text
				// eslint-disable-next-line obsidianmd/ui/sentence-case
				.setPlaceholder('http://localhost:11434')
				.setValue(this.plugin.settings.ollama.baseUrl || '')
				.onChange(async (value) => {
					this.plugin.settings.ollama.baseUrl = value;
					await this.plugin.saveSettings();
				}));

		this.addModelField('openai', 'OpenAI model');
		this.addModelField('gemini', 'Gemini model');
		this.addModelField('anthropic', 'Anthropic model');
		this.addModelField('ollama', 'Ollama model');
		this.addModelField('minimax', 'MiniMax model');
		this.addModelField('qwen', 'Qwen model');
	}

	private addApiKeyField(provider: ProviderType, name: string, placeholder: string): void {
		const config = this.plugin.settings[provider];
		const apiKey = provider === 'ollama' ? '' : (config).apiKey || '';

		new Setting(this.containerEl)
			.setName(name)
			.setDesc(`API key for ${name.toLowerCase()}`)
			.addText(text => text
				.setPlaceholder(placeholder)
				.setValue(apiKey)
				.onChange(async (value) => {
					(config).apiKey = value;
					await this.plugin.saveSettings();
				})
				.inputEl.addClass('lp-input-full'));
	}

	private addModelField(provider: ProviderType, name: string): void {
		new Setting(this.containerEl)
			.setName(`${name} model`)
			.setDesc(`Model to use for ${name.toLowerCase()}`)
			.addText(text => {
				const config = provider === 'ollama'
					? this.plugin.settings.ollama
					: this.plugin.settings[provider as keyof LanguagePartnerSettings] as ProviderConfig;
				text.setPlaceholder(config?.model || '');
				text.setValue(config?.model || '');
				text.onChange(async (value) => {
					if (provider === 'ollama') {
						this.plugin.settings.ollama.model = value;
					} else {
						(this.plugin.settings[provider as keyof LanguagePartnerSettings] as ProviderConfig).model = value;
					}
					await this.plugin.saveSettings();
				});
			});
	}

	private addLanguageSection(): void {
		const header = document.createElement('h3');
		header.textContent = 'Language settings';
		header.addClass('lp-settings-section');
		this.containerEl.appendChild(header);

		new Setting(this.containerEl)
			.setName('Target language')
			.setDesc('Language you are learning')
			.addDropdown(drop => {
				drop.addOption('en', 'English');
				drop.addOption('es', 'Spanish');
				drop.addOption('ru', 'Russian');
				drop.addOption('zh', 'Chinese');
				drop.addOption('ja', 'Japanese');
				drop.addOption('de', 'German');
				drop.setValue(this.plugin.settings.targetLanguage);
				drop.onChange(async (value) => {
					this.plugin.settings.targetLanguage = value as TargetLanguage;
					await this.plugin.saveSettings();
				});
			});
	}

	private addBehaviorSection(): void {
		const header = document.createElement('h3');
		header.textContent = 'Behavior';
		header.addClass('lp-settings-section');
		this.containerEl.appendChild(header);

		new Setting(this.containerEl)
			.setName('Show modal after generate')
			.setDesc('Display results in a modal after generating vocabulary')
			.addToggle(toggle => {
				toggle.setValue(this.plugin.settings.showModalAfterGenerate);
				toggle.onChange(async (value) => {
					this.plugin.settings.showModalAfterGenerate = value;
					await this.plugin.saveSettings();
				});
			});

		new Setting(this.containerEl)
			.setName('Auto insert feedback')
			.setDesc('Automatically insert feedback at the end of the note')
			.addToggle(toggle => {
				toggle.setValue(this.plugin.settings.autoInsertFeedback);
				toggle.onChange(async (value) => {
					this.plugin.settings.autoInsertFeedback = value;
					await this.plugin.saveSettings();
				});
			});

		new Setting(this.containerEl)
			.setName('Streaming response')
			.setDesc('Show response as it generates (recommended for local models)')
			.addToggle(toggle => {
				toggle.setValue(this.plugin.settings.streaming);
				toggle.onChange(async (value) => {
					this.plugin.settings.streaming = value;
					await this.plugin.saveSettings();
				});
			});
	}
}
