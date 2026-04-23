// Anthropic Claude API client
import Anthropic from '@anthropic-ai/sdk';
import type { AIGenerationResponse } from '@/types/game';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Generate prompts and word pool for a new round
 *
 * @param playerCount - Number of active players
 * @param previousWordPool - Word pool from previous round (for continuity)
 * @returns Object with prompts and word pool
 */
export async function generateRoundContent(
  playerCount: number,
  previousWordPool?: string[]
): Promise<AIGenerationResponse> {
  const isFirstRound = !previousWordPool;

  const systemPrompt = `You are a creative party game assistant. Generate engaging, funny prompts and word pools for a fridge magnet communication game.`;

  let userPrompt: string;

  if (isFirstRound) {
    // First round: generate all 40 words
    userPrompt = `Generate ${playerCount} unique, funny charade-style prompts for a party game.
Prompts should be scenarios to act out or explain using limited words.
Difficulty: accessible but creative.

Examples:
- "Tell someone a donkey ran away with your pants"
- "Explain YouTube to a time traveler"
- "Convince a cat to take a bath"
- "Describe TikTok to Shakespeare"

Then generate a word pool of 40 words:
- 10 words should be "hint" words loosely related to the prompts (not too obvious)
- 30 words should be common vocabulary (verbs, nouns, adjectives, articles, pronouns)
- Words should enable creativity without making any prompt too obvious

Return ONLY valid JSON in this exact format:
{
  "prompts": ["prompt1", "prompt2", ...],
  "wordPool": ["word1", "word2", ...]
}`;
  } else {
    // Subsequent rounds: keep 30 words, replace 10
    userPrompt = `Generate ${playerCount} NEW unique, funny charade-style prompts for a party game.
Make them different from typical prompts - be creative and unexpected!

Then generate 10 NEW words to add to the existing word pool.
These should be different from the existing words but still useful for creative expression.

Existing word pool (keep 30 of these):
${JSON.stringify(previousWordPool.slice(0, 30))}

Return ONLY valid JSON in this exact format:
{
  "prompts": ["prompt1", "prompt2", ...],
  "newWords": ["word1", "word2", ...]
}`;
  }

  try {
    const message = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: userPrompt,
        },
      ],
      system: systemPrompt,
    });

    // Extract text content
    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude API');
    }

    // Parse JSON response
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in Claude API response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    // Validate response
    if (!Array.isArray(parsed.prompts) || parsed.prompts.length !== playerCount) {
      throw new Error(`Expected ${playerCount} prompts, got ${parsed.prompts?.length}`);
    }

    let wordPool: string[];

    if (isFirstRound) {
      if (!Array.isArray(parsed.wordPool) || parsed.wordPool.length !== 40) {
        throw new Error(`Expected 40 words, got ${parsed.wordPool?.length}`);
      }
      wordPool = parsed.wordPool;
    } else {
      if (!Array.isArray(parsed.newWords) || parsed.newWords.length !== 10) {
        throw new Error(`Expected 10 new words, got ${parsed.newWords?.length}`);
      }
      // Combine 30 existing + 10 new
      wordPool = [...previousWordPool!.slice(0, 30), ...parsed.newWords];
    }

    return {
      prompts: parsed.prompts,
      wordPool,
    };
  } catch (error) {
    console.error('Error generating content with Claude API:', error);
    throw error;
  }
}

/**
 * Fallback prompts and words in case AI API fails
 */
export const fallbackContent: AIGenerationResponse = {
  prompts: [
    "Explain the internet to someone from the 1800s",
    "Tell your boss you accidentally deleted everything",
    "Convince an alien that pizza is the best food",
    "Describe your morning routine to a robot",
    "Explain why the moon landing was real",
  ],
  wordPool: [
    // Hint words (10)
    "technology", "space", "food", "morning", "computer",
    "message", "travel", "believe", "machine", "history",
    // Common words (30)
    "I", "you", "the", "a", "is", "are", "can", "will",
    "have", "make", "do", "say", "tell", "go", "get",
    "see", "know", "think", "want", "need", "like", "use",
    "find", "give", "take", "come", "look", "work", "very",
    "good", "bad"
  ],
};
