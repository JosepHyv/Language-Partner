import Anthropic from '@anthropic-ai/sdk';
import type { MessageParam, TextBlock } from '@anthropic-ai/sdk/resources/messages';
import { Config, LLMClient, ChatMessage } from '../../types';

export const createAnthropicCompatible = (config: Config): LLMClient => ({
	name: config.provider,
	chat: async (messages: ChatMessage[]) => {
		const client = new Anthropic({
			baseURL: config.baseUrl ?? 'https://api.anthropic.com/v1',
			apiKey: config.apiKey,
		});

		const systemMsg = messages.find((msg) => (msg as ChatMessage).role === 'system');
		const userMessages: MessageParam[] = (messages as ChatMessage[])
			.filter((msg) => msg.role === 'user' || msg.role === 'assistant')
			.map((msg) => ({
				role: msg.role as 'user' | 'assistant',
				content: msg.content,
			}));

		const response = await client.messages.create({
			max_tokens: 4096,
			model: config.model,
			system: systemMsg?.content,
			messages: userMessages,
		});

		const textBlock = response.content.find((block): block is TextBlock => block.type === 'text');

		return {
			content: textBlock?.text ?? '',
			usage: {
				input_tokens: response.usage.input_tokens,
				output_tokens: response.usage.output_tokens,
			},
		};
	},
});
