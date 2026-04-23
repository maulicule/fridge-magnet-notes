// Construction zone - freeform canvas for positioning magnets
import React from 'react';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  useDraggable,
  useDroppable,
} from '@dnd-kit/core';
import type { MagnetData } from '@/hooks/useMagnetState';

interface ConstructionZoneProps {
  magnets: MagnetData[];
  onRemoveMagnet: (magnetId: string) => void;
  onClear?: () => void;
  isReadOnly?: boolean;
}

// Draggable magnet on canvas
function CanvasMagnet({
  magnet,
  onRemove,
  isReadOnly = false,
}: {
  magnet: MagnetData;
  onRemove: (id: string) => void;
  isReadOnly?: boolean;
}) {
  const [isDragStarted, setIsDragStarted] = React.useState(false);

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: magnet.id,
    data: { type: 'canvas-magnet', source: 'canvas' },
    disabled: isReadOnly,
  });

  // Reset drag state when drag ends
  React.useEffect(() => {
    if (!isDragging && isDragStarted) {
      // Small delay to prevent click from firing after drag
      setTimeout(() => setIsDragStarted(false), 100);
    } else if (isDragging) {
      setIsDragStarted(true);
    }
  }, [isDragging, isDragStarted]);

  const style = {
    position: 'absolute' as const,
    left: `${magnet.x ?? 0}px`,
    top: `${magnet.y ?? 0}px`,
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0) rotate(${magnet.rotation}deg)`
      : `rotate(${magnet.rotation}deg)`,
    backgroundColor: magnet.color,
    opacity: isDragging ? 0.7 : 1,
    cursor: 'grab',
    zIndex: isDragging ? 1000 : 10,
    touchAction: 'none',
  };

  const handleClick = (e: React.MouseEvent) => {
    if (isReadOnly) return; // Don't allow removal in read-only mode

    e.stopPropagation();
    console.log('🖱️ Click on magnet:', { id: magnet.id, isDragStarted });
    // Only remove if we didn't just finish dragging
    if (!isDragStarted) {
      console.log('🗑️ Removing magnet');
      onRemove(magnet.id);
    } else {
      console.log('⏭️ Skipping remove (was dragging)');
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        inline-block px-4 py-2 rounded-lg shadow-md
        text-text-dark font-medium select-none
        transition-opacity duration-200
        ${isReadOnly ? 'cursor-default' : 'hover:shadow-xl active:cursor-grabbing'}
      `}
      {...(!isReadOnly ? attributes : {})}
      {...(!isReadOnly ? listeners : {})}
      onClick={handleClick}
    >
      {magnet.word}
    </div>
  );
}

export function ConstructionZone({
  magnets,
  onRemoveMagnet,
  onClear,
  isReadOnly = false,
}: ConstructionZoneProps) {
  const { setNodeRef: setDroppableRef, isOver } = useDroppable({
    id: 'canvas',
    data: { type: 'canvas' },
  });

  return (
    <div className="space-y-2">
      {/* Clear button */}
      {magnets.length > 0 && onClear && !isReadOnly && (
        <div className="flex justify-end">
          <button
            onClick={onClear}
            className="text-sm text-text-dark opacity-60 hover:opacity-100 transition-opacity underline"
          >
            Clear all
          </button>
        </div>
      )}

      <div
        id="construction-canvas"
        ref={setDroppableRef}
        className={`
          relative w-full h-[400px] sm:h-[500px]
          p-6 bg-white bg-opacity-40 rounded-2xl
          border-2 ${isReadOnly ? 'border-solid' : 'border-dashed'} transition-colors
          overflow-hidden
          ${isOver && !isReadOnly ? 'border-magnet-coral bg-opacity-50' : 'border-shadow-gray'}
        `}
      >
        {magnets.length === 0 ? (
          <div className="flex items-center justify-center h-full text-text-dark opacity-50 text-center">
            {isReadOnly ? 'No words placed' : 'Tap or drag words here to build your message'}
          </div>
        ) : (
          magnets.map((magnet) => (
            <CanvasMagnet key={magnet.id} magnet={magnet} onRemove={onRemoveMagnet} isReadOnly={isReadOnly} />
          ))
        )}
      </div>
    </div>
  );
}
