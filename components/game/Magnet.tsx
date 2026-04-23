// Individual magnet word tile
import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { magnetColors } from '@/config/design-tokens';

interface MagnetProps {
  id: string;
  word: string;
  rotation: number;
  color: string;
  isPlaced: boolean;
  onClick?: () => void;
  isDraggable?: boolean;
}

export function Magnet({ id, word, rotation, color, isPlaced, onClick, isDraggable = true }: MagnetProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id,
    disabled: !isDraggable, // Only enable dragging if explicitly allowed
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    rotate: `${rotation}deg`,
    backgroundColor: color,
    opacity: isDragging ? 0.5 : 1,
    cursor: onClick ? 'pointer' : isDraggable ? 'grab' : 'default',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        inline-block px-4 py-2 rounded-lg shadow-md
        text-text-dark font-medium select-none
        transition-all duration-200
        ${onClick ? 'hover:scale-105' : isDraggable ? 'active:scale-95' : ''}
        ${isDragging ? 'z-50' : 'z-10'}
      `}
      {...(isDraggable ? listeners : {})}
      {...(isDraggable ? attributes : {})}
      onClick={onClick}
    >
      {word}
    </div>
  );
}

// Ghost magnet - placeholder for used words in pool
interface GhostMagnetProps {
  word: string;
  rotation: number;
}

export function GhostMagnet({ word, rotation }: GhostMagnetProps) {
  const style = {
    rotate: `${rotation}deg`,
  };

  return (
    <div
      style={style}
      className="
        inline-block px-4 py-2 rounded-lg
        border-2 border-dashed border-text-dark
        text-text-dark font-medium select-none
        opacity-30
      "
    >
      {word}
    </div>
  );
}

// Generate a random magnet color
export function getRandomMagnetColor(index: number): string {
  return magnetColors[index % magnetColors.length];
}

// Generate random rotation within range
export function getRandomRotation(): number {
  return Math.random() * 14 - 7; // -7 to +7 degrees
}
