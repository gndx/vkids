/**
 * Interpreter — expande y recorre el programa del niño bloque a bloque.
 *
 * Responsabilidades:
 * 1. Expandir REPEATs en acciones individuales.
 * 2. Mantener el mapeo entre índice expandido ↔ bloque original.
 * 3. Proveer acceso secuencial a las acciones.
 *
 * El Interpreter NO ejecuta nada — solo prepara la secuencia.
 * La ejecución la maneja el RunnerEngine.
 */

import type { ActionId, ProgramEntry } from '@/types/actions';

/* ══════════════════════════════════════════════════════════════
 *  Tipos del Interpreter
 * ══════════════════════════════════════════════════════════════ */

/**
 * Un paso expandido con referencia al bloque original.
 */
export interface ExpandedStep {
  /** Índice en la secuencia expandida (0-based) */
  index: number;
  /** La acción a ejecutar */
  actionId: ActionId;
  /** Índice del bloque original en el programa del niño */
  originalBlockIndex: number;
  /** ¿Es repetición de un REPEAT? */
  isRepeatIteration: boolean;
  /** Iteración dentro del REPEAT (0-based) */
  repeatIteration: number;
}

/**
 * Programa expandido completo.
 */
export interface ExpandedProgram {
  /** Todos los pasos expandidos */
  steps: ExpandedStep[];
  /** Total de pasos */
  totalSteps: number;
  /** Programa original (referencia) */
  originalProgram: ProgramEntry[];
}

/* ══════════════════════════════════════════════════════════════
 *  Expansión del programa
 * ══════════════════════════════════════════════════════════════ */

/**
 * Expande el programa del niño resolviendo los bloques REPEAT.
 *
 * Ejemplo:
 * ```
 * [MOVE, MOVE, TURN_RIGHT, REPEAT(3)]
 * → [MOVE, MOVE, TURN_RIGHT, TURN_RIGHT, TURN_RIGHT]
 *                              ↑ expansión del REPEAT
 * ```
 *
 * REPEAT repite la acción *inmediatamente anterior* N veces en total.
 * Si REPEAT es el primer bloque, se ignora (no hay acción previa).
 */
export function expandProgram(program: ProgramEntry[]): ExpandedProgram {
  const steps: ExpandedStep[] = [];
  let expandedIndex = 0;

  for (let blockIdx = 0; blockIdx < program.length; blockIdx++) {
    const entry = program[blockIdx];

    if (entry.actionId === 'REPEAT') {
      // REPEAT expande la acción anterior N-1 veces más
      // (la primera ejecución ya ocurrió con el bloque original)
      const prevAction = steps.length > 0 ? steps[steps.length - 1].actionId : null;
      if (prevAction) {
        const totalTimes = entry.repeatCount ?? 2;
        const extraTimes = totalTimes - 1; // -1 porque la primera ya se ejecutó

        for (let r = 0; r < extraTimes; r++) {
          steps.push({
            index: expandedIndex++,
            actionId: prevAction,
            originalBlockIndex: blockIdx,
            isRepeatIteration: true,
            repeatIteration: r + 1,
          });
        }
      }
      // Si no hay acción previa, el REPEAT se ignora silenciosamente
    } else {
      steps.push({
        index: expandedIndex++,
        actionId: entry.actionId,
        originalBlockIndex: blockIdx,
        isRepeatIteration: false,
        repeatIteration: 0,
      });
    }
  }

  return {
    steps,
    totalSteps: steps.length,
    originalProgram: program,
  };
}

/* ══════════════════════════════════════════════════════════════
 *  Cursor de ejecución
 * ══════════════════════════════════════════════════════════════ */

/**
 * Cursor para recorrer el programa expandido paso a paso.
 * Inmutable — cada avance crea un nuevo cursor.
 */
export interface ProgramCursor {
  /** Programa expandido */
  program: ExpandedProgram;
  /** Índice actual en el programa expandido */
  position: number;
  /** ¿Se completó todo el programa? */
  finished: boolean;
}

/**
 * Crea un cursor en la posición inicial.
 */
export function createCursor(program: ExpandedProgram): ProgramCursor {
  return {
    program,
    position: 0,
    finished: program.totalSteps === 0,
  };
}

/**
 * Obtiene el paso actual del cursor.
 */
export function getCurrentStep(cursor: ProgramCursor): ExpandedStep | null {
  if (cursor.finished || cursor.position >= cursor.program.totalSteps) {
    return null;
  }
  return cursor.program.steps[cursor.position];
}

/**
 * Avanza el cursor al siguiente paso.
 */
export function advanceCursor(cursor: ProgramCursor): ProgramCursor {
  const nextPos = cursor.position + 1;
  return {
    ...cursor,
    position: nextPos,
    finished: nextPos >= cursor.program.totalSteps,
  };
}

/**
 * Resetea el cursor al inicio.
 */
export function resetCursor(cursor: ProgramCursor): ProgramCursor {
  return createCursor(cursor.program);
}

/**
 * Obtiene el progreso como fracción (0 a 1).
 */
export function getCursorProgress(cursor: ProgramCursor): number {
  if (cursor.program.totalSteps === 0) return 1;
  return cursor.position / cursor.program.totalSteps;
}

/* ══════════════════════════════════════════════════════════════
 *  Helpers de mapeo
 * ══════════════════════════════════════════════════════════════ */

/**
 * Mapea un índice expandido al índice del bloque original.
 */
export function expandedIndexToBlockIndex(
  program: ExpandedProgram,
  expandedIndex: number,
): number {
  if (expandedIndex < 0 || expandedIndex >= program.totalSteps) return -1;
  return program.steps[expandedIndex].originalBlockIndex;
}

/**
 * Obtiene todos los índices expandidos que corresponden a un bloque original.
 */
export function blockIndexToExpandedIndices(
  program: ExpandedProgram,
  blockIndex: number,
): number[] {
  return program.steps
    .filter((s) => s.originalBlockIndex === blockIndex)
    .map((s) => s.index);
}
