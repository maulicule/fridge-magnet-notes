// Room page - handles lobby, game, and results
'use client';

import { use, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { transact, tx, id } from '@/lib/instant';
import { useRoom } from '@/hooks/useRoom';
import { Lobby } from '@/components/lobby/Lobby';
import { BuildPhase } from '@/components/game/BuildPhase';
import { GuessPhase } from '@/components/game/GuessPhase';
import { generatePlayerId } from '@/lib/room-utils';
import { extendPhaseTime } from '@/lib/game-logic/timer';
import type { Room, Player, RoomSettings, MagnetPosition } from '@/types/game';

interface RoomPageProps {
  params: Promise<{
    code: string;
  }>;
}

export default function RoomPage({ params }: RoomPageProps) {
  const { code } = use(params);
  const searchParams = useSearchParams();
  const router = useRouter();

  const username = searchParams.get('username');
  const isHostParam = searchParams.get('isHost') === 'true';

  const [playerId] = useState(() => {
    // Check if we have a stored player ID for this room
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(`player_${code}`);
      if (stored) return stored;
    }
    return generatePlayerId();
  });

  const {
    room,
    players,
    currentPlayer,
    isHost,
    isLoading,
    error,
    currentRound,
    currentPlayerRound,
    allPlayerRounds,
  } = useRoom({
    roomCode: code,
    playerId,
  });

  // Initialize room/player on mount
  useEffect(() => {
    if (!username) {
      router.push('/');
      return;
    }

    const initializeRoom = async () => {
      // Store player ID
      if (typeof window !== 'undefined') {
        localStorage.setItem(`player_${code}`, playerId);
      }

      console.log('Initialize Room State:', { isLoading, room: !!room, currentPlayer: !!currentPlayer, isHostParam });

      // Check if room exists
      if (!isLoading && !room && isHostParam) {
        console.log('Creating new room...', { code: code.toUpperCase(), playerId });
        // Create new room with UUID
        const roomId = uuidv4();
        const roomCode = code.toUpperCase();
        const roomData = {
          id: roomId,
          code: roomCode,
          hostId: playerId,
          status: 'lobby' as const,
          settings: {
            totalRounds: 5,
            spectatorsCanVote: false,
          },
          currentRound: 0,
          currentPhase: 'build' as const,
          phaseEndsAt: 0,
          createdAt: Date.now(),
          lastActivityAt: Date.now(),
        };
        console.log('Room data to create:', roomData);
        try {
          const result = await transact([
            tx.rooms[roomId].update(roomData),
          ]);
          console.log('Room created successfully!', result);
        } catch (error) {
          console.error('Error creating room:', error);
        }
      }

      // Check if player exists
      if (!isLoading && room && !currentPlayer) {
        console.log('Creating player...', {
          playerId,
          roomId: room.id,
          username,
          currentPlayersCount: players.length,
        });
        // Join room as new player
        const joinOrder = players.length;

        try {
          const playerData = {
            id: playerId,
            roomId: room.id, // Use room UUID
            username: username,
            isSpectator: false,
            joinOrder,
            score: 0,
            isConnected: true,
          };
          console.log('Player data to create:', playerData);

          const result = await transact([
            tx.players[playerId].update(playerData),
            tx.players[playerId].link({ room: room.id }),
          ]);
          console.log('Player created successfully with link!', result);
        } catch (error) {
          console.error('Error creating player:', error);
          console.error('Error type:', typeof error);
          console.error('Error stringified:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
          if (error instanceof Error) {
            console.error('Error details:', {
              message: error.message,
              stack: error.stack,
            });
          } else {
            console.error('Non-Error object thrown:', error);
          }
        }
      }
    };

    initializeRoom();
  }, [code, playerId, username, isHostParam, room, currentPlayer, isLoading, players.length, router]);

  // Handle start game
  const handleStartGame = async () => {
    if (!room || !isHost) return;

    const activePlayers = players.filter((p) => !p.isSpectator);
    if (activePlayers.length < 2) return;

    try {
      // Call API to generate first round content
      const response = await fetch('/api/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerCount: activePlayers.length,
        }),
      });

      const { prompts, wordPool } = await response.json();

      // Update room status to playing
      await transact([
        tx.rooms[room.id].update({
          status: 'playing',
          currentRound: 1,
          currentPhase: 'build',
          phaseEndsAt: Date.now() + 60000, // 60 seconds
          lastActivityAt: Date.now(),
        }),
      ]);

      // Create first round
      const roundId = uuidv4();
      await transact([
        tx.rounds[roundId].update({
          id: roundId,
          roomId: room.id, // Use room UUID
          roundNumber: 1,
          wordPool,
          status: 'active',
        }),
        tx.rounds[roundId].link({ room: room.id }),
      ]);

      // Create player rounds with prompts
      const playerRoundTransactions = activePlayers.flatMap((player, index) => {
        const playerRoundId = uuidv4();
        return [
          tx.playerRounds[playerRoundId].update({
            id: playerRoundId,
            roundId,
            playerId: player.id,
            secretPrompt: prompts[index],
            magnetArrangement: [],
            assignedGuesserId: '', // Will be set during guess phase
            guess: '',
            clueGiverScore: 0,
            guesserScore: 0,
            noteStylePoints: 0,
            guessStylePoints: 0,
          }),
          tx.playerRounds[playerRoundId].link({ round: roundId }),
        ];
      });

      await transact(playerRoundTransactions);
    } catch (error) {
      console.error('Error starting game:', error);
      // TODO: Show error message to user
    }
  };

  // Handle toggle spectator
  const handleToggleSpectator = async () => {
    if (!currentPlayer) return;

    await transact([
      tx.players[playerId].update({
        isSpectator: !currentPlayer.isSpectator,
      }),
    ]);
  };

  // Handle kick player
  const handleKickPlayer = async (kickPlayerId: string) => {
    if (!isHost) return;

    await transact([
      tx.players[kickPlayerId].delete(),
    ]);
  };

  // Handle update settings
  const handleUpdateSettings = async (settings: Partial<RoomSettings>) => {
    if (!isHost || !room) return;

    await transact([
      tx.rooms[room.id].update({
        settings: {
          ...room.settings,
          ...settings,
        },
        lastActivityAt: Date.now(),
      }),
    ]);
  };

  // Handle save magnet arrangement
  const handleSaveArrangement = async (arrangement: MagnetPosition[]) => {
    if (!currentPlayerRound) return;

    await transact([
      tx.playerRounds[currentPlayerRound.id].update({
        magnetArrangement: arrangement,
      }),
    ]);
  };

  // Handle extend time (host only)
  const handleExtendTime = async () => {
    if (!isHost || !room) return;

    const newPhaseEndsAt = extendPhaseTime(room.phaseEndsAt);

    await transact([
      tx.rooms[room.id].update({
        phaseEndsAt: newPhaseEndsAt,
        lastActivityAt: Date.now(),
      }),
    ]);
  };

  // Handle submit guess
  const handleSubmitGuess = async (guess: string) => {
    if (!currentPlayerRound) return;

    await transact([
      tx.playerRounds[currentPlayerRound.id].update({
        guess,
      }),
    ]);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-fridge flex items-center justify-center">
        <div className="text-text-dark text-xl">Loading room...</div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-fridge flex items-center justify-center">
        <div className="text-red-500 text-xl">Error loading room: {error.message}</div>
      </div>
    );
  }

  // Room not found
  if (!room) {
    return (
      <div className="min-h-screen bg-fridge flex items-center justify-center">
        <div className="text-text-dark text-xl">Room not found</div>
      </div>
    );
  }

  // Player not initialized yet (but only show loading if room exists)
  // If room doesn't exist and we're not host, show error
  if (!currentPlayer && room) {
    return (
      <div className="min-h-screen bg-fridge flex items-center justify-center">
        <div className="text-text-dark text-xl">Joining room...</div>
      </div>
    );
  }

  // If no room and not host, show error
  if (!room && !isHostParam) {
    return (
      <div className="min-h-screen bg-fridge flex items-center justify-center">
        <div className="text-text-dark text-xl">Room not found</div>
      </div>
    );
  }

  // Render based on room status
  if (room.status === 'lobby') {
    return (
      <Lobby
        room={room}
        players={players}
        currentPlayer={currentPlayer}
        isHost={isHost}
        onStartGame={handleStartGame}
        onToggleSpectator={handleToggleSpectator}
        onKickPlayer={handleKickPlayer}
        onUpdateSettings={handleUpdateSettings}
      />
    );
  }

  if (room.status === 'playing') {
    // Build phase
    if (room.currentPhase === 'build') {
      if (!currentRound || !currentPlayerRound) {
        return (
          <div className="min-h-screen bg-fridge flex items-center justify-center">
            <div className="text-text-dark text-xl">Loading round data...</div>
          </div>
        );
      }

      return (
        <BuildPhase
          room={room}
          round={currentRound}
          playerRound={currentPlayerRound}
          isHost={isHost}
          onSaveArrangement={handleSaveArrangement}
          onExtendTime={handleExtendTime}
        />
      );
    }

    // Guess phase
    if (room.currentPhase === 'guess') {
      if (!currentRound || !currentPlayerRound || !allPlayerRounds) {
        return (
          <div className="min-h-screen bg-fridge flex items-center justify-center">
            <div className="text-text-dark text-xl">Loading round data...</div>
          </div>
        );
      }

      // Find the player round that this player is assigned to guess
      const assignedPlayerRound = allPlayerRounds.find(
        (pr) => pr.assignedGuesserId === playerId
      );

      // Find the player who created that player round
      const assignedPlayer = assignedPlayerRound
        ? players.find((p) => p.id === assignedPlayerRound.playerId)
        : undefined;

      if (!assignedPlayerRound || !assignedPlayer) {
        return (
          <div className="min-h-screen bg-fridge flex items-center justify-center">
            <div className="text-text-dark text-xl">Waiting for assignments...</div>
          </div>
        );
      }

      return (
        <GuessPhase
          room={room}
          round={currentRound}
          playerRound={currentPlayerRound}
          assignedPlayerRound={assignedPlayerRound}
          assignedPlayer={assignedPlayer}
          isHost={isHost}
          onSubmitGuess={handleSubmitGuess}
          onExtendTime={handleExtendTime}
        />
      );
    }

    // Reveal phase (TODO)
    if (room.currentPhase === 'reveal') {
      return (
        <div className="min-h-screen bg-fridge flex items-center justify-center">
          <div className="text-text-dark text-xl">
            Reveal phase coming soon...
          </div>
        </div>
      );
    }

    // Unknown phase
    return (
      <div className="min-h-screen bg-fridge flex items-center justify-center">
        <div className="text-text-dark text-xl">
          Game in progress... (Phase: {room.currentPhase})
        </div>
      </div>
    );
  }

  if (room.status === 'finished') {
    // TODO: Render results component
    return (
      <div className="min-h-screen bg-fridge flex items-center justify-center">
        <div className="text-text-dark text-xl">Game finished!</div>
      </div>
    );
  }

  return null;
}
