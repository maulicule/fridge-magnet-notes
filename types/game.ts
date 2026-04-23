// Core game types based on InstantDB schema

export type RoomStatus = 'lobby' | 'playing' | 'finished';
export type GamePhase = 'build' | 'guess' | 'reveal';
export type RoundStatus = 'active' | 'completed';
export type VoteType = 'note' | 'guess';

export interface MagnetPosition {
  wordIndex: number;  // Index in the word pool
  x: number;          // Position on construction zone
  y: number;
  rotation: number;   // Rotation in degrees (±7°)
}

export interface RoomSettings {
  totalRounds: number;       // 3-10, default 5
  spectatorsCanVote: boolean;
}

export interface Room {
  id: string;                // UUID (InstantDB requirement)
  code: string;              // 6-character code (e.g., "FRIDGE")
  hostId: string;
  status: RoomStatus;
  settings: RoomSettings;
  currentRound: number;
  currentPhase: GamePhase;
  phaseEndsAt: number;       // Unix timestamp
  createdAt: number;
  lastActivityAt: number;
}

export interface Player {
  id: string;
  roomId: string;
  username: string;
  isSpectator: boolean;
  joinOrder: number;         // Determines round-robin sequence
  score: number;             // Running total across all rounds
  isConnected: boolean;
}

export interface Round {
  id: string;
  roomId: string;
  roundNumber: number;
  wordPool: string[];        // 40 words (10 hint + 30 common)
  status: RoundStatus;
}

export interface PlayerRound {
  id: string;
  roundId: string;
  playerId: string;
  secretPrompt: string;
  magnetArrangement: MagnetPosition[];
  assignedGuesserId: string; // Player who guesses this note
  guess: string;
  clueGiverScore: number;    // 1-3, given by guesser
  guesserScore: number;      // 1-3, given by clue-giver
  noteStylePoints: number;   // Aggregated from group
  guessStylePoints: number;  // Aggregated from group
}

export interface StyleVote {
  id: string;
  playerRoundId: string;
  voterId: string;
  voteType: VoteType;
  points: number;            // 0 or 1
}

// AI Generation Response
export interface AIGenerationResponse {
  prompts: string[];
  wordPool: string[];
}

// Client-side UI types
export interface RevealStep {
  type: 'magnet' | 'guess' | 'prompt' | 'mutual-score' | 'style-vote';
  playerRoundId: string;
  duration: number;          // Seconds to display
}

export interface GameHighlight {
  type: 'most-voted-note' | 'most-voted-guess' | 'best-duo';
  playerRound?: PlayerRound;
  players?: Player[];
  score?: number;
}

export interface LeaderboardEntry {
  player: Player;
  totalScore: number;
  rank: number;
}
