'use client';

import { useCallback, useRef } from 'react';
import type { LevelDefinition } from '@/types/level';
import type { ProgramEntry, ActionId } from '@/types/actions';
import type { GridPosition, Direction } from '@/types/grid';
import { moveInDirection, turnLeft, turnRight, positionsEqual } from '@/types/grid';

/**
 * Estado intermedio durante la simulación.
 */
export interface SimulationSnapshot {
  position: GridPosition;
  direction: Direction;
  createdItems: number;
  step: number;
  done: boolean;
  success: boolean;
  failedAtStep: number;
}

interface UseMiniRunnerOptions {
  /** ms entre cada paso de la simulación */
  stepDelayMs?: number;
}

/**
 * Mini-runner que interpreta la secuencia de bloques y calcula la animación.
 *
 * Fase 2 se centra en la UI; este runner es simplificado y determinista.
 * El runner completo (Fase 3) usará requestAnimationFrame y eventos.
 *
 * Flujo:
 * 1. `run()` recibe el nivel + programa.
 * 2. Calcula todos los snapshots (posiciones del personaje por paso).
 * 3. Emite snapshots uno a uno con delay para la animación.
 * 4. Al terminar, reporta éxito o fallo.
 */
export function useMiniRunner(options: UseMiniRunnerOptions = {}) {
  const { stepDelayMs = 600 } = options;
  const abortRef = useRef<AbortController | null>(null);

  /**
   * Expande el programa resolviendo REPEATs.
   */
  function expandProgram(program: ProgramEntry[]): ActionId[] {
    const expanded: ActionId[] = [];
    for (const entry of program) {
      if (entry.actionId === 'REPEAT') {
        // REPEAT repite la acción anterior N veces (total)
        const prevAction = expanded[expanded.length - 1];
        if (prevAction) {
          const extraTimes = (entry.repeatCount ?? 2) - 1;
          for (let i = 0; i < extraTimes; i++) {
            expanded.push(prevAction);
          }
        }
      } else {
        expanded.push(entry.actionId);
      }
    }
    return expanded;
  }

  /**
   * Simula toda la ejecución y devuelve los snapshots.
   */
  function simulate(
    level: LevelDefinition,
    program: ProgramEntry[],
  ): SimulationSnapshot[] {
    const actions = expandProgram(program);
    const { gridSize, playerStart, playerStartDirection, goal, obstacles } = level;

    let pos: GridPosition = { ...playerStart };
    let dir: Direction = playerStartDirection;
    let items = 0;

    const snapshots: SimulationSnapshot[] = [
      {
        position: { ...pos },
        direction: dir,
        createdItems: items,
        step: -1,
        done: false,
        success: false,
        failedAtStep: -1,
      },
    ];

    for (let i = 0; i < actions.length; i++) {
      const action = actions[i];
      let failed = false;

      switch (action) {
        case 'MOVE': {
          const next = moveInDirection(pos, dir);
          // Colisión con bordes
          if (
            next.col < 0 ||
            next.col >= gridSize.cols ||
            next.row < 0 ||
            next.row >= gridSize.rows
          ) {
            failed = true;
            break;
          }
          // Colisión con obstáculos
          if (obstacles.some((o) => positionsEqual(o, next))) {
            failed = true;
            break;
          }
          pos = next;
          break;
        }

        case 'TURN_LEFT':
          dir = turnLeft(dir);
          break;

        case 'TURN_RIGHT':
          dir = turnRight(dir);
          break;

        case 'WAIT':
        case 'WAIT_GREEN':
        case 'LOOK':
          // En Fase 2 estos se simulan como no-ops (el runner de Fase 3 los animará)
          break;

        case 'BLOW':
          items++;
          break;

        default:
          break;
      }

      if (failed) {
        snapshots.push({
          position: { ...pos },
          direction: dir,
          createdItems: items,
          step: i,
          done: true,
          success: false,
          failedAtStep: i,
        });
        return snapshots;
      }

      // Verificar éxito
      let success = false;
      if (goal.type === 'reach_target' && goal.targetPosition) {
        success = positionsEqual(pos, goal.targetPosition);
      } else if (goal.type === 'create_items' && goal.requiredCount) {
        success = items >= goal.requiredCount;
      }

      snapshots.push({
        position: { ...pos },
        direction: dir,
        createdItems: items,
        step: i,
        done: i === actions.length - 1 || success,
        success,
        failedAtStep: -1,
      });

      if (success) return snapshots;
    }

    // Si llegó al final sin éxito → fallo
    const last = snapshots[snapshots.length - 1];
    if (!last.success) {
      last.done = true;
      last.failedAtStep = actions.length - 1;
    }

    return snapshots;
  }

  /**
   * Ejecuta la simulación paso a paso, emitiendo callbacks.
   */
  const run = useCallback(
    async (
      level: LevelDefinition,
      program: ProgramEntry[],
      callbacks: {
        onStep: (snapshot: SimulationSnapshot) => void;
        onComplete: (snapshot: SimulationSnapshot) => void;
      },
    ) => {
      // Cancelar ejecución anterior
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const snapshots = simulate(level, program);

      for (let i = 0; i < snapshots.length; i++) {
        if (controller.signal.aborted) return;

        const snap = snapshots[i];

        if (i > 0) {
          // Delay entre pasos para animación
          await new Promise<void>((resolve) => {
            const timer = setTimeout(resolve, stepDelayMs);
            controller.signal.addEventListener('abort', () => {
              clearTimeout(timer);
              resolve();
            });
          });
        }

        if (controller.signal.aborted) return;

        if (snap.done) {
          callbacks.onComplete(snap);
        } else {
          callbacks.onStep(snap);
        }
      }
    },
    [stepDelayMs],
  );

  const abort = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return { run, abort, simulate, expandProgram };
}
