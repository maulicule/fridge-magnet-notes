// Build phase component
'use client';

import React, { useState, useCallback } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { MagnetBoard } from './MagnetBoard';
import { Timer } from './Timer';
import { extendPhaseTime } from '@/lib/game-logic/timer';
import type { Room, Round, PlayerRound, MagnetPosition } from '@/types/game';

interface BuildPhaseProps {
  room: Room;
  round: Round;
  playerRound: PlayerRound;
  isHost: boolean;
  onSaveArrangement: (arrangement: MagnetPosition[]) => Promise<void>;
  onExtendTime: () => Promise<void>;
}

export function BuildPhase({
  room,
  round,
  playerRound,
  isHost,
  onSaveArrangement,
  onExtendTime,
}: BuildPhaseProps) {
  const [currentArrangement, setCurrentArrangement] = useState<MagnetPosition[]>(
    playerRound.magnetArrangement || []
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleArrangementChange = useCallback((arrangement: MagnetPosition[]) => {
    setCurrentArrangement(arrangement);
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSaveArrangement(currentArrangement);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-fridge p-4">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Header with Timer */}
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-text-dark">Build Your Clue</h2>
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

        {/* Magnet Board */}
        <Card>
          <MagnetBoard
            wordPool={round.wordPool}
            secretPrompt={playerRound.secretPrompt}
            initialArrangement={playerRound.magnetArrangement}
            onArrangementChange={handleArrangementChange}
          />
        </Card>

        {/* Save Button */}
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={handleSave}
          disabled={isSaving || currentArrangement.length === 0}
        >
          {isSaving ? 'Saving...' : currentArrangement.length === 0 ? 'Place some words first' : 'Save My Clue'}
        </Button>

        {/* Helper Text */}
        <div className="text-center text-text-dark opacity-60 text-sm">
          <p>Drag words from the pool to build your clue.</p>
          <p>Tap placed words to remove them.</p>
          <p>Your clue will be passed to another player for guessing!</p>
        </div>
      </div>
    </div>
  );
}
