// Hook for managing magnet state (pool vs placed)
import { useState, useCallback, useMemo } from 'react';
import { getRandomMagnetColor, getRandomRotation } from '@/components/game/Magnet';
import type { MagnetPosition } from '@/types/game';

export interface MagnetData {
  id: string;
  word: string;
  wordIndex: number; // Original position in word pool grid
  rotation: number;
  color: string;
  isPlaced: boolean;
  x?: number; // X position on canvas (for placed magnets)
  y?: number; // Y position on canvas (for placed magnets)
}

export function useMagnetState(wordPool: string[]) {
  const [magnets, setMagnets] = useState<MagnetData[]>(() =>
    wordPool.map((word, index) => ({
      id: `magnet_${index}`,
      word,
      wordIndex: index,
      rotation: getRandomRotation(),
      color: getRandomMagnetColor(index),
      isPlaced: false,
    }))
  );

  // Get magnets in pool (not placed), sorted by original index
  const poolMagnets = useMemo(
    () => magnets
      .filter((m) => !m.isPlaced)
      .sort((a, b) => a.wordIndex - b.wordIndex),
    [magnets]
  );

  // Get placed magnets
  const placedMagnets = useMemo(
    () => magnets.filter((m) => m.isPlaced),
    [magnets]
  );

  // Place a magnet from pool to construction zone at specific position
  const placeMagnet = useCallback((magnetId: string, x?: number, y?: number) => {
    setMagnets((prev) =>
      prev.map((m) =>
        m.id === magnetId
          ? { ...m, isPlaced: true, x: x ?? 100, y: y ?? 100 }
          : m
      )
    );
  }, []);

  // Return a magnet from construction zone back to pool
  const returnMagnet = useCallback((magnetId: string) => {
    setMagnets((prev) =>
      prev.map((m) =>
        m.id === magnetId ? { ...m, isPlaced: false, x: undefined, y: undefined } : m
      )
    );
  }, []);

  // Update magnet position on canvas
  const updateMagnetPosition = useCallback((magnetId: string, x: number, y: number) => {
    setMagnets((prev) =>
      prev.map((m) => (m.id === magnetId ? { ...m, x, y } : m))
    );
  }, []);

  // Get magnet arrangement for saving to database
  const getMagnetArrangement = useCallback((): MagnetPosition[] => {
    return placedMagnets.map((m) => ({
      wordIndex: m.wordIndex,
      x: m.x ?? 0,
      y: m.y ?? 0,
      rotation: m.rotation,
    }));
  }, [placedMagnets]);

  // Load magnet arrangement from database
  const loadMagnetArrangement = useCallback((arrangement: MagnetPosition[]) => {
    setMagnets((prev) => {
      const updated = [...prev];

      // Mark all as not placed first
      updated.forEach((m) => {
        m.isPlaced = false;
        m.x = undefined;
        m.y = undefined;
      });

      // Then place magnets according to arrangement with their positions
      arrangement.forEach((pos) => {
        const magnet = updated.find((m) => m.wordIndex === pos.wordIndex);
        if (magnet) {
          magnet.isPlaced = true;
          magnet.x = pos.x;
          magnet.y = pos.y;
        }
      });

      return updated;
    });
  }, []);

  // Clear all placed magnets (return all to pool)
  const clearAll = useCallback(() => {
    setMagnets((prev) =>
      prev.map((m) => ({ ...m, isPlaced: false, x: undefined, y: undefined }))
    );
  }, []);

  return {
    magnets,
    poolMagnets,
    placedMagnets,
    placeMagnet,
    returnMagnet,
    updateMagnetPosition,
    clearAll,
    getMagnetArrangement,
    loadMagnetArrangement,
  };
}
