import { App, Component, Editor, MarkdownRenderer, Modal } from 'obsidian';

type CommandType = 'generate' | 'check' | 'rewrite';

export class FeedbackModal extends Modal {
	private content: string;
	private editor: Editor;
	private command: CommandType;
	private component: Component;
	private contentDiv: HTMLElement | null = null;
	private onChunk: ((chunk: string) => void) | null = null;
	private isStreaming: boolean = false;

	constructor(
		app: App,
		content: string,
		editor: Editor,
		command: CommandType,
		onChunk?: (chunk: string) => void
	) {
		super(app);
		this.content = content;
		this.editor = editor;
		this.command = command;
		this.onChunk = onChunk || null;
		this.isStreaming = !!onChunk;
		this.component = new Component();
	}

	async onOpen() {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.style.padding = '20px';
		contentEl.style.maxHeight = '70vh';
		contentEl.style.overflow = 'auto';

		const titles: Record<string, string> = {
			generate: 'Vocabulary Generated',
			check: 'Writing Feedback',
			rewrite: 'Rewrite Suggestions',
		};

		const header = contentEl.createEl('h2');
		header.textContent = titles[this.command] || 'Result';
		header.addClass('lp-modal-header');

		this.component.load();

		this.contentDiv = contentEl.createDiv();
		this.contentDiv.addClass('lp-modal-content');

		if (this.isStreaming) {
			this.contentDiv.addClass('lp-loading');
			const loadingSpan = document.createElement('span');
			loadingSpan.textContent = 'Generating...';
			this.contentDiv.appendChild(loadingSpan);
		} else {
			await MarkdownRenderer.render(
				this.app,
				this.content || '',
				this.contentDiv,
				'',
				this.component
			);
		}

		const buttonRow = contentEl.createDiv();
		buttonRow.addClass('lp-button-row');

		this.createButton(buttonRow, 'Insert at End', () => this.insertAtEnd());
		this.createButton(buttonRow, 'Replace', () => this.replaceSelection());
		this.createButton(buttonRow, 'Copy', () => this.copyToClipboard());
	}

	onClose() {
		this.component.unload();
		const { contentEl } = this;
		contentEl.empty();
	}

	appendChunk(chunk: string): void {
		console.debug('[LanguagePartner] Chunk received:', chunk.substring(0, 50));
		this.content += chunk;
		
		if (this.contentDiv) {
			this.contentDiv.textContent = this.content;
		}
	}

	async finishStreaming(): Promise<void> {
		console.debug('[LanguagePartner] Streaming finished, content length:', this.content.length);
		
		if (this.contentDiv) {
			this.contentDiv.removeClass('lp-loading');
			this.contentDiv.textContent = '';
			
			await MarkdownRenderer.render(
				this.app,
				this.content || '',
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
