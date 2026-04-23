// Magnet board - combines word pool and construction zone
'use client';

import React, { useEffect } from 'react';
import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { WordPool } from './WordPool';
import { ConstructionZone } from './ConstructionZone';
import { useMagnetState } from '@/hooks/useMagnetState';
import type { MagnetPosition } from '@/types/game';

interface MagnetBoardProps {
  wordPool: string[];
  secretPrompt: string;
  initialArrangement?: MagnetPosition[];
  onArrangementChange?: (arrangement: MagnetPosition[]) => void;
  isReadOnly?: boolean;
}

export function MagnetBoard({
  wordPool,
  secretPrompt,
  initialArrangement,
  onArrangementChange,
  isReadOnly = false,
}: MagnetBoardProps) {
  const {
    magnets,
    placedMagnets,
    placeMagnet,
    returnMagnet,
    updateMagnetPosition,
    clearAll,
    getMagnetArrangement,
    loadMagnetArrangement,
  } = useMagnetState(wordPool);

  // Load initial arrangement if provided
  useEffect(() => {
    if (initialArrangement && initialArrangement.length > 0) {
      loadMagnetArrangement(initialArrangement);
    }
  }, [initialArrangement, loadMagnetArrangement]);

  // Notify parent of arrangement changes - use JSON string to avoid infinite loops
  useEffect(() => {
    if (onArrangementChange) {
      const arrangement = getMagnetArrangement();
      onArrangementChange(arrangement);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(placedMagnets.map(m => ({ id: m.id, x: m.x, y: m.y }))), onArrangementChange]);

  // Configure sensors for drag-and-drop
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 3, // Reduced threshold for easier dragging
      },
    })
  );

  // Handle drag start
  const handleDragStart = (event: any) => {
    console.log('🟢 Drag START:', {
      id: event.active.id,
      source: event.active.data.current?.source,
    });
  };

  // Handle drag end
  const handleDragEnd = (event: any) => {
    const { active, delta, over } = event;
    const activeData = active.data.current;

    console.log('Drag end:', {
      id: active.id,
      source: activeData?.source,
      delta,
      over: over?.id,
    });

    if (activeData?.source === 'canvas') {
      // Moving existing magnet on canvas
      const magnet = placedMagnets.find((m) => m.id === active.id);
      console.log('🔵 Moving canvas magnet:', { magnet, currentX: magnet?.x, currentY: magnet?.y, deltaX: delta.x, deltaY: delta.y });

      if (magnet) {
        const canvasElement = document.getElementById('construction-canvas');
        if (canvasElement) {
          const rect = canvasElement.getBoundingClientRect();
          const newX = (magnet.x ?? 0) + delta.x;
          const newY = (magnet.y ?? 0) + delta.y;

          console.log('📍 New position calculated:', { newX, newY });

          // Clamp to canvas bounds with padding
          const clampedX = Math.max(10, Math.min(newX, rect.width - 100));
          const clampedY = Math.max(10, Math.min(newY, rect.height - 50));

          console.log('✅ Updating to clamped position:', { clampedX, clampedY });
          updateMagnetPosition(active.id as string, clampedX, clampedY);
        } else {
          console.log('❌ Canvas element not found');
        }
      } else {
        console.log('❌ Magnet not found in placedMagnets');
      }
    } else if (over?.id === 'canvas') {
      // Dropping from pool onto canvas - calculate actual drop position
      console.log('Dropping from pool onto canvas');
      const activeRect = active.rect.current.translated;
      const canvasElement = document.getElementById('construction-canvas');

      if (canvasElement && activeRect) {
        const canvasRect = canvasElement.getBoundingClientRect();

        // Calculate position relative to canvas
        // activeRect is in viewport coordinates, convert to canvas coordinates
        const x = activeRect.left - canvasRect.left + (activeRect.width / 2);
        const y = activeRect.top - canvasRect.top + (activeRect.height / 2);

        console.log('Drop position calculated:', { x, y, activeRect, canvasRect });

        // Clamp to canvas bounds with padding
        const clampedX = Math.max(10, Math.min(x, canvasRect.width - 100));
        const clampedY = Math.max(10, Math.min(y, canvasRect.height - 50));

        console.log('Clamped drop position:', { clampedX, clampedY });
        placeMagnet(active.id as string, clampedX, clampedY);
      } else {
        console.log('Missing data for drop calculation:', { canvasElement: !!canvasElement, activeRect });
      }
    } else {
      console.log('Dropped outside canvas, ignoring');
    }
  };

  // Handle tapping a word in the pool (add to center of canvas with slight randomness)
  const handlePoolMagnetClick = (magnetId: string) => {
    // Place near center with small random offset to avoid stacking
    const randomX = 180 + Math.random() * 100; // 180-280px
    const randomY = 120 + Math.random() * 80; // 120-200px
    placeMagnet(magnetId, randomX, randomY);
  };

  if (isReadOnly) {
    // Read-only mode for viewing other players' notes
    return (
      <div className="space-y-4">
        <ConstructionZone
          magnets={placedMagnets}
          onRemoveMagnet={() => {}}
          isReadOnly={true}
        />
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="space-y-4">
        {/* Secret Prompt */}
        <div className="bg-magnet-lavender bg-opacity-50 p-4 rounded-lg">
          <div className="text-sm text-text-dark opacity-70 mb-1">Your Secret Prompt:</div>
          <div className="text-lg font-semibold text-text-dark">{secretPrompt}</div>
        </div>

        {/* Construction Zone */}
        <div>
          <div className="text-sm text-text-dark opacity-70 mb-2">
            Your Message (drag to reposition, click to remove)
          </div>
          <ConstructionZone
            magnets={placedMagnets}
            onRemoveMagnet={returnMagnet}
            onClear={clearAll}
          />
        </div>

        {/* Word Pool */}
        <div>
          <div className="text-sm text-text-dark opacity-70 mb-2">
            Available Words (tap or drag onto canvas)
          </div>
          <WordPool allMagnets={magnets} onMagnetClick={handlePoolMagnetClick} />
        </div>
      </div>
    </DndContext>
  );
}
