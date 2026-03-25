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
		header.style.marginBottom = '16px';

		this.component.load();

		this.contentDiv = contentEl.createDiv();
		this.contentDiv.style.marginBottom = '20px';
		this.contentDiv.style.padding = '12px';
		this.contentDiv.style.backgroundColor = 'var(--background-secondary)';
		this.contentDiv.style.borderRadius = '4px';
		this.contentDiv.style.maxHeight = '40vh';
		this.contentDiv.style.overflow = 'auto';

		if (this.isStreaming) {
			this.contentDiv.style.fontFamily = 'monospace';
			this.contentDiv.style.whiteSpace = 'pre-wrap';
			this.contentDiv.innerHTML = '<span style="color: var(--text-muted)">⏳ Generating...</span>';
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
		buttonRow.style.display = 'flex';
		buttonRow.style.gap = '12px';
		buttonRow.style.justifyContent = 'flex-end';
		buttonRow.style.marginTop = '16px';

		this.createButton(buttonRow, 'Insert at End', () => this.insertAtEnd());
		this.createButton(buttonRow, 'Replace', () => this.replaceSelection());
		this.createButton(buttonRow, 'Copy', () => this.copyToClipboard());
	}

	onClose() {
		this.component.unload();
		const { contentEl } = this;
		contentEl.empty();
	}

	appendChunk(chunk: string) {
		console.log('[LanguagePartner] Chunk received:', chunk.substring(0, 50));
		this.content += chunk;
		
		if (this.contentDiv) {
			// Remove loading indicator if present
			const loadingEl = this.contentDiv.querySelector('.streaming-indicator');
			if (loadingEl) {
				loadingEl.remove();
			}
			this.contentDiv.textContent = this.content;
		}
	}

	async finishStreaming() {
		console.log('[LanguagePartner] Streaming finished, content length:', this.content.length);
		
		if (this.contentDiv) {
			// Clear and render markdown
			this.contentDiv.innerHTML = '';
			this.contentDiv.style.fontFamily = '';
			this.contentDiv.style.whiteSpace = '';
			
			await MarkdownRenderer.render(
				this.app,
				this.content || '',
				this.contentDiv,
				'',
				this.component
			);
		}
	}

	private createButton(parent: HTMLElement, text: string, onClick: () => void) {
		const btn = parent.createEl('button');
		btn.textContent = text;
		btn.style.padding = '8px 16px';
		btn.style.cursor = 'pointer';
		btn.style.backgroundColor = 'var(--interactive-accent)';
		btn.style.color = 'var(--text-on-accent)';
		btn.style.border = 'none';
		btn.style.borderRadius = '4px';
		btn.onclick = onClick;
	}

	private insertAtEnd() {
		const cursor = this.editor.getCursor();
		this.editor.replaceRange('\n\n' + this.content, cursor);
		this.close();
	}

	private replaceSelection() {
		this.editor.replaceSelection('\n\n' + this.content);
		this.close();
	}

	private copyToClipboard() {
		navigator.clipboard.writeText(this.content);
		this.close();
	}
}
