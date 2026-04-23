// Hook for managing room state
import { useEffect, useState } from 'react';
import { useQuery } from '@/lib/instant';
import type { Room, Player, Round, PlayerRound } from '@/types/game';

interface UseRoomOptions {
  roomCode: string;
  playerId: string;
}

export function useRoom({ roomCode, playerId }: UseRoomOptions) {
  const [isLoading, setIsLoading] = useState(true);

  // Query room data by code (not id)
  // First, let's query ALL rooms to debug
  const { data, isLoading: queryLoading, error } = useQuery({
    rooms: {
      players: {},
      rounds: {
        playerRounds: {
          styleVotes: {},
        },
      },
    },
  });

  useEffect(() => {
    setIsLoading(queryLoading);
  }, [queryLoading]);

  // Filter rooms by code on client side
  const allRooms = data?.rooms as Room[] | undefined;
  const room = allRooms?.find((r) => r.code === roomCode);
  const players = (room as any)?.players as Player[] | undefined;
  const rounds = (room as any)?.rounds as Round[] | undefined;

  // Debug logging
  console.log('useRoom query result:', {
    hasData: !!data,
    allRoomsCount: allRooms?.length,
    allRoomsCodes: allRooms?.map(r => r.code),
    roomsCount: room ? 1 : 0,
    searchingForCode: roomCode,
    room: room ? { id: room.id, code: room.code } : null,
    playersCount: players?.length,
    playerIds: players?.map(p => p.id),
    lookingForPlayerId: playerId,
    rawData: data,
  });

  // Also log all players across all rooms to debug
  if (allRooms) {
    const allPlayersInAllRooms = allRooms.flatMap(r => (r as any).players || []);
    console.log('All players in database:', {
      totalPlayers: allPlayersInAllRooms.length,
      players: allPlayersInAllRooms.map((p: Player) => ({
        id: p.id,
        username: p.username,
        roomId: p.roomId,
      })),
    });
  }

  // Find current player
  const currentPlayer = players?.find((p) => p.id === playerId);
  const isHost = room?.hostId === playerId;

  // Find current round
  const currentRound = rounds?.find((r) => r.roundNumber === room?.currentRound);

  // Find current player's round data
  const currentPlayerRound = (currentRound as any)?.playerRounds?.find(
    (pr: PlayerRound) => pr.playerId === playerId
  ) as PlayerRound | undefined;

  return {
    room,
    players: players || [],
    currentPlayer,
    isHost,
    isLoading,
    error,
    currentRound,
    currentPlayerRound,
    allPlayerRounds: (currentRound as any)?.playerRounds as PlayerRound[] | undefined,
  };
}
