import {Editor, MarkdownView, Notice, Plugin} from 'obsidian';
import {DEFAULT_SETTINGS, MyPluginSettings, LanguagePartnerSettingTab} from "./settings";

export default class LanguagePartner extends Plugin {
	settings: MyPluginSettings;

	async onload() {
		await this.loadSettings();

		this.addSettingTab(new LanguagePartnerSettingTab(this.app, this));

		this.addCommand({
			id: 'lp-generate-vocabulary',
			name: 'Generate Vocabulary',
			editorCallback: (editor: Editor, view: MarkdownView) => {
				this.generateVocabulary(editor);
			}
		});

		this.addCommand({
			id: 'lp-check-writing',
			name: 'Check Writing',
			editorCallback: (editor: Editor, view: MarkdownView) => {
				this.checkWriting(editor);
			}
		});
	}

	onunload() {}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<MyPluginSettings>);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	private async generateVocabulary(editor: Editor): Promise<void> {
		const selection = editor.getSelection();
		if (!selection) {
			new Notice('Please select text first');
			return;
		}
		new Notice('Generate vocabulary: ' + selection.substring(0, 50) + '...');
	}

	private async checkWriting(editor: Editor): Promise<void> {
		const selection = editor.getSelection();
		if (!selection) {
			new Notice('Please select text first');
			return;
		}
		new Notice('Check writing: ' + selection.substring(0, 50) + '...');
	}
}