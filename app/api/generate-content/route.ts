// API route for generating prompts and word pools
import { NextRequest, NextResponse } from 'next/server';
import { generateRoundContent, fallbackContent } from '@/lib/ai/client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { playerCount, previousWordPool } = body;

    // Validate input
    if (!playerCount || typeof playerCount !== 'number') {
      return NextResponse.json(
        { error: 'Invalid playerCount' },
        { status: 400 }
      );
    }

    if (playerCount < 2 || playerCount > 20) {
      return NextResponse.json(
        { error: 'Player count must be between 2 and 20' },
        { status: 400 }
      );
    }

    if (previousWordPool && !Array.isArray(previousWordPool)) {
      return NextResponse.json(
        { error: 'previousWordPool must be an array' },
        { status: 400 }
      );
    }

    // Generate content
    let result;
    try {
      result = await generateRoundContent(playerCount, previousWordPool);
    } catch (error) {
      console.error('AI generation failed, using fallback:', error);

      // Use fallback content and adapt to player count
      result = {
        prompts: fallbackContent.prompts.slice(0, playerCount),
        wordPool: fallbackContent.wordPool,
      };

      // If we need more prompts than fallback has, duplicate some
      while (result.prompts.length < playerCount) {
        result.prompts.push(
          fallbackContent.prompts[result.prompts.length % fallbackContent.prompts.length]
        );
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in generate-content API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
