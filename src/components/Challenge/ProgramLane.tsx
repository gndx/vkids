'use client';

import { useRef, useCallback } from 'react';
import type { ProgramEntry, ActionId } from '@/types/actions';
import { ACTION_CATALOG } from '@/types/actions';
import { GameUIState } from '@/modules/ui/ui-state';

interface ProgramLaneProps {
  /** Entradas del programa actual */
  program: ProgramEntry[];
  /** Índice del bloque en ejecución (-1 si no corre) */
  currentStep: number;
  /** Índice del bloque con error (-1 si no hay) */
  errorStep: number;
  /** Estado de la UI */
  uiState: GameUIState;
  /** Máximo de bloques */
  maxBlocks: number;
  /** Callback para eliminar un bloque (tap en carril) */
  onRemoveBlock: (instanceId: string) => void;
  /** Callback para reordenar bloques */
  onReorderBlock: (fromIndex: number, toIndex: number) => void;
  /** Callback para abrir selector de repeat */
  onRepeatTap?: (instanceId: string, currentCount: number) => void;
}

/**
 * Carril donde el niño coloca bloques en orden (su "programa").
 *
 * - Tap en un bloque del carril → lo elimina.
 * - Bloques resaltados durante la ejecución.
 * - Bloque con error resaltado al fallar.
 * - Slots vacíos visibles para indicar capacidad.
 */
export function ProgramLane({
  program,
  currentStep,
  errorStep,
  uiState,
  maxBlocks,
  onRemoveBlock,
  onReorderBlock,
  onRepeatTap,
}: ProgramLaneProps) {
  const isRunning = uiState === GameUIState.RUNNING;
  const dragIndexRef = useRef<number | null>(null);

  const handleDragStart = useCallback((index: number) => {
    if (isRunning) return;
    dragIndexRef.current = index;
  }, [isRunning]);

  const handleDragOver = useCallback(
    (e: React.DragEvent, index: number) => {
      e.preventDefault();
      if (dragIndexRef.current === null || dragIndexRef.current === index) return;
    },
    [],
  );

  const handleDrop = useCallback(
    (index: number) => {
      if (dragIndexRef.current === null || dragIndexRef.current === index) return;
      onReorderBlock(dragIndexRef.current, index);
      dragIndexRef.current = null;
    },
    [onReorderBlock],
  );

  const emptySlots = maxBlocks - program.length;

  return (
    <div className="w-full" aria-label="Tu programa">
      {/* Carril horizontal scrollable */}
      <div
        className={`
          flex items-center gap-2 p-3 min-h-[76px]
          overflow-x-auto overflow-y-hidden
          rounded-(--radius-block) 
          bg-foreground/5 border-2 border-dashed
          ${program.length === 0 ? 'border-foreground/15' : 'border-accent-secondary/30'}
          transition-colors duration-300
        `}
      >
        {/* Bloques del programa */}
        {program.map((entry, index) => {
          const block = ACTION_CATALOG[entry.actionId as ActionId];
          const isCurrent = isRunning && index === currentStep;
          const isError = errorStep === index;

          return (
            <div
              key={entry.instanceId}
              className="shrink-0 relative"
              draggable={!isRunning}
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDrop={() => handleDrop(index)}
            >
              <button
                disabled={isRunning}
                onClick={() => {
                  if (block.isCompound && onRepeatTap) {
                    onRepeatTap(entry.instanceId, entry.repeatCount ?? 2);
                  } else {
                    onRemoveBlock(entry.instanceId);
                  }
                }}
                className={`
                  action-block
                  ${block.color}
                  ${isCurrent ? 'ring-4 ring-accent-warning scale-110 shadow-lg' : ''}
                  ${isError ? 'ring-4 ring-accent-danger animate-shake' : ''}
                  ${!isRunning ? 'hover:ring-2 hover:ring-accent-danger/50' : ''}
                  transition-all duration-200
                  touch-manipulation
                `}
                aria-label={`Bloque ${index + 1}: ${block.id}`}
              >
                <span className="pointer-events-none" role="img" aria-hidden="true">
                  {block.icon}
                </span>
              </button>

              {/* Badge de repeat count */}
              {entry.repeatCount && entry.repeatCount > 1 && (
                <span
                  className="
                    absolute -top-1 -right-1 
                    w-6 h-6 rounded-full
                    bg-violet-600 text-white text-xs font-bold
                    flex items-center justify-center
                    shadow-md
                  "
                >
                  {'•'.repeat(Math.min(entry.repeatCount, 5))}
                </span>
              )}

              {/* Indicador de "quitar" (X sutil) */}
              {!isRunning && (
                <span
                  className="
                    absolute -top-1.5 -left-1.5 
                    w-5 h-5 rounded-full
                    bg-accent-danger text-white text-xs
                    flex items-center justify-center
                    opacity-0 group-hover:opacity-100
                    pointer-events-none
                    shadow
                  "
                >
                  ✕
                </span>
              )}
            </div>
          );
        })}

        {/* Slots vacíos */}
        {Array.from({ length: emptySlots }).map((_, i) => (
          <div
            key={`empty-${i}`}
            className="
              shrink-0
              w-(--touch-target) h-(--touch-target)
              rounded-(--radius-block)
              border-2 border-dashed border-foreground/10
              flex items-center justify-center
            "
          >
            <span className="text-foreground/15 text-xl">+</span>
          </div>
        ))}

        {/* Placeholder cuando vacío */}
        {program.length === 0 && emptySlots > 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-4xl opacity-20 animate-pulse">👆</span>
          </div>
        )}
      </div>
    </div>
  );
}
