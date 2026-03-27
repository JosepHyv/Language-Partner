import { ChatMessage } from '../../../types';

const SYSTEM_CHECK = `You are an expert writing evaluator and language teacher.
Your task is to analyze text quality and provide constructive, detailed feedback.
Focus on grammar, vocabulary usage, coherence, and natural expression.

CRITICAL: Respond ONLY with the feedback in Markdown format. No explanations, no introductions, no code blocks. Start directly with ### Feedback`;

const CHECK_FEW_SHOT = `
Example output format:

### Feedback
- **Topic**: [main topic of the text]
- **Form**: Excellent/Good/Needs Improvement
- **Writing Score**: 85/100 (85%)

### Ways to Improve
1. [First specific suggestion]
2. [Second specific suggestion]
3. [Third specific suggestion]

### Fixed Version
[Complete corrected version of the original text]
`;

const createCheckPrompt = (text: string, targetLang: string): ChatMessage[] => {
  const langMap: Record<string, string> = {
    en: 'English',
    es: 'Spanish',
    ru: 'Russian',
    zh: 'Chinese',
    ja: 'Japanese',
    de: 'German',
  };

  const langName = langMap[targetLang] || 'English';

  const userContent = `Evaluate this text written in ${langName}:

${text}

${CHECK_FEW_SHOT}

IMPORTANT:
- Output ONLY the feedback in Markdown format
- Do NOT include any other text
- Do NOT use code blocks
- Start your response directly with ### Feedback
- Follow the exact format shown above`;

  return [
    { role: 'system', content: SYSTEM_CHECK },
    { role: 'user', content: userContent },
  ];
};

export { createCheckPrompt };