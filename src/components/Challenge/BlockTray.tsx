'use client';

import { useCallback } from 'react';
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
  /** Callback cuando el niño toca un bloque (agrega al programa) */
  onBlockTap: (actionId: ActionId) => void;
  /** Callback para reproducir audio del bloque (sin agregar) */
  onBlockAudio?: (actionId: ActionId) => void;
}

/**
 * Bandeja de bloques-ícono disponibles para el nivel.
 *
 * - Solo íconos, sin texto visible.
 * - Targets grandes (≥56px).
 * - Feedback táctil al tocar.
 * - Tap corto: agrega bloque al programa + reproduce audio.
 * - Long press (500ms): solo reproduce audio sin agregar.
 *
 * Fase 4: Integra audio al hacer tap en cada bloque.
 * El niño puede escuchar "Avanzar", "Girar", etc.
 */
export function BlockTray({
  allowedActions,
  canAdd,
  blocksRemaining,
  disabled,
  onBlockTap,
  onBlockAudio,
}: BlockTrayProps) {
  const blocks: ActionBlock[] = allowedActions.map((id) => ACTION_CATALOG[id]);

  /**
   * Handler para long press: solo reproduce audio sin agregar bloque.
   * Implementación con timer para distinguir tap corto de long press.
   */
  const handleLongPress = useCallback(
    (actionId: ActionId) => {
      onBlockAudio?.(actionId);
    },
    [onBlockAudio],
  );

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
          <BlockButton
            key={block.id}
            block={block}
            disabled={disabled || !canAdd}
            onTap={() => onBlockTap(block.id)}
            onLongPress={() => handleLongPress(block.id)}
          />
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 *  Componente interno: botón de bloque con long press
 * ══════════════════════════════════════════════════════════════ */

interface BlockButtonProps {
  block: ActionBlock;
  disabled: boolean;
  onTap: () => void;
  onLongPress: () => void;
}

/**
 * Botón individual de bloque con soporte para:
 * - Tap corto: agrega al programa.
 * - Long press (500ms): reproduce audio del bloque sin agregar.
 */
function BlockButton({ block, disabled, onTap, onLongPress }: BlockButtonProps) {
  const longPressTimerRef = useCallback(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    let didLongPress = false;

    return {
      start: () => {
        didLongPress = false;
        timer = setTimeout(() => {
          didLongPress = true;
          onLongPress();
        }, 500);
      },
      end: () => {
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
        if (!didLongPress) {
          onTap();
        }
      },
      cancel: () => {
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
      },
      didLongPress: () => didLongPress,
    };
  }, [onTap, onLongPress])();

  return (
    <button
      disabled={disabled}
      onPointerDown={(e) => {
        e.preventDefault();
        if (!disabled) longPressTimerRef.start();
      }}
      onPointerUp={() => {
        if (!disabled) longPressTimerRef.end();
      }}
      onPointerLeave={() => {
        longPressTimerRef.cancel();
      }}
      onPointerCancel={() => {
        longPressTimerRef.cancel();
      }}
      className={`
        action-block
        ${block.color}
        ${disabled ? 'opacity-40 scale-90 cursor-not-allowed' : 'hover:scale-105 active:scale-110'}
        transition-all duration-150
        touch-manipulation select-none
      `}
      aria-label={block.audioKey}
    >
      <span className="pointer-events-none" role="img" aria-hidden="true">
        {block.icon}
      </span>
    </button>
  );
}
