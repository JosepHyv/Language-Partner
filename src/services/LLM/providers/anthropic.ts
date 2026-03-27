import { requestUrl } from 'obsidian';
import { Config, LLMClient, ChatMessage, safeParseJson } from '../../../types';

interface AnthropicResponse {
	content?: Array<{ type: string; text?: string }>;
	usage?: { input_tokens?: number; output_tokens?: number };
}

export const createAnthropic = (config: Config): LLMClient => ({
	name: 'anthropic',
	chat: async (messages: ChatMessage[]) => {
		const baseUrl = config.baseUrl || 'https://api.anthropic.com';
		const url = `${baseUrl}/v1/messages`;

		const systemMsg = messages.find(msg => msg.role === 'system');
		const userMessages = messages
			.filter(msg => msg.role === 'user' || msg.role === 'assistant')
			.map(msg => ({
				role: msg.role,
				content: msg.content,
			}));

		const response = await requestUrl({
			url,
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'anthropic-version': '2023-06-01',
				'x-api-key': config.apiKey || '',
			},
			body: JSON.stringify({
				model: config.model,
				max_tokens: 4096,
				system: systemMsg?.content,
				messages: userMessages,
			}),
		});

		if (response.status >= 400) {
			throw new Error(`Anthropic error: ${response.status} - ${response.text}`);
		}

		const data = safeParseJson<AnthropicResponse>(response.text);
		if (!data) {
			throw new Error('Failed to parse Anthropic response');
		}

		const textBlock = data.content?.find((block): block is { type: string; text: string } => block.type === 'text');

		return {
			content: textBlock?.text || response.text,
			usage: {
				input_tokens: data.usage?.input_tokens,
				output_tokens: data.usage?.output_tokens,
			},
		};
	},
});
