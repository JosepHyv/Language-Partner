import { requestUrl, RequestUrlParam } from 'obsidian';
import { Config, LLMClient, ChatMessage } from '../../../types';

export const createGemini = (config: Config): LLMClient => ({
	name: 'gemini',
	chat: async (messages: ChatMessage[]) => {
		const model = config.model || 'gemini-2.0-flash';
		const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.apiKey}`;

		const systemMsg = messages.find(msg => msg.role === 'system');

		const contents = messages
			.filter(msg => msg.role !== 'system')
			.map(msg => ({
				role: msg.role === 'assistant' ? 'model' : 'user',
				parts: [{ text: msg.content }],
			}));

		const response = await requestUrl({
			url,
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				contents,
				systemInstruction: systemMsg ? {
					role: 'system',
					parts: [{ text: systemMsg.content }],
				} : undefined,
				generationConfig: {
					temperature: 0.7,
					maxOutputTokens: 2048,
				},
			}),
		});

		if (response.status >= 400) {
			throw new Error(`Gemini error: ${response.status} - ${response.text}`);
		}

		const data = JSON.parse(response.text);
		const candidate = data.candidates?.[0];
		const content = candidate?.content?.parts?.[0]?.text || '';
		
		return { content };
	},
});
