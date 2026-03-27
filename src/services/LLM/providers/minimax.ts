import { requestUrl } from 'obsidian';
import { Config, LLMClient, ChatMessage, safeParseJson } from '../../../types';

interface MiniMaxResponse {
	choices?: Array<{ message?: { content?: string } }>;
}

export const createMiniMax = (config: Config): LLMClient => ({
	name: 'minimax',
	chat: async (messages: ChatMessage[]) => {
		const baseUrl = config.baseUrl || 'https://api.minimax.chat/v1';
		const url = `${baseUrl}/text/chatcompletion_v2`;

		const systemMsg = messages.find(msg => msg.role === 'system');
		const userMessages = messages
			.filter(msg => msg.role !== 'system')
			.map(msg => ({
				role: msg.role === 'assistant' ? 'assistant' : 'user',
				content: msg.content,
			}));

		const response = await requestUrl({
			url,
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${config.apiKey || ''}`,
			},
			body: JSON.stringify({
				model: config.model,
				messages: [
					...(systemMsg ? [{ role: 'system', content: systemMsg.content }] : []),
					...userMessages
				],
			}),
		});

		if (response.status >= 400) {
			throw new Error(`MiniMax error: ${response.status} - ${response.text}`);
		}

		const data = safeParseJson<MiniMaxResponse>(response.text);
		if (!data) {
			throw new Error('Failed to parse MiniMax response');
		}

		return {
			content: data.choices?.[0]?.message?.content || response.text,
		};
	},
});
