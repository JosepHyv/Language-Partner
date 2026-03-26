import { requestUrl } from 'obsidian';
import { Config, LLMClient, ChatMessage, parseJson } from '../../../types';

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
