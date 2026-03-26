import { createOpenAI } from "./providers/openai";
import { createOllama } from "./providers/ollama";
import { createGemini } from "./providers/gemini";
import { createAnthropic } from "./providers/anthropic";
import { createMiniMax } from "./providers/minimax";
import { createQwen } from "./providers/qwen";
import { Config, LLMClient } from "../../types";

export const CreateClient = (config: Config | undefined): LLMClient | undefined => {
	if (!config) return undefined;

	const provider = config.provider.toLowerCase();
	switch (provider) {
		case 'openai':
			return createOpenAI(config);
		case 'ollama':
			return createOllama(config);
		case 'gemini':
			return createGemini(config);
		case 'anthropic':
			return createAnthropic(config);
		case 'minimax':
			return createMiniMax(config);
		case 'qwen':
			return createQwen(config);
		default:
			return undefined;
	}
};
