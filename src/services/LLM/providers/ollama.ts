import { requestUrl } from 'obsidian';
import { Config, LLMClient, ChatMessage, safeParseJson } from '../../../types';

interface OllamaResponse {
	message?: { content?: string };
}

export const createOllama = (config: Config): LLMClient => ({
	name: 'ollama',
	chat: async (messages: ChatMessage[]) => {
		const baseUrl = config.baseUrl || 'http://localhost:11434';
		const url = `${baseUrl}/api/chat`;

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

		const data = safeParseJson<OllamaResponse>(response.text);
		if (!data) {
			throw new Error('Failed to parse Ollama response');
		}

		return {
			content: data.message?.content || response.text,
		};
	},
});
