import { createOpenAiCompatible } from "./openai-compatible";
import { createGeminiCompatible } from "./gemini";
import {Config, LLMClient,} from "types";
import { createAnthropicCompatible } from "./anthropic";


const compatibleProviders = {
	openai: ['openai', 'ollama', 'qwen'],
	gemini: ['gemini'],
	anthropic: ['anthropic', 'minimax']
}


export const CreateClient = (config: Config | undefined): LLMClient | undefined => {
	if(!config) return undefined;
	if(compatibleProviders.openai.includes(config.provider)){
		return createOpenAiCompatible(config)
	}
	if(compatibleProviders.gemini.includes(config.provider)){
		return createGeminiCompatible(config)
	}
	if(compatibleProviders.anthropic.includes(config.provider)){
		return createAnthropicCompatible(config)
	}
	return undefined;
}

