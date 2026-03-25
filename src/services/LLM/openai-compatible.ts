import OpenAI from 'openai';
import { Config, LLMClient, ChatMessage } from '../../types';


export const createOpenAiCompatible = (config: Config): LLMClient =>({
	name: config.provider,
	chat: async (messages: ChatMessage[]) => {
		const client = new OpenAI({
			baseURL: config.baseUrl || ' https://api.openai.com/v1',
			apiKey: config.apiKey || '',
			dangerouslyAllowBrowser: true,

		})
		const response = await client.chat.completions.create({
			model: config.model,
			messages: messages
		})
		const {usage: responseUsage} = response;
		return {
			content: response.choices[0]?.message.content ?? '',
			usage: {
				...responseUsage
			}
		}

	}
})
