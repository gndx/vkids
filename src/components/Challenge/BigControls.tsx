'use client';

import { GameUIState } from '@/modules/ui/ui-state';

interface BigControlsProps {
  uiState: GameUIState;
  /** ¿Se puede ejecutar el programa? */
  canRun: boolean;
  /** ¿Hay bloques en el programa? */
  hasBlocks: boolean;
  /** Callback para ejecutar */
  onPlay: () => void;
  /** Callback para limpiar el programa */
  onClear: () => void;
  /** Callback para reintentar después de éxito/fallo */
  onReset: () => void;
  /** Callback para repetir audio de instrucciones */
  onReplayAudio: () => void;
  /** Callback para ir al siguiente nivel (solo en SUCCESS) */
  onNextLevel?: () => void;
}

/**
 * Controles grandes para el niño:
 * - ▶️  Botón de play (ejecutar programa)
 * - 🎧  Repetir instrucciones de audio
 * - 🗑️  Limpiar programa (trash)
 * - ➡️  Siguiente nivel (solo tras éxito)
 *
 * Los botones son extra grandes para dedos pequeños.
 */
export function BigControls({
  uiState,
  canRun,
  hasBlocks,
  onPlay,
  onClear,
  onReset,
  onReplayAudio,
  onNextLevel,
}: BigControlsProps) {
  const isRunning = uiState === GameUIState.RUNNING;
  const isSuccess = uiState === GameUIState.SUCCESS;
  const isFail = uiState === GameUIState.FAIL;

  return (
    <div className="flex items-center justify-center gap-4">
      {/* Botón Replay Audio 🎧 */}
      <button
        onClick={onReplayAudio}
        disabled={isRunning}
        className={`
          w-14 h-14 rounded-full
          flex items-center justify-center text-2xl
          bg-accent-secondary/20 
          ${isRunning ? 'opacity-30 cursor-not-allowed' : 'active:scale-90'}
          transition-all duration-150
          touch-manipulation
        `}
        aria-label="Repetir instrucciones"
      >
        🎧
      </button>

      {/* Botón Trash 🗑️ */}
      {hasBlocks && !isRunning && !isSuccess && (
        <button
          onClick={onClear}
          className="
            w-14 h-14 rounded-full
            flex items-center justify-center text-2xl
            bg-accent-danger/15
            active:scale-90
            transition-all duration-150
            touch-manipulation
          "
          aria-label="Borrar programa"
        >
          🗑️
        </button>
      )}

      {/* Botón PLAY ▶️ — el principal */}
      {!isSuccess && !isFail && (
        <button
          onClick={onPlay}
          disabled={!canRun || isRunning}
          className={`
            play-button
            ${!canRun || isRunning ? 'opacity-40 cursor-not-allowed scale-90' : 'animate-subtle-pulse'}
            touch-manipulation
          `}
          aria-label="Ejecutar programa"
        >
          {isRunning ? (
            <span className="animate-spin">⏳</span>
          ) : (
            '▶️'
          )}
        </button>
      )}

      {/* Botón REINTENTAR tras fallo */}
      {isFail && (
        <button
          onClick={onReset}
          className="
            play-button
            bg-accent-warning
            animate-subtle-pulse
            touch-manipulation
          "
          aria-label="Intentar de nuevo"
        >
          🔄
        </button>
      )}

      {/* Botón SIGUIENTE NIVEL tras éxito */}
      {isSuccess && onNextLevel && (
        <button
          onClick={onNextLevel}
          className="
            play-button
            bg-accent-success
            animate-subtle-pulse
            touch-manipulation
          "
          aria-label="Siguiente nivel"
        >
          ➡️
        </button>
      )}

      {/* Botón REPETIR NIVEL tras éxito */}
      {isSuccess && (
        <button
          onClick={onReset}
          className="
            w-14 h-14 rounded-full
            flex items-center justify-center text-2xl
            bg-accent-warning/30
            active:scale-90
            transition-all duration-150
            touch-manipulation
          "
          aria-label="Repetir nivel"
        >
          🔁
        </button>
      )}
    </div>
  );
}
