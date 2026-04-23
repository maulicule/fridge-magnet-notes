// InstantDB Schema Definition
import { i } from "@instantdb/core";

const graph = i.graph(
  {
    rooms: i.entity({
      code: i.string(),
      hostId: i.string(),
      status: i.string(),
      settings: i.json(),
      currentRound: i.number(),
      currentPhase: i.string(),
      phaseEndsAt: i.number(),
      createdAt: i.number(),
      lastActivityAt: i.number(),
    }),
    players: i.entity({
      roomId: i.string(),
      username: i.string(),
      isSpectator: i.boolean(),
      joinOrder: i.number(),
      score: i.number(),
      isConnected: i.boolean(),
    }),
    rounds: i.entity({
      roomId: i.string(),
      roundNumber: i.number(),
      wordPool: i.json(),
      status: i.string(),
    }),
    playerRounds: i.entity({
      roundId: i.string(),
      playerId: i.string(),
      secretPrompt: i.string(),
      magnetArrangement: i.json(),
      assignedGuesserId: i.string(),
      guess: i.string(),
      clueGiverScore: i.number(),
      guesserScore: i.number(),
      noteStylePoints: i.number(),
      guessStylePoints: i.number(),
    }),
    styleVotes: i.entity({
      playerRoundId: i.string(),
      voterId: i.string(),
      voteType: i.string(),
      points: i.number(),
    }),
  },
  {
    roomsPlayers: {
      forward: {
        on: "rooms",
        has: "many",
        label: "players",
      },
      reverse: {
        on: "players",
        has: "one",
        label: "room",
      },
      via: "roomId",
    },
    roomsRounds: {
      forward: {
        on: "rooms",
        has: "many",
        label: "rounds",
      },
      reverse: {
        on: "rounds",
        has: "one",
        label: "room",
      },
      via: "roomId",
    },
    roundsPlayerRounds: {
      forward: {
        on: "rounds",
        has: "many",
        label: "playerRounds",
      },
      reverse: {
        on: "playerRounds",
        has: "one",
        label: "round",
      },
      via: "roundId",
    },
    playerRoundsStyleVotes: {
      forward: {
        on: "playerRounds",
        has: "many",
        label: "styleVotes",
      },
      reverse: {
        on: "styleVotes",
        has: "one",
        label: "playerRound",
      },
      via: "playerRoundId",
    },
  }
);

export default graph;
