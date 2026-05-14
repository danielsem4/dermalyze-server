import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface IngredientAnalysis {
  name: string;
  ratingLevel: 'BENEFICIAL' | 'GOOD' | 'NEUTRAL' | 'CAUTION' | 'HARMFUL' | 'DANGEROUS';
  description: string;
  concerns: string[];
}

export async function analyzeIngredientWithAI(
  ingredientName: string,
  language: string = 'en',
): Promise<IngredientAnalysis> {
  const languageMap: Record<string, string> = {
    en: 'English',
    es: 'Spanish',
    ru: 'Russian',
  };

  const targetLanguage = languageMap[language] || 'English';

  const message = await client.messages.create({
    model: 'claude-sonnet-4-5-20250514',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: `Analyze this cosmetic ingredient and provide a safety assessment. Respond in ${targetLanguage}.

Ingredient: "${ingredientName}"

Respond in this exact JSON format only, no other text:
{
  "name": "${ingredientName}",
  "ratingLevel": "BENEFICIAL|GOOD|NEUTRAL|CAUTION|HARMFUL|DANGEROUS",
  "description": "A clear, everyday-language explanation of what this ingredient does and why it's rated this way. 2-3 sentences max.",
  "concerns": ["concern1", "concern2"]
}

Rating guide:
- BENEFICIAL: Actively good for skin health
- GOOD: Generally positive, minor caveats possible
- NEUTRAL: Neither helpful nor harmful
- CAUTION: Some people may have issues, use with awareness
- HARMFUL: Known to cause problems for many people
- DANGEROUS: Linked to serious health risks, banned in some countries`,
      },
    ],
  });

  const text = message.content[0].type === 'text' ? message.content[0].text : '';
  const jsonMatch = text.match(/\{[\s\S]*\}/);

  if (!jsonMatch) {
    throw new Error(`Failed to parse AI response for ingredient: ${ingredientName}`);
  }

  return JSON.parse(jsonMatch[0]) as IngredientAnalysis;
}

export async function generateAlternativeSuggestions(
  harmfulIngredient: string,
  productCategory: string | null,
  language: string = 'en',
): Promise<string> {
  const languageMap: Record<string, string> = {
    en: 'English',
    es: 'Spanish',
    ru: 'Russian',
  };

  const targetLanguage = languageMap[language] || 'English';

  const message = await client.messages.create({
    model: 'claude-sonnet-4-5-20250514',
    max_tokens: 512,
    messages: [
      {
        role: 'user',
        content: `In ${targetLanguage}, suggest what safer alternatives someone should look for instead of "${harmfulIngredient}" in their ${productCategory || 'cosmetic'} products. Keep it brief and practical — 2-3 sentences in everyday language.`,
      },
    ],
  });

  return message.content[0].type === 'text' ? message.content[0].text : '';
}
