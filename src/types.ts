
type Usage = {
	promtp_tokens?: Number;
	completion_tokens?: Number;
	total_tokens?: Number;
	output_tokens? : Number;
	input_tokens?: Number;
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
	chat(messages: ChatMessage[]):  Promise<ChatResponse>
}

export const AVAILABLE_PROVIDERS = ['openai', 'gemini', 'ollama', 'anthropic', 'minimax'] as const;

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
