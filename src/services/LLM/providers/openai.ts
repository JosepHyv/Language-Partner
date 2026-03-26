import { requestUrl } from 'obsidian';
import { Config, LLMClient, ChatMessage, parseJson } from '../../../types';
import { canUseStreaming } from '../utils/streaming';

interface OpenAIResponse {
	choices?: Array<{ message?: { content?: string } }>;
	usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
}

interface OpenAIStreamResponse {
	choices?: Array<{ delta?: { content?: string } }>;
}

export const createOpenAI = (config: Config): LLMClient => ({
	name: 'openai',
	chat: async (messages: ChatMessage[], onChunk?: (chunk: string) => void) => {
		const baseUrl = config.baseUrl || 'https://api.openai.com/v1';
		const url = `${baseUrl}/chat/completions`;

		if (config.streaming && onChunk) {
			if (canUseStreaming()) {
				return openaiStreaming(url, config, messages, onChunk);
			} else {
				// Mobile fallback - use requestUrl without streaming
				onChunk('Processing...');
			}
		}

		const response = await requestUrl({
			url,
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${config.apiKey || ''}`,
			},
			body: JSON.stringify({
				model: config.model,
				messages: messages,
				stream: false,
			}),
		});

		if (response.status >= 400) {
			throw new Error(`OpenAI error: ${response.status} - ${response.text}`);
		}

		const data = parseJson<OpenAIResponse>(response.text);
		return {
			content: data.choices?.[0]?.message?.content || '',
			usage: {
				prompt_tokens: data.usage?.prompt_tokens,
				completion_tokens: data.usage?.completion_tokens,
				total_tokens: data.usage?.total_tokens,
			},
		};
	},
});

 
async function openaiStreaming(
	url: string,
	config: Config,
	messages: ChatMessage[],
	onChunk: (chunk: string) => void
): Promise<{ content: string; usage?: Record<string, number> }> {
	/* eslint-disable no-restricted-globals */
	const response = await fetch(url, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'Authorization': `Bearer ${config.apiKey || ''}`,
		},
		body: JSON.stringify({
			model: config.model,
			messages: messages,
			stream: true,
		}),
	});
	/* eslint-enable no-restricted-globals */

	if (!response.ok) {
		const text = await response.text();
		throw new Error(`OpenAI error: ${response.status} - ${text}`);
	}

	const reader = response.body?.getReader();
	if (!reader) {
		throw new Error('Failed to read response stream');
	}

	const decoder = new TextDecoder();
	let content = '';

	while (true) {
		const { done, value } = await reader.read();
		if (done) break;

		const chunk = decoder.decode(value, { stream: true });
		const lines = chunk.split('\n');

		for (const line of lines) {
			if (!line.startsWith('data: ')) continue;
			const data = line.slice(6);
			if (data === '[DONE]') continue;

			try {
				const parsed = parseJson<OpenAIStreamResponse>(data);
				const delta = parsed.choices?.[0]?.delta?.content || '';
				if (delta) {
					content += delta;
					onChunk(delta);
				}
			} catch {
				// Skip invalid JSON
			}
		}
	}

	return { content };
}
