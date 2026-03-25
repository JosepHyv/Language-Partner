import { requestUrl, RequestUrlParam } from 'obsidian';
import { Config, LLMClient, ChatMessage } from '../../../types';

export const createQwen = (config: Config): LLMClient => ({
	name: 'qwen',
	chat: async (messages: ChatMessage[]) => {
		const baseUrl = config.baseUrl || 'https://dashscope.aliyuncs.com/compatible-mode/v1';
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
				stream: false,
			}),
		});

		if (response.status >= 400) {
			throw new Error(`Qwen error: ${response.status} - ${response.text}`);
		}

		const data = JSON.parse(response.text);
		return {
			content: data.choices[0]?.message?.content || '',
			usage: {
				prompt_tokens: data.usage?.prompt_tokens,
				completion_tokens: data.usage?.completion_tokens,
				total_tokens: data.usage?.total_tokens,
			},
		};
	},
});
