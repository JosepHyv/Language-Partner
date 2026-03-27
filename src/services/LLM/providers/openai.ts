import { requestUrl } from 'obsidian';
import { Config, LLMClient, ChatMessage, safeParseJson } from '../../../types';

interface OpenAIResponse {
	choices?: Array<{ message?: { content?: string } }>;
	usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
}

export const createOpenAI = (config: Config): LLMClient => ({
	name: 'openai',
	chat: async (messages: ChatMessage[]) => {
		const baseUrl = config.baseUrl || 'https://api.openai.com/v1';
		const url = `${baseUrl}/chat/completions`;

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
			}),
		});

		if (response.status >= 400) {
			throw new Error(`OpenAI error: ${response.status} - ${response.text}`);
		}

		const data = safeParseJson<OpenAIResponse>(response.text);
		if (!data) {
			throw new Error('Failed to parse OpenAI response');
		}

		return {
			content: data.choices?.[0]?.message?.content || response.text,
			usage: {
				prompt_tokens: data.usage?.prompt_tokens,
				completion_tokens: data.usage?.completion_tokens,
				total_tokens: data.usage?.total_tokens,
			},
		};
	},
});
