// Timer component for phase countdowns
'use client';

import React, { useEffect, useState } from 'react';
import { getRemainingTime, formatTime, getWarningThreshold } from '@/lib/game-logic/timer';
import type { GamePhase } from '@/types/game';

interface TimerProps {
  phaseEndsAt: number;
  currentPhase: GamePhase;
  onExpire?: () => void;
}

export function Timer({ phaseEndsAt, currentPhase, onExpire }: TimerProps) {
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    getRemainingTime(phaseEndsAt)
  );

  useEffect(() => {
    if (phaseEndsAt === 0) {
      setRemainingSeconds(-1);
      return;
    }

    const interval = setInterval(() => {
      const remaining = getRemainingTime(phaseEndsAt);
      setRemainingSeconds(remaining);

      if (remaining === 0 && onExpire) {
        onExpire();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [phaseEndsAt, onExpire]);

  if (remainingSeconds < 0) {
    return null; // No timer for untimed phases
  }

  const isWarning = remainingSeconds <= getWarningThreshold(currentPhase);

  return (
    <div
      className={`
        text-3xl font-bold text-text-dark
        ${isWarning ? 'text-red-500 animate-pulse' : ''}
      `}
    >
      ⏱️ {formatTime(remainingSeconds)}
    </div>
  );
}
