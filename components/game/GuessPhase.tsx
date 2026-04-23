// Guess phase component - guess other players' secret prompts
'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { MagnetBoard } from './MagnetBoard';
import { Timer } from './Timer';
import type { Room, Round, PlayerRound, Player } from '@/types/game';

interface GuessPhaseProps {
  room: Room;
  round: Round;
  playerRound: PlayerRound; // Current player's round data
  assignedPlayerRound: PlayerRound; // The player round they need to guess
  assignedPlayer: Player; // The player whose note they're guessing
  isHost: boolean;
  onSubmitGuess: (guess: string) => Promise<void>;
  onExtendTime: () => Promise<void>;
}

export function GuessPhase({
  room,
  round,
  playerRound,
  assignedPlayerRound,
  assignedPlayer,
  isHost,
  onSubmitGuess,
  onExtendTime,
}: GuessPhaseProps) {
  const [guess, setGuess] = useState(playerRound.guess || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hasSubmitted = !!playerRound.guess;

  const handleSubmit = async () => {
    if (!guess.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmitGuess(guess.trim());
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-fridge p-4">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Header with Timer */}
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-text-dark">Guess the Prompt</h2>
              <p className="text-sm text-text-dark opacity-70">
                Round {room.currentRound} of {room.settings.totalRounds}
              </p>
            </div>
            <Timer
              phaseEndsAt={room.phaseEndsAt}
              currentPhase={room.currentPhase}
            />
          </div>

          {/* Host Controls */}
          {isHost && (
            <div className="mt-4 pt-4 border-t border-shadow-gray">
              <Button size="sm" variant="secondary" onClick={onExtendTime}>
                ⏱️ Add 30 Seconds
              </Button>
            </div>
          )}
        </Card>

        {/* Instructions */}
        <Card>
          <div className="space-y-2">
            <p className="text-text-dark font-medium">
              You're guessing {assignedPlayer.username}'s secret prompt!
            </p>
            <p className="text-sm text-text-dark opacity-70">
              Look at their fridge magnet note below and try to guess what prompt they were given.
            </p>
          </div>
        </Card>

        {/* Assigned Player's Magnet Board (Read-only) */}
        <Card>
          <div className="space-y-2">
            <div className="text-sm font-medium text-text-dark opacity-70">
              {assignedPlayer.username}'s Note
            </div>
            <MagnetBoard
              wordPool={round.wordPool}
              secretPrompt="" // Hidden during guess phase
              initialArrangement={assignedPlayerRound.magnetArrangement}
              isReadOnly={true}
            />
          </div>
        </Card>

        {/* Guess Input */}
        <Card>
          <div className="space-y-4">
            <Input
              label="Your Guess"
              placeholder="What was their secret prompt?"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              disabled={hasSubmitted}
              maxLength={200}
            />

            {!hasSubmitted && (
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleSubmit}
                disabled={isSubmitting || !guess.trim()}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Guess'}
              </Button>
            )}

            {hasSubmitted && (
              <div className="text-center p-4 bg-magnet-lavender bg-opacity-30 rounded-lg">
                <p className="text-text-dark font-medium">✓ Guess Submitted!</p>
                <p className="text-sm text-text-dark opacity-70 mt-1">
                  Waiting for other players to finish...
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Helper Text */}
        {!hasSubmitted && (
          <div className="text-center text-text-dark opacity-60 text-sm">
            <p>Try to guess the exact prompt they were given.</p>
            <p>The closer your guess, the more points you might earn!</p>
          </div>
        )}
      </div>
    </div>
  );
}
