import { App, Component, Editor, MarkdownRenderer, Modal } from 'obsidian';

type CommandType = 'generate' | 'check' | 'rewrite';

export class FeedbackModal extends Modal {
	private content: string;
	private editor: Editor;
	private command: CommandType;
	private component: Component;
	private contentDiv: HTMLElement | null = null;

	constructor(
		app: App,
		content: string,
		editor: Editor,
		command: CommandType
	) {
		super(app);
		this.content = content;
		this.editor = editor;
		this.command = command;
		this.component = new Component();
	}

	async onOpen() {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.addClass('lp-modal-content-inner');

		const titles: Record<string, string> = {
			generate: 'Vocabulary generated',
			check: 'Writing feedback',
			rewrite: 'Rewrite suggestions',
		};

		const header = contentEl.createEl('h2');
		header.textContent = titles[this.command] || 'Result';
		header.addClass('lp-modal-header');

		this.component.load();

		this.contentDiv = contentEl.createDiv();
		this.contentDiv.addClass('lp-modal-content');

		this.showLoading();

		const buttonRow = contentEl.createDiv();
		buttonRow.addClass('lp-button-row');

		this.createButton(buttonRow, 'Insert at end', () => this.insertAtEnd());
		this.createButton(buttonRow, 'Replace', () => this.replaceSelection());
		this.createButton(buttonRow, 'Copy', () => this.copyToClipboard());
	}

	onClose() {
		this.component.unload();
		const { contentEl } = this;
		contentEl.empty();
	}

	showLoading(): void {
		if (this.contentDiv) {
			this.contentDiv.empty();
			this.contentDiv.addClass('lp-loading');

			const spinnerContainer = this.contentDiv.createDiv();
			spinnerContainer.addClass('lp-spinner-container');

			const spinner = spinnerContainer.createDiv();
			spinner.addClass('lp-spinner');

			const loadingText = this.contentDiv.createDiv();
			loadingText.addClass('lp-loading-text');
			loadingText.textContent = 'Processing...';
		}
	}

	async showContent(content: string): Promise<void> {
		this.content = content;

		if (this.contentDiv) {
			this.contentDiv.removeClass('lp-loading');
			this.contentDiv.empty();

			await MarkdownRenderer.render(
				this.app,
				content || '',
				this.contentDiv,
				'',
				this.component
			);
		}
	}

	private createButton(parent: HTMLElement, text: string, onClick: () => void): void {
		const btn = parent.createEl('button');
		btn.textContent = text;
		btn.addClass('lp-button');
		btn.onclick = (): void => onClick();
	}

	private insertAtEnd(): void {
		const cursor = this.editor.getCursor();
		this.editor.replaceRange('\n\n' + this.content, cursor);
		this.close();
	}

	private replaceSelection(): void {
		this.editor.replaceSelection('\n\n' + this.content);
		this.close();
	}

	private copyToClipboard(): void {
		navigator.clipboard.writeText(this.content).catch(() => {
			console.debug('Failed to copy to clipboard');
		});
		this.close();
	}
}
