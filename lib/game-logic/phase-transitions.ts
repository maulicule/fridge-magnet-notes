// Phase transition logic
import { transact, tx } from '@/lib/instant';
import { assignGuessers } from './round-robin';
import { calculatePhaseEndTime } from './timer';
import type { Room, Player, PlayerRound } from '@/types/game';

/**
 * Transition from build phase to guess phase
 * - Assigns guessers using round-robin logic
 * - Updates all playerRounds with assignedGuesserId
 * - Changes room phase to 'guess'
 * - Sets new phase timer
 */
export async function transitionToGuessPhase(
  room: Room,
  players: Player[],
  playerRounds: PlayerRound[]
): Promise<void> {
  // Get guesser assignments
  const assignments = assignGuessers(players);

  // Create transactions to update all player rounds with their assigned guessers
  const playerRoundTransactions = Array.from(assignments.entries()).flatMap(
    ([playerId, assignedGuesserId]) => {
      // Find the player round for this player
      const playerRound = playerRounds.find((pr) => pr.playerId === playerId);
      if (!playerRound) {
        console.warn(`No player round found for player ${playerId}`);
        return [];
      }

      return [
        tx.playerRounds[playerRound.id].update({
          assignedGuesserId,
        }),
      ];
    }
  );

  // Calculate new phase end time
  const phaseEndsAt = calculatePhaseEndTime('guess');

  // Update room to guess phase
  const roomTransaction = tx.rooms[room.id].update({
    currentPhase: 'guess',
    phaseEndsAt,
    lastActivityAt: Date.now(),
  });

  // Execute all transactions
  await transact([roomTransaction, ...playerRoundTransactions]);
}

/**
 * Transition from guess phase to reveal phase
 * - Changes room phase to 'reveal'
 * - Reveal phase is untimed (controlled by host)
 */
export async function transitionToRevealPhase(room: Room): Promise<void> {
  await transact([
    tx.rooms[room.id].update({
      currentPhase: 'reveal',
      phaseEndsAt: 0, // Untimed
      lastActivityAt: Date.now(),
    }),
  ]);
}

/**
 * Check if all players have completed the current phase
 */
export function areAllPlayersReady(
  phase: 'build' | 'guess',
  playerRounds: PlayerRound[]
): boolean {
  if (playerRounds.length === 0) return false;

  if (phase === 'build') {
    // All players must have placed at least one magnet
    return playerRounds.every(
      (pr) => pr.magnetArrangement && pr.magnetArrangement.length > 0
    );
  }

  if (phase === 'guess') {
    // All players must have submitted a guess
    return playerRounds.every((pr) => pr.guess && pr.guess.trim().length > 0);
  }

  return false;
}
