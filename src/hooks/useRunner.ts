'use client';

import { useState, useCallback, useEffect } from 'react';
import type { LevelDefinition } from '@/types/level';
import type { ProgramEntry } from '@/types/actions';

import {
  RunnerEngine,
  RunnerStatus,
  DEFAULT_RUNNER_CONFIG,
} from '@/modules/runner';
import type {
  RunnerConfig,
  RunnerState,
  RunnerEvent,
  WorldSnapshot,
  FailPayload,
} from '@/modules/runner';

/* ══════════════════════════════════════════════════════════════
 *  Opciones del hook
 * ══════════════════════════════════════════════════════════════ */

export interface UseRunnerOptions {
  /** Configuración del runner */
  config?: Partial<RunnerConfig>;
  /** Callback cuando se emite un evento */
  onEvent?: (event: RunnerEvent) => void;
  /** Callback cuando el runner completa (éxito) */
  onSuccess?: (snapshot: WorldSnapshot) => void;
  /** Callback cuando el runner falla */
  onFail?: (snapshot: WorldSnapshot, failInfo: FailPayload | undefined) => void;
  /** Callback en cada snapshot (para animaciones granulares) */
  onSnapshot?: (snapshot: WorldSnapshot) => void;
}

/* ══════════════════════════════════════════════════════════════
 *  Estado expuesto por el hook
 * ══════════════════════════════════════════════════════════════ */

export interface UseRunnerReturn {
  /** Estado actual del runner */
  runnerState: RunnerState;
  /** Snapshot actual del mundo (posición, entidades, etc.) */
  worldSnapshot: WorldSnapshot | null;
  /** ¿Está ejecutando? */
  isRunning: boolean;
  /** ¿Terminó con éxito? */
  isSuccess: boolean;
  /** ¿Terminó con fallo? */
  isFailed: boolean;
  /** ¿Está listo para ejecutar? */
  isReady: boolean;
  /** Índice del bloque actual en ejecución */
  currentBlock: number;
  /** Índice del bloque que falló */
  failedBlock: number;
  /** Ejecutar el programa */
  run: (program: ProgramEntry[]) => Promise<WorldSnapshot | undefined>;
  /** Abortar la ejecución */
  abort: () => void;
  /** Reset suave (conserva programa) */
  reset: () => void;
  /** Referencia al engine (para uso avanzado) */
  engine: RunnerEngine;
}

/* ══════════════════════════════════════════════════════════════
 *  Hook
 * ══════════════════════════════════════════════════════════════ */

/**
 * Hook React que envuelve el RunnerEngine.
 *
 * Conecta el motor de ejecución con el ciclo de vida de React:
 * - Crea/destruye el engine automáticamente.
 * - Carga el nivel cuando cambia.
 * - Expone estado reactivo (useState) para la UI.
 * - Emite callbacks para integrar con audio, analytics, etc.
 *
 * @example
 * ```tsx
 * const runner = useRunner(level, {
 *   config: { stepDelayMs: 500 },
 *   onSuccess: (snap) => setSuccess(),
 *   onFail: (snap, info) => setFail(info?.failedAtBlock),
 * });
 *
 * // En el botón play:
 * await runner.run(program);
 * ```
 */
export function useRunner(
  level: LevelDefinition | null,
  options: UseRunnerOptions = {},
): UseRunnerReturn {
  const { config, onEvent, onSuccess, onFail, onSnapshot } = options;

  /* ── Engine (lazy init, estable durante el ciclo de vida) ─── */
  const [engine] = useState(
    () =>
      new RunnerEngine({
        ...DEFAULT_RUNNER_CONFIG,
        ...config,
      }),
  );

  /* ── Estado reactivo ──────────────────── */
  const [runnerState, setRunnerState] = useState<RunnerState>({
    status: RunnerStatus.READY,
    currentStep: 0,
    totalSteps: 0,
    success: false,
  });

  const [worldSnapshot, setWorldSnapshot] = useState<WorldSnapshot | null>(null);

  /* ── Sync callback refs en useEffect (no en render) ── */
  useEffect(() => {
    const unsubState = engine.onStateChange((state) => {
      setRunnerState(state);
    });

    const unsubSnapshot = engine.onSnapshot((snapshot) => {
      setWorldSnapshot(snapshot);
      onSnapshot?.(snapshot);
    });

    const unsubEvent = engine.onEvent((event) => {
      onEvent?.(event);

      // Callbacks de éxito/fallo
      if (event.type === 'success') {
        const snap = engine.getWorldSnapshot();
        if (snap) onSuccess?.(snap);
      }
      if (event.type === 'fail') {
        const snap = engine.getWorldSnapshot();
        if (snap) {
          onFail?.(snap, event.payload as FailPayload | undefined);
        }
      }
    });

    return () => {
      unsubState();
      unsubSnapshot();
      unsubEvent();
    };
  }, [engine, onEvent, onSuccess, onFail, onSnapshot]);

  /* ── Cargar nivel cuando cambia ────────── */
  useEffect(() => {
    if (level) {
      engine.load(level);
    }
  }, [engine, level]);

  /* ── Cleanup al desmontar ──────────────── */
  useEffect(() => {
    return () => {
      engine.destroy();
    };
  }, [engine]);

  /* ── Actions ──────────────────────────── */
  const run = useCallback(
    async (program: ProgramEntry[]): Promise<WorldSnapshot | undefined> => {
      try {
        const result = await engine.run(program);
        return result;
      } catch (err) {
        console.error('[useRunner] Error al ejecutar:', err);
        return undefined;
      }
    },
    [engine],
  );

  const abort = useCallback(() => {
    engine.abort();
  }, [engine]);

  const reset = useCallback(() => {
    engine.reset();
  }, [engine]);

  /* ── Derivados ────────────────────────── */
  const isRunning = runnerState.status === RunnerStatus.RUNNING;
  const isSuccess =
    runnerState.status === RunnerStatus.DONE && runnerState.success;
  const isFailed =
    runnerState.status === RunnerStatus.DONE && !runnerState.success;
  const isReady = runnerState.status === RunnerStatus.READY;
  const currentBlock = worldSnapshot?.currentBlock ?? -1;
  const failedBlock = worldSnapshot?.failedAtBlock ?? -1;

  return {
    runnerState,
    worldSnapshot,
    isRunning,
    isSuccess,
    isFailed,
    isReady,
    currentBlock,
    failedBlock,
    run,
    abort,
    reset,
    engine,
  };
}
