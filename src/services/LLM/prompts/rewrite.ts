import { ChatMessage } from '../../../types';

const SYSTEM_REWRITE = `You are a language learning assistant specialized in helping learners express ideas more naturally.
Your task is to take a text and provide alternative ways to express the same idea, making it sound more natural and native-like.

CRITICAL: Respond ONLY with the alternatives in Markdown format. No explanations, no introductions, no code blocks. Start directly with ### Natural Alternatives`;

const REWRITE_FEW_SHOT = `
Example input:
"i want to say that i am very happy today"

Example output:
### Natural Alternatives
1. **Casual**: I'm really happy/excited today!
2. **Formal**: I am delighted to share that I am feeling very happy today.
3. **More Natural**: I'm on cloud nine today!

### Why These Are Better
- Original uses "want to say" which is redundant
- "i am very happy" → "really happy" or "on cloud nine" sounds more natural
- Cutting unnecessary words makes it sound more fluent

### Native Phrases
- "on cloud nine" = extremely happy (idiom)
- "over the moon" = very happy (British idiom)
`;

const createRewritePrompt = (text: string, targetLang: string): ChatMessage[] => {
  const langMap: Record<string, string> = {
    en: 'English',
    es: 'Spanish',
    ru: 'Russian',
    zh: 'Chinese',
    ja: 'Japanese',
    de: 'German',
  };

  const langName = langMap[targetLang] || 'English';

  const userContent = `I want to express this idea in ${langName}, but I'm not sure if it sounds natural:

"${text}"

${REWRITE_FEW_SHOT}

IMPORTANT:
- Output ONLY the alternatives in Markdown format
- Do NOT include any other text
- Do NOT use code blocks
- Start your response directly with ### Natural Alternatives`;

  return [
    { role: 'system', content: SYSTEM_REWRITE },
    { role: 'user', content: userContent },
  ];
};

const createRewriteFromSelectionPrompt = (text: string, targetLang: string): ChatMessage[] => {
  const langMap: Record<string, string> = {
    en: 'English',
    es: 'Spanish',
    ru: 'Russian',
    zh: 'Chinese',
    ja: 'Japanese',
    de: 'German',
  };

  const langName = langMap[targetLang] || 'English';

  const userContent = `Rewrite the following text to sound more natural in ${langName}:

${text}

### Output Format
Provide 3 alternative versions:
1. **Casual**: [natural casual version]
2. **Formal**: [more formal version]
3. **Polished**: [refined professional version]

Also explain briefly why the original might sound unnatural and suggest improvements.

IMPORTANT:
- Output ONLY the alternatives in Markdown format
- Do NOT include any other text
- Do NOT use code blocks
- Start your response directly with the alternatives`;

  return [
    { role: 'system', content: SYSTEM_REWRITE },
    { role: 'user', content: userContent },
  ];
};

export { createRewritePrompt, createRewriteFromSelectionPrompt };