
export function parseJson<T>(text: string): T {
	return JSON.parse(text) as T;
}

type Usage = {
	prompt_tokens?: number;
	completion_tokens?: number;
	total_tokens?: number;
	output_tokens?: number;
	input_tokens?: number;
}
type ChatResponse = {
	content: string;
	usage?: Usage;
}

type ChatMessage = {
	role: 'user' | 'system' | 'assistant';
	content: string;
}

type LLMClient = {
	name: string;
	chat(messages: ChatMessage[]): Promise<ChatResponse>;
}

export const AVAILABLE_PROVIDERS = ['openai', 'gemini', 'ollama', 'anthropic', 'minimax', 'qwen'] as const;

type AvailableProviders = typeof AVAILABLE_PROVIDERS[number];

type Config = {
	provider: AvailableProviders;
	apiKey?: string;
	baseUrl?: string;
	model: string;
}

export type {
	ChatMessage,
	ChatResponse,
	Config,
	LLMClient,
	AvailableProviders,
}
