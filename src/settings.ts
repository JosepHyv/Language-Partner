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
		header.textContent = 'Provider Configuration';
		header.style.marginTop = '24px';
		this.containerEl.appendChild(header);

		new Setting(this.containerEl)
			.setName('Active Provider')
			.setDesc('Select the LLM provider to use')
			.addDropdown(drop => {
				drop.addOption('openai', 'OpenAI');
				drop.addOption('gemini', 'Google Gemini');
				drop.addOption('anthropic', 'Anthropic (Claude)');
				drop.addOption('ollama', 'Ollama (Local)');
				drop.addOption('minimax', 'MiniMax');
				drop.setValue(this.plugin.settings.activeProvider);
				drop.onChange(async (value) => {
					this.plugin.settings.activeProvider = value as ProviderType;
					await this.plugin.saveSettings();
				});
			});

		this.addApiKeyField('openai', 'OpenAI API Key', 'sk-...');
		this.addApiKeyField('gemini', 'Gemini API Key', 'AIza...');
		this.addApiKeyField('anthropic', 'Anthropic API Key', 'sk-ant-...');
		this.addApiKeyField('minimax', 'MiniMax API Key', '...');
		this.addApiKeyField('qwen', 'Qwen API Key', '...');

		new Setting(this.containerEl)
			.setName('Ollama Base URL')
			.setDesc('Local Ollama server URL')
			.addText(text => text
				.setPlaceholder('http://localhost:11434')
				.setValue(this.plugin.settings.ollama.baseUrl || '')
				.onChange(async (value) => {
					this.plugin.settings.ollama.baseUrl = value;
					await this.plugin.saveSettings();
				}));

		this.addModelField('openai', 'OpenAI Model');
		this.addModelField('gemini', 'Gemini Model');
		this.addModelField('anthropic', 'Anthropic Model');
		this.addModelField('ollama', 'Ollama Model');
		this.addModelField('minimax', 'MiniMax Model');
		this.addModelField('qwen', 'Qwen Model');
	}

	private addApiKeyField(provider: ProviderType, name: string, placeholder: string): void {
		const config = this.plugin.settings[provider];
		const apiKey = provider === 'ollama' ? '' : (config as ProviderConfig).apiKey || '';

		new Setting(this.containerEl)
			.setName(name)
			.setDesc(`API key for ${name}`)
			.addText(text => text
				.setPlaceholder(placeholder)
				.setValue(apiKey)
				.onChange(async (value) => {
					(config as ProviderConfig).apiKey = value;
					await this.plugin.saveSettings();
				})
				.inputEl.style.width = '100%');
	}

	private addModelField(provider: ProviderType, name: string): void {
		new Setting(this.containerEl)
			.setName(`${name} Model`)
			.setDesc(`Model to use for ${name}`)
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
		header.textContent = 'Language Settings';
		header.style.marginTop = '24px';
		this.containerEl.appendChild(header);

		new Setting(this.containerEl)
			.setName('Target Language')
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
		header.style.marginTop = '24px';
		this.containerEl.appendChild(header);

		new Setting(this.containerEl)
			.setName('Show Modal After Generate')
			.setDesc('Display results in a modal after generating vocabulary')
			.addToggle(toggle => {
				toggle.setValue(this.plugin.settings.showModalAfterGenerate);
				toggle.onChange(async (value) => {
					this.plugin.settings.showModalAfterGenerate = value;
					await this.plugin.saveSettings();
				});
			});

		new Setting(this.containerEl)
			.setName('Auto Insert Feedback')
			.setDesc('Automatically insert feedback at the end of the note')
			.addToggle(toggle => {
				toggle.setValue(this.plugin.settings.autoInsertFeedback);
				toggle.onChange(async (value) => {
					this.plugin.settings.autoInsertFeedback = value;
					await this.plugin.saveSettings();
				});
			});

		new Setting(this.containerEl)
			.setName('Streaming Response')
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
