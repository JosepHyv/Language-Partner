import { GoogleGenAI} from '@google/genai';
import { Config, LLMClient, ChatMessage } from '../../types';


export const createGeminiCompatible = (config: Config): LLMClient =>({
	name: config.provider,
	chat: async (messages: ChatMessage[]) => {
		const client = new GoogleGenAI({
			apiKey: config.apiKey || ''
		})

		const response = await client.models.generateContent({
			model: config.model,
			contents: messages[0]?.content ?? ''
		})
		return {
			content: response.text ?? ''
		}

	}
})
