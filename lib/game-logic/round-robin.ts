// Round-robin note passing logic
import type { Player } from '@/types/game';

/**
 * Assigns guessers to each player's note using round-robin logic.
 * Each player's note goes to the next player in join order.
 *
 * Example with 4 players (A→B→C→D→A):
 * - Player A's note goes to Player B (B guesses A's note)
 * - Player B's note goes to Player C (C guesses B's note)
 * - Player C's note goes to Player D (D guesses C's note)
 * - Player D's note goes to Player A (A guesses D's note)
 *
 * @param players - Array of active (non-spectator) players
 * @returns Map of playerId to assignedGuesserId
 */
export function assignGuessers(players: Player[]): Map<string, string> {
  const assignments = new Map<string, string>();

  // Filter and sort active players by join order
  const activePlayers = players
    .filter(p => !p.isSpectator)
    .sort((a, b) => a.joinOrder - b.joinOrder);

  if (activePlayers.length < 2) {
    throw new Error('Need at least 2 active players for round-robin');
  }

  // Assign each player to guess the next player's note
  for (let i = 0; i < activePlayers.length; i++) {
    const currentPlayer = activePlayers[i];
    const nextPlayer = activePlayers[(i + 1) % activePlayers.length];

    // Current player's note will be guessed by next player
    assignments.set(currentPlayer.id, nextPlayer.id);
  }

  return assignments;
}

/**
 * Gets the player who will guess a specific player's note
 *
 * @param playerId - The player whose note will be guessed
 * @param players - Array of active players
 * @returns The guesser's player ID
 */
export function getGuesserForPlayer(playerId: string, players: Player[]): string | null {
  const assignments = assignGuessers(players);
  return assignments.get(playerId) || null;
}

/**
 * Gets the player whose note the current player will guess
 *
 * @param guesserId - The player who is guessing
 * @param players - Array of active players
 * @returns The note creator's player ID
 */
export function getNoteForGuesser(guesserId: string, players: Player[]): string | null {
  const assignments = assignGuessers(players);

  // Find the player whose assigned guesser is the current player
  for (const [playerId, assignedGuesserId] of assignments.entries()) {
    if (assignedGuesserId === guesserId) {
      return playerId;
    }
  }

  return null;
}

/**
 * Validates that all players have valid round-robin assignments
 *
 * @param players - Array of active players
 * @returns true if valid, throws error otherwise
 */
export function validateRoundRobin(players: Player[]): boolean {
  const activePlayers = players.filter(p => !p.isSpectator);

  if (activePlayers.length < 2) {
    throw new Error('Need at least 2 active players');
  }

  const assignments = assignGuessers(activePlayers);

  // Check that every player has exactly one assignment
  if (assignments.size !== activePlayers.length) {
    throw new Error('Invalid round-robin: not all players have assignments');
  }

  // Check that every player is guessed by exactly one other player
  const guessers = new Set(assignments.values());
  if (guessers.size !== activePlayers.length) {
    throw new Error('Invalid round-robin: not all players are guessing');
  }

  // Check that no player guesses their own note
  for (const [playerId, guesserId] of assignments.entries()) {
    if (playerId === guesserId) {
      throw new Error('Invalid round-robin: player cannot guess own note');
    }
  }

  return true;
}
