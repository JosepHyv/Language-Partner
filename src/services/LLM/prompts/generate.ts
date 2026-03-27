import { ChatMessage } from '../../../types';

const SYSTEM_VOCABULARY = `You are a language learning assistant specialized in vocabulary expansion. 
Your task is to generate vocabulary tables that help learners understand new words in context.
Always provide accurate translations and natural example sentences.

CRITICAL: Respond ONLY with the vocabulary table in Markdown format. No explanations, no introductions, no code blocks. Start directly with the table.`;

const VOCABULARY_FEW_SHOT = `
Example input:
- hello: greeting
- goodbye: farewell
- thank you: expression of gratitude

Example output:
| Word | Translation | Example Sentence |
|------|-------------|-------------------|
| Hello | Hola | Hello, how are you today? |
| Goodbye | Adiós | Goodbye, see you tomorrow! |
| Thank you | Gracias | Thank you for your help! |
`;

const createVocabularyPrompt = (words: string[], targetLang: string): ChatMessage[] => {
  const langMap: Record<string, string> = {
    en: 'English',
    es: 'Spanish',
    ru: 'Russian',
    zh: 'Chinese',
    ja: 'Japanese',
    de: 'German',
  };

  const langName = langMap[targetLang] || 'English';

  const userContent = `Generate a vocabulary table for these words/phrases:
${words.join('\n')}

Target language: ${langName}

${VOCABULARY_FEW_SHOT}

IMPORTANT: 
- Output ONLY the Markdown table
- Do NOT include any other text
- Do NOT use code blocks
- Start your response directly with the table (with | characters)`;

  return [
    { role: 'system', content: SYSTEM_VOCABULARY },
    { role: 'user', content: userContent },
  ];
};

const createVocabularyWithContextPrompt = (
  words: { word: string; context?: string }[],
  targetLang: string
): ChatMessage[] => {
  const langMap: Record<string, string> = {
    en: 'English',
    es: 'Spanish',
    ru: 'Russian',
    zh: 'Chinese',
    ja: 'Japanese',
    de: 'German',
  };

  const langName = langMap[targetLang] || 'English';

  const wordList = words.map(w => 
    w.context ? `- ${w.word}: ${w.context}` : `- ${w.word}`
  ).join('\n');

  const userContent = `Generate vocabulary table with context:
${wordList}

Target language: ${langName}

${VOCABULARY_FEW_SHOT}

IMPORTANT: 
- Output ONLY the Markdown table
- Do NOT include any other text
- Do NOT use code blocks
- Start your response directly with the table (with | characters)`;

  return [
    { role: 'system', content: SYSTEM_VOCABULARY },
    { role: 'user', content: userContent },
  ];
};

export { createVocabularyPrompt, createVocabularyWithContextPrompt };