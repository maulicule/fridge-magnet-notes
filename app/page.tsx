'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { generateRoomCode, validateRoomCode, validateUsername } from '@/lib/room-utils';

export default function Home() {
  const router = useRouter();
  const [mode, setMode] = useState<'select' | 'create' | 'join'>('select');
  const [username, setUsername] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [errors, setErrors] = useState<{ username?: string; roomCode?: string }>({});

  const handleCreateRoom = () => {
    const trimmedUsername = username.trim();

    // Validate username
    if (!validateUsername(trimmedUsername)) {
      setErrors({ username: 'Username must be 2-20 characters (letters, numbers, spaces only)' });
      return;
    }

    // Generate room code and navigate
    const code = generateRoomCode();
    router.push(`/room/${code}?username=${encodeURIComponent(trimmedUsername)}&isHost=true`);
  };

  const handleJoinRoom = () => {
    const trimmedUsername = username.trim();
    const trimmedCode = roomCode.trim().toUpperCase().replace(/\s/g, '');

    const newErrors: { username?: string; roomCode?: string } = {};

    // Validate username
    if (!validateUsername(trimmedUsername)) {
      newErrors.username = 'Username must be 2-20 characters (letters, numbers, spaces only)';
    }

    // Validate room code
    if (!validateRoomCode(trimmedCode)) {
      newErrors.roomCode = 'Room code must be 6 letters (e.g., ABCDEF)';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Navigate to room
    router.push(`/room/${trimmedCode}?username=${encodeURIComponent(trimmedUsername)}`);
  };

  const resetForm = () => {
    setUsername('');
    setRoomCode('');
    setErrors({});
  };

  return (
    <div className="min-h-screen bg-fridge flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-text-dark mb-2" style={{ fontFamily: 'Fredoka One, sans-serif' }}>
            Fridge Magnets
          </h1>
          <p className="text-lg text-text-dark opacity-80">
            A party game of creative communication
          </p>
        </div>

        <Card>
          {mode === 'select' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-text-dark text-center mb-6">
                Get Started
              </h2>
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={() => setMode('create')}
              >
                Create New Room
              </Button>
              <Button
                variant="secondary"
                size="lg"
                className="w-full"
                onClick={() => setMode('join')}
              >
                Join Existing Room
              </Button>
            </div>
          )}

          {mode === 'create' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-text-dark text-center mb-6">
                Create Room
              </h2>
              <Input
                label="Your Name"
                placeholder="Enter your name"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setErrors({ ...errors, username: undefined });
                }}
                error={errors.username}
                maxLength={20}
              />
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => {
                    setMode('select');
                    resetForm();
                  }}
                >
                  Back
                </Button>
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={handleCreateRoom}
                >
                  Create & Host
                </Button>
              </div>
              <p className="text-sm text-text-dark opacity-60 text-center">
                You'll become the room host and get a shareable room code
              </p>
            </div>
          )}

          {mode === 'join' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-text-dark text-center mb-6">
                Join Room
              </h2>
              <Input
                label="Your Name"
                placeholder="Enter your name"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setErrors({ ...errors, username: undefined });
                }}
                error={errors.username}
                maxLength={20}
              />
              <Input
                label="Room Code"
                placeholder="ABC DEF"
                value={roomCode}
                onChange={(e) => {
                  setRoomCode(e.target.value.toUpperCase());
                  setErrors({ ...errors, roomCode: undefined });
                }}
                error={errors.roomCode}
                maxLength={7}
              />
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => {
                    setMode('select');
                    resetForm();
                  }}
                >
                  Back
                </Button>
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={handleJoinRoom}
                >
                  Join Room
                </Button>
              </div>
              <p className="text-sm text-text-dark opacity-60 text-center">
                Enter the 6-letter code shared by your host
              </p>
            </div>
          )}
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 text-text-dark opacity-60 text-sm">
          <p>A game of creativity, humor, and quick thinking</p>
        </div>
      </div>
    </div>
  );
}
