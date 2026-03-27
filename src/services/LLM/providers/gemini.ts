import { requestUrl } from 'obsidian';
import { Config, LLMClient, ChatMessage, safeParseJson } from '../../../types';

interface GeminiResponse {
	candidates?: Array<{
		content?: {
			parts?: Array<{ text?: string }>;
		};
	}>;
}

export const createGemini = (config: Config): LLMClient => ({
	name: 'gemini',
	chat: async (messages: ChatMessage[]) => {
		const model =  config.model ?? 'gemini-3-flash-preview';
		const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.apiKey}`;

		const contents = messages
			.filter(msg => msg.role !== 'system')
			.map(msg => ({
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
			}),
		});

		if (response.status >= 400) {
			throw new Error(`Gemini error: ${response.status} - ${response.text}`);
		}

		const data = safeParseJson<GeminiResponse>(response.text);
		if (!data) {
			throw new Error('Failed to parse Gemini response');
		}

		const candidate = data.candidates?.[0];
		const content = candidate?.content?.parts?.[0]?.text || response.text;

		return { content };
	},
});
