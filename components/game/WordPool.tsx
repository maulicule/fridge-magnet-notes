// Word pool component - displays available magnets in grid with ghosts
import React from 'react';
import { Magnet, GhostMagnet } from './Magnet';
import type { MagnetData } from '@/hooks/useMagnetState';

interface WordPoolProps {
  allMagnets: MagnetData[]; // All magnets including placed ones (for ghosts)
  onMagnetClick?: (magnetId: string) => void;
}

export function WordPool({ allMagnets, onMagnetClick }: WordPoolProps) {
  // Sort by original word index to maintain grid positions
  const sortedMagnets = [...allMagnets].sort((a, b) => a.wordIndex - b.wordIndex);

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 p-4 bg-white bg-opacity-30 rounded-2xl min-h-[200px]">
      {sortedMagnets.map((magnet) => (
        <div key={magnet.id} className="flex items-center justify-center">
          {magnet.isPlaced ? (
            <GhostMagnet word={magnet.word} rotation={magnet.rotation} />
          ) : (
            <Magnet
              id={magnet.id}
              word={magnet.word}
              rotation={magnet.rotation}
              color={magnet.color}
              isPlaced={false}
              onClick={() => onMagnetClick?.(magnet.id)}
              isDraggable={true} // Enable dragging from pool
            />
          )}
        </div>
      ))}
    </div>
  );
}
