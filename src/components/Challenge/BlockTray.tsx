'use client';

import type { ActionId, ActionBlock } from '@/types/actions';
import { ACTION_CATALOG } from '@/types/actions';

interface BlockTrayProps {
  /** IDs de acciones permitidas en este nivel */
  allowedActions: ActionId[];
  /** ¿Se pueden agregar más bloques? */
  canAdd: boolean;
  /** Bloques restantes que se pueden colocar */
  blocksRemaining: number;
  /** ¿Los bloques están deshabilitados? (ej: mientras corre el runner) */
  disabled: boolean;
  /** Callback cuando el niño toca un bloque */
  onBlockTap: (actionId: ActionId) => void;
}

/**
 * Bandeja de bloques-ícono disponibles para el nivel.
 *
 * - Solo íconos, sin texto visible.
 * - Targets grandes (≥56px).
 * - Feedback táctil al tocar.
 */
export function BlockTray({
  allowedActions,
  canAdd,
  blocksRemaining,
  disabled,
  onBlockTap,
}: BlockTrayProps) {
  const blocks: ActionBlock[] = allowedActions.map((id) => ACTION_CATALOG[id]);

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Indicador visual de bloques restantes (puntos) */}
      <div className="flex gap-1" aria-label={`${blocksRemaining} bloques restantes`}>
        {Array.from({ length: Math.min(blocksRemaining, 10) }).map((_, i) => (
          <span
            key={i}
            className="w-2 h-2 rounded-full bg-foreground/30"
          />
        ))}
      </div>

      {/* Bloques */}
      <div className="flex flex-wrap justify-center gap-3">
        {blocks.map((block) => (
          <button
            key={block.id}
            disabled={disabled || !canAdd}
            onClick={() => onBlockTap(block.id)}
            className={`
              action-block
              ${block.color}
              ${disabled || !canAdd ? 'opacity-40 scale-90 cursor-not-allowed' : 'hover:scale-105 active:scale-110'}
              transition-all duration-150
              touch-manipulation
            `}
            aria-label={block.audioKey}
          >
            <span className="pointer-events-none" role="img" aria-hidden="true">
              {block.icon}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
