// InstantDB schema types
// This file defines the schema structure for InstantDB

import type {
  Room,
  Player,
  Round,
  PlayerRound,
  StyleVote,
} from './game';

// InstantDB schema definition
// Note: This is a simplified type definition. The actual schema
// will be configured in the InstantDB dashboard.
export type Schema = {
  rooms: Room;
  players: Player;
  rounds: Round;
  playerRounds: PlayerRound;
  styleVotes: StyleVote;
};

// Query result types
export interface RoomWithPlayers extends Room {
  players: Player[];
}

export interface RoomWithRounds extends Room {
  rounds: Round[];
}

export interface RoundWithPlayerRounds extends Round {
  playerRounds: PlayerRound[];
}

export interface PlayerRoundWithVotes extends PlayerRound {
  styleVotes: StyleVote[];
}

// Presence types for real-time player tracking
export interface PlayerPresence {
  playerId: string;
  username: string;
  isActive: boolean;
  lastSeen: number;
}
