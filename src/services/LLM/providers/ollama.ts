import { requestUrl } from 'obsidian';
import { Config, LLMClient, ChatMessage, parseJson } from '../../../types';
import { canUseStreaming } from '../utils/streaming';

interface OllamaResponse {
	message?: { content?: string };
}

export const createOllama = (config: Config): LLMClient => ({
	name: 'ollama',
	chat: async (messages: ChatMessage[], onChunk?: (chunk: string) => void) => {
		const baseUrl = config.baseUrl || 'http://localhost:11434';
		const url = `${baseUrl}/api/chat`;

		if (config.streaming && onChunk) {
			if (canUseStreaming()) {
				try {
					return await ollamaStreaming(url, config, messages, onChunk);
				} catch (err) {
					console.debug('Ollama streaming failed, falling back to non-streaming:', err);
				}
			} else {
				onChunk('Processing...');
			}
		}

		const response = await requestUrl({
			url,
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				model: config.model,
				messages: messages,
				stream: false,
			}),
		});

		if (response.status >= 400) {
			throw new Error(`Ollama error: ${response.status} - ${response.text}`);
		}

		const data = parseJson<OllamaResponse>(response.text);
		return {
			content: data.message?.content || '',
		};
	},
});

 
async function ollamaStreaming(
	url: string,
	config: Config,
	messages: ChatMessage[],
	onChunk: (chunk: string) => void
): Promise<{ content: string }> {
	/* eslint-disable no-restricted-globals */
	const response = await fetch(url, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			model: config.model,
			messages: messages,
			stream: true,
		}),
	});
	/* eslint-enable no-restricted-globals */

	if (!response.ok) {
		const text = await response.text().catch(() => '');
		throw new Error(`Ollama error: ${response.status} - ${text}`);
	}

	const reader = response.body?.getReader();
	if (!reader) {
		throw new Error('Failed to read response stream');
	}

	const decoder = new TextDecoder();
	let content = '';
	let buffer = '';

	while (true) {
		const { done, value } = await reader.read();
		if (done) break;

		buffer += decoder.decode(value, { stream: true });
		const lines = buffer.split('\n');
		buffer = lines.pop() || '';

		for (const line of lines) {
			if (line.trim() === '') continue;
			
			const dataStr = line.startsWith('data: ') ? line.slice(6) : line;
			if (dataStr === '[DONE]') continue;

			try {
				const parsed = parseJson<OllamaResponse>(dataStr);
				const text = parsed.message?.content || '';
				if (text) {
					content += text;
					onChunk(text);
				}
			} catch {
				// Skip invalid JSON lines
			}
		}
	}

	return { content };
}
