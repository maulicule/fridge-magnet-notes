// Scoring calculation utilities
import type { PlayerRound, StyleVote, GameHighlight, Player } from '@/types/game';

/**
 * Calculate total score for a player round
 * Includes mutual scores + aggregated style points
 */
export function calculatePlayerRoundScore(playerRound: PlayerRound): number {
  return (
    playerRound.clueGiverScore +
    playerRound.guesserScore +
    playerRound.noteStylePoints +
    playerRound.guessStylePoints
  );
}

/**
 * Aggregate style votes for a player round
 *
 * @param styleVotes - Array of style votes for this player round
 * @returns Object with noteStylePoints and guessStylePoints
 */
export function aggregateStyleVotes(styleVotes: StyleVote[]): {
  noteStylePoints: number;
  guessStylePoints: number;
} {
  let noteStylePoints = 0;
  let guessStylePoints = 0;

  for (const vote of styleVotes) {
    if (vote.voteType === 'note') {
      noteStylePoints += vote.points;
    } else if (vote.voteType === 'guess') {
      guessStylePoints += vote.points;
    }
  }

  return { noteStylePoints, guessStylePoints };
}

/**
 * Validate scoring values
 * Mutual scores: 1-3
 * Style votes: 0-1
 */
export function validateScore(score: number, type: 'mutual' | 'style'): boolean {
  if (type === 'mutual') {
    return score >= 1 && score <= 3 && Number.isInteger(score);
  } else {
    return (score === 0 || score === 1) && Number.isInteger(score);
  }
}

/**
 * Calculate final leaderboard from all player rounds
 *
 * @param players - All players in the game
 * @param playerRounds - All player rounds
 * @returns Sorted leaderboard with ranks
 */
export function calculateLeaderboard(
  players: Player[],
  playerRounds: PlayerRound[]
): Array<{ player: Player; totalScore: number; rank: number }> {
  // Calculate total score for each player
  const scoreMap = new Map<string, number>();

  for (const player of players) {
    let totalScore = 0;

    // Sum up scores from all rounds this player participated in
    const playerRoundsForPlayer = playerRounds.filter(
      pr => pr.playerId === player.id
    );

    for (const pr of playerRoundsForPlayer) {
      totalScore += calculatePlayerRoundScore(pr);
    }

    scoreMap.set(player.id, totalScore);
  }

  // Create leaderboard entries
  const entries = players.map(player => ({
    player,
    totalScore: scoreMap.get(player.id) || 0,
    rank: 0, // Will be assigned after sorting
  }));

  // Sort by total score (descending)
  entries.sort((a, b) => b.totalScore - a.totalScore);

  // Assign ranks (handle ties)
  let currentRank = 1;
  let previousScore = -1;
  let tieCount = 0;

  for (let i = 0; i < entries.length; i++) {
    if (entries[i].totalScore !== previousScore) {
      currentRank += tieCount;
      tieCount = 1;
      previousScore = entries[i].totalScore;
    } else {
      tieCount++;
    }
    entries[i].rank = currentRank;
  }

  return entries;
}

/**
 * Find game highlights for end-of-game summary
 *
 * @param playerRounds - All player rounds
 * @param players - All players
 * @returns Array of highlights
 */
export function findGameHighlights(
  playerRounds: PlayerRound[],
  players: Player[]
): GameHighlight[] {
  const highlights: GameHighlight[] = [];

  // Find most voted note (highest note style points on a single clue)
  let maxNoteStylePoints = 0;
  let bestNote: PlayerRound | undefined;

  for (const pr of playerRounds) {
    if (pr.noteStylePoints > maxNoteStylePoints) {
      maxNoteStylePoints = pr.noteStylePoints;
      bestNote = pr;
    }
  }

  if (bestNote && maxNoteStylePoints > 0) {
    highlights.push({
      type: 'most-voted-note',
      playerRound: bestNote,
      score: maxNoteStylePoints,
    });
  }

  // Find most voted guess (highest guess style points on a single guess)
  let maxGuessStylePoints = 0;
  let bestGuess: PlayerRound | undefined;

  for (const pr of playerRounds) {
    if (pr.guessStylePoints > maxGuessStylePoints) {
      maxGuessStylePoints = pr.guessStylePoints;
      bestGuess = pr;
    }
  }

  if (bestGuess && maxGuessStylePoints > 0) {
    highlights.push({
      type: 'most-voted-guess',
      playerRound: bestGuess,
      score: maxGuessStylePoints,
    });
  }

  // Find best duo (highest combined mutual score in one reveal)
  let maxMutualScore = 0;
  let bestDuo: { playerRound: PlayerRound; players: Player[] } | undefined;

  for (const pr of playerRounds) {
    const mutualScore = pr.clueGiverScore + pr.guesserScore;
    if (mutualScore > maxMutualScore) {
      maxMutualScore = mutualScore;

      const clueGiver = players.find(p => p.id === pr.playerId);
      const guesser = players.find(p => p.id === pr.assignedGuesserId);

      if (clueGiver && guesser) {
        bestDuo = {
          playerRound: pr,
          players: [clueGiver, guesser],
        };
      }
    }
  }

  if (bestDuo && maxMutualScore > 0) {
    highlights.push({
      type: 'best-duo',
      playerRound: bestDuo.playerRound,
      players: bestDuo.players,
      score: maxMutualScore,
    });
  }

  return highlights;
}
