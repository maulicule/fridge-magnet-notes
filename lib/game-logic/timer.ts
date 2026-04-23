// Timer synchronization utilities
import { timings } from '@/config/design-tokens';
import type { GamePhase } from '@/types/game';

/**
 * Calculate phase end timestamp from current time
 *
 * @param phase - Current game phase
 * @param startTime - Optional start time (defaults to now)
 * @returns Unix timestamp when phase should end
 */
export function calculatePhaseEndTime(
  phase: GamePhase,
  startTime: number = Date.now()
): number {
  let duration: number;

  switch (phase) {
    case 'build':
      duration = timings.buildPhase * 1000; // Convert to milliseconds
      break;
    case 'guess':
      duration = timings.guessPhase * 1000;
      break;
    case 'reveal':
      // Reveal is untimed (controlled by host)
      return 0;
    default:
      throw new Error(`Unknown phase: ${phase}`);
  }

  return startTime + duration;
}

/**
 * Calculate remaining time in seconds
 *
 * @param phaseEndsAt - Unix timestamp when phase ends
 * @param currentTime - Current time (defaults to now)
 * @returns Remaining seconds (0 if expired)
 */
export function getRemainingTime(
  phaseEndsAt: number,
  currentTime: number = Date.now()
): number {
  if (phaseEndsAt === 0) {
    // Untimed phase (reveal)
    return -1;
  }

  const remaining = Math.max(0, Math.ceil((phaseEndsAt - currentTime) / 1000));
  return remaining;
}

/**
 * Check if phase timer has expired
 *
 * @param phaseEndsAt - Unix timestamp when phase ends
 * @param currentTime - Current time (defaults to now)
 * @returns true if time is up
 */
export function isPhaseExpired(
  phaseEndsAt: number,
  currentTime: number = Date.now()
): boolean {
  if (phaseEndsAt === 0) {
    return false; // Untimed phase
  }

  return currentTime >= phaseEndsAt;
}

/**
 * Extend phase time (host action)
 *
 * @param currentPhaseEndsAt - Current phase end timestamp
 * @param extension - Extension time in seconds (defaults to 30s)
 * @returns New phase end timestamp
 */
export function extendPhaseTime(
  currentPhaseEndsAt: number,
  extension: number = timings.timeExtension
): number {
  const extensionMs = extension * 1000;
  return currentPhaseEndsAt + extensionMs;
}

/**
 * Format remaining time as MM:SS
 *
 * @param seconds - Remaining seconds
 * @returns Formatted string (e.g., "01:23")
 */
export function formatTime(seconds: number): string {
  if (seconds < 0) {
    return '--:--';
  }

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Calculate total reveal duration for a round
 *
 * @param playerCount - Number of active players
 * @returns Total seconds for reveal phase
 */
export function calculateRevealDuration(playerCount: number): number {
  // Each player reveal has:
  // - Show magnet (5s)
  // - Show guess (5s)
  // - Show prompt (5s)
  // - Mutual scoring (untimed, but estimate 10s)
  // - Style voting (8s)
  const perPlayerTime =
    timings.showMagnet +
    timings.showGuess +
    timings.showPrompt +
    timings.revealStep +
    timings.styleVoting;

  return perPlayerTime * playerCount;
}

/**
 * Get warning threshold for timer (when to show urgency)
 *
 * @param phase - Current game phase
 * @returns Seconds remaining to trigger warning (e.g., shake animation)
 */
export function getWarningThreshold(phase: GamePhase): number {
  switch (phase) {
    case 'build':
      return 10; // Show warning at 10s remaining
    case 'guess':
      return 10;
    default:
      return 0;
  }
}
