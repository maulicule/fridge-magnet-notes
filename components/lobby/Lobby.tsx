// Lobby component - pre-game room
'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatRoomCode } from '@/lib/room-utils';
import type { Room, Player } from '@/types/game';

interface LobbyProps {
  room: Room;
  players: Player[];
  currentPlayer: Player;
  isHost: boolean;
  onStartGame: () => void;
  onToggleSpectator: () => void;
  onKickPlayer: (playerId: string) => void;
  onUpdateSettings: (settings: Partial<Room['settings']>) => void;
}

export function Lobby({
  room,
  players,
  currentPlayer,
  isHost,
  onStartGame,
  onToggleSpectator,
  onKickPlayer,
  onUpdateSettings,
}: LobbyProps) {
  const [showSettings, setShowSettings] = useState(false);

  const activePlayers = players.filter((p) => !p.isSpectator);
  const spectators = players.filter((p) => p.isSpectator);
  const canStart = activePlayers.length >= 2;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(room.code);
    // TODO: Show toast notification
  };

  return (
    <div className="min-h-screen bg-fridge p-4 flex items-center justify-center">
      <div className="w-full max-w-2xl space-y-4">
        {/* Room Code Card */}
        <Card>
          <div className="text-center">
            <h2 className="text-xl font-bold text-text-dark mb-2">Room Code</h2>
            <div className="flex items-center justify-center gap-3">
              <div className="text-4xl font-bold text-text-dark tracking-wider">
                {formatRoomCode(room.code)}
              </div>
              <Button size="sm" variant="secondary" onClick={handleCopyCode}>
                Copy
              </Button>
            </div>
            <p className="text-sm text-text-dark opacity-60 mt-2">
              Share this code with your friends to join
            </p>
          </div>
        </Card>

        {/* Players List */}
        <Card>
          <h3 className="text-xl font-bold text-text-dark mb-4">
            Players ({activePlayers.length})
          </h3>
          <div className="space-y-2">
            {activePlayers.map((player) => (
              <div
                key={player.id}
                className="flex items-center justify-between p-3 bg-white rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium text-text-dark">
                    {player.username}
                  </span>
                  {player.id === room.hostId && (
                    <span className="text-xl" title="Host">
                      👑
                    </span>
                  )}
                  {player.id === currentPlayer.id && (
                    <span className="text-sm text-magnet-coral">(You)</span>
                  )}
                </div>
                <div className="flex gap-2">
                  {player.id === currentPlayer.id && (
                    <Button size="sm" variant="secondary" onClick={onToggleSpectator}>
                      Become Spectator
                    </Button>
                  )}
                  {isHost && player.id !== currentPlayer.id && (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => onKickPlayer(player.id)}
                    >
                      Kick
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {spectators.length > 0 && (
            <>
              <h4 className="text-lg font-bold text-text-dark mt-4 mb-2">
                Spectators ({spectators.length})
              </h4>
              <div className="space-y-2">
                {spectators.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center justify-between p-3 bg-white bg-opacity-50 rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-text-dark opacity-75">
                        {player.username}
                      </span>
                      {player.id === currentPlayer.id && (
                        <span className="text-sm text-magnet-coral">(You)</span>
                      )}
                    </div>
                    {player.id === currentPlayer.id && (
                      <Button size="sm" variant="secondary" onClick={onToggleSpectator}>
                        Become Player
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>

        {/* Settings (Host Only) */}
        {isHost && (
          <Card>
            <div className="space-y-4">
              <button
                className="w-full text-left font-bold text-text-dark flex justify-between items-center"
                onClick={() => setShowSettings(!showSettings)}
              >
                <span>Game Settings</span>
                <span>{showSettings ? '▼' : '▶'}</span>
              </button>

              {showSettings && (
                <div className="space-y-4 pt-2">
                  <div>
                    <label className="block text-sm font-medium text-text-dark mb-2">
                      Number of Rounds: {room.settings.totalRounds}
                    </label>
                    <input
                      type="range"
                      min="3"
                      max="10"
                      value={room.settings.totalRounds}
                      onChange={(e) =>
                        onUpdateSettings({ totalRounds: parseInt(e.target.value) })
                      }
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-text-dark opacity-60">
                      <span>3</span>
                      <span>10</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-text-dark">
                      Spectators can vote on style points
                    </label>
                    <input
                      type="checkbox"
                      checked={room.settings.spectatorsCanVote}
                      onChange={(e) =>
                        onUpdateSettings({ spectatorsCanVote: e.target.checked })
                      }
                      className="w-5 h-5"
                    />
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Start Game Button (Host Only) */}
        {isHost && (
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            disabled={!canStart}
            onClick={onStartGame}
          >
            {canStart
              ? 'Start Game'
              : `Waiting for players (${activePlayers.length}/2)`}
          </Button>
        )}

        {!isHost && (
          <Card>
            <p className="text-center text-text-dark opacity-75">
              Waiting for host to start the game...
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
