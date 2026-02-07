/**
 * Runner Engine — motor principal con máquina de estados y tick loop.
 *
 * Orquesta la ejecución del programa del niño:
 *  1. Expande el programa (resolver REPEATs).
 *  2. Recorre paso a paso con un cursor.
 *  3. Simula cada acción en el World.
 *  4. Emite eventos para que la UI anime.
 *  5. Maneja WAIT_GREEN con ciclo de semáforo.
 *  6. Detecta éxito/fallo y emite resultado.
 *
 * Usa step-based timing (setTimeout) en lugar de rAF para
 * animaciones discretas (tile a tile), ideal para niños pequeños.
 */

import type { ProgramEntry } from '@/types/actions';
import type { LevelDefinition } from '@/types/level';

import { RunnerStatus } from './runner-state';
import type { RunnerState } from './runner-state';

import type {
  RunnerConfig,
  RunnerEvent,
  RunnerEventListener,
  WorldSnapshot,
  WorldSnapshotListener,
  PlayerMovePayload,
  PlayerTurnPayload,
  BubbleCreatePayload,
  TrafficLightPayload,
  FailPayload,
  TrafficLightState,
} from './runner-types';
import { DEFAULT_RUNNER_CONFIG } from './runner-types';

import {
  expandProgram,
  createCursor,
  getCurrentStep,
  advanceCursor,
  type ProgramCursor,
  type ExpandedStep,
} from './interpreter';

import {
  createInitialSnapshot,
  processAction,
  evaluateEndOfProgram,
  toggleTrafficLightInWorld,
  isTrafficLightGreenInWorld,
} from './world-simulation';

import { getTrafficLightCycleMs } from './entities';

/* ══════════════════════════════════════════════════════════════
 *  Runner Engine
 * ══════════════════════════════════════════════════════════════ */

export class RunnerEngine {
  private config: RunnerConfig;
  private level: LevelDefinition | null = null;

  /* Estado */
  private runnerState: RunnerState;
  private worldSnapshot: WorldSnapshot | null = null;
  private cursor: ProgramCursor | null = null;

  /* Control de ejecución */
  private abortController: AbortController | null = null;
  private trafficLightTimers: Map<string, ReturnType<typeof setInterval>> = new Map();

  /* Listeners */
  private eventListeners: Set<RunnerEventListener> = new Set();
  private snapshotListeners: Set<WorldSnapshotListener> = new Set();
  private stateListeners: Set<(state: RunnerState) => void> = new Set();

  constructor(config: Partial<RunnerConfig> = {}) {
    this.config = { ...DEFAULT_RUNNER_CONFIG, ...config };
    this.runnerState = {
      status: RunnerStatus.READY,
      currentStep: 0,
      totalSteps: 0,
      success: false,
    };
  }

  /* ── API pública ──────────────────────────── */

  /**
   * Carga un nivel y prepara el mundo.
   */
  load(level: LevelDefinition): void {
    this.cleanup();
    this.level = level;
    this.worldSnapshot = createInitialSnapshot(level);
    this.updateRunnerState({
      status: RunnerStatus.READY,
      currentStep: 0,
      totalSteps: 0,
      success: false,
    });
    this.emitSnapshot(this.worldSnapshot);
  }

  /**
   * Ejecuta el programa del niño paso a paso.
   * Retorna una promesa que se resuelve al terminar (éxito o fallo).
   */
  async run(program: ProgramEntry[]): Promise<WorldSnapshot> {
    if (!this.level || !this.worldSnapshot) {
      throw new Error('Runner: nivel no cargado. Llama a load() primero.');
    }

    // Cancelar ejecución anterior
    this.abort();

    // Preparar
    const expanded = expandProgram(program);
    this.cursor = createCursor(expanded);
    this.worldSnapshot = createInitialSnapshot(this.level);

    this.abortController = new AbortController();
    const signal = this.abortController.signal;

    this.updateRunnerState({
      status: RunnerStatus.RUNNING,
      currentStep: 0,
      totalSteps: expanded.totalSteps,
      success: false,
    });

    this.emitSnapshot(this.worldSnapshot);

    // Delay inicial (para que el niño vea la posición de inicio)
    await this.delay(this.config.initialDelayMs, signal);
    if (signal.aborted) return this.worldSnapshot;

    // Iniciar ciclos de semáforo
    this.startTrafficLightCycles(signal);

    // Ejecutar paso a paso
    while (this.cursor && !this.cursor.finished) {
      if (signal.aborted) break;

      const step = getCurrentStep(this.cursor);
      if (!step) break;

      // Emitir evento step_start
      this.emitEvent({
        type: 'step_start',
        stepIndex: step.index,
        originalBlockIndex: step.originalBlockIndex,
        actionId: step.actionId,
        timestamp: Date.now(),
      });

      // Procesar la acción
      const result = processAction(
        this.level,
        this.worldSnapshot,
        step.actionId,
        step.index,
        step.originalBlockIndex,
      );

      this.worldSnapshot = result.snapshot;

      // Manejar WAIT_GREEN: esperar hasta que el semáforo esté verde
      if (result.waiting && result.updatedEntityId) {
        this.emitEvent({
          type: 'wait_start',
          stepIndex: step.index,
          originalBlockIndex: step.originalBlockIndex,
          actionId: step.actionId,
          timestamp: Date.now(),
        });

        await this.waitForGreenLight(result.updatedEntityId, signal);

        if (signal.aborted) break;

        this.emitEvent({
          type: 'wait_end',
          stepIndex: step.index,
          originalBlockIndex: step.originalBlockIndex,
          actionId: step.actionId,
          timestamp: Date.now(),
        });

        // Actualizar animación del jugador
        this.worldSnapshot = {
          ...this.worldSnapshot,
          player: { ...this.worldSnapshot.player, animation: 'idle' },
          timestamp: Date.now(),
        };
      }

      // Emitir eventos específicos según lo que ocurrió
      this.emitActionEvents(step, result);

      // Actualizar estado del runner
      this.updateRunnerState({
        ...this.runnerState,
        currentStep: step.index,
      });

      // Emitir snapshot actualizado
      this.emitSnapshot(this.worldSnapshot);

      // Si hubo fallo, terminar
      if (result.blocked) {
        this.emitEvent({
          type: 'fail',
          stepIndex: step.index,
          originalBlockIndex: step.originalBlockIndex,
          actionId: step.actionId,
          payload: {
            reason: result.blockReason ?? 'collision_obstacle',
            failedAtStep: step.index,
            failedAtBlock: step.originalBlockIndex,
          } satisfies FailPayload,
          timestamp: Date.now(),
        });

        this.updateRunnerState({
          ...this.runnerState,
          status: RunnerStatus.DONE,
          success: false,
        });

        this.stopTrafficLightCycles();
        return this.worldSnapshot;
      }

      // Si hay éxito, terminar
      if (result.snapshot.success) {
        this.emitEvent({
          type: 'success',
          stepIndex: step.index,
          originalBlockIndex: step.originalBlockIndex,
          actionId: step.actionId,
          timestamp: Date.now(),
        });

        this.updateRunnerState({
          ...this.runnerState,
          status: RunnerStatus.DONE,
          success: true,
        });

        this.stopTrafficLightCycles();
        return this.worldSnapshot;
      }

      // Emitir step_end
      this.emitEvent({
        type: 'step_end',
        stepIndex: step.index,
        originalBlockIndex: step.originalBlockIndex,
        actionId: step.actionId,
        timestamp: Date.now(),
      });

      // Avanzar cursor
      this.cursor = advanceCursor(this.cursor);

      // Delay entre pasos (la animación)
      const stepDelay = this.getDelayForAction(step.actionId);
      await this.delay(stepDelay, signal);
    }

    if (signal.aborted) return this.worldSnapshot;

    // Programa terminado — evaluar resultado final
    if (!this.worldSnapshot.success && !this.worldSnapshot.failed) {
      const lastBlockIndex =
        this.cursor?.program.steps[this.cursor.program.totalSteps - 1]
          ?.originalBlockIndex ?? -1;

      this.worldSnapshot = evaluateEndOfProgram(
        this.level,
        this.worldSnapshot,
        lastBlockIndex,
      );

      this.emitSnapshot(this.worldSnapshot);

      this.emitEvent({
        type: 'fail',
        stepIndex: this.cursor?.position ?? -1,
        originalBlockIndex: lastBlockIndex,
        payload: {
          reason: 'goal_not_reached',
          failedAtStep: this.cursor?.position ?? -1,
          failedAtBlock: lastBlockIndex,
        } satisfies FailPayload,
        timestamp: Date.now(),
      });
    }

    this.updateRunnerState({
      ...this.runnerState,
      status: RunnerStatus.DONE,
      success: this.worldSnapshot.success,
    });

    this.stopTrafficLightCycles();
    return this.worldSnapshot;
  }

  /**
   * Aborta la ejecución actual.
   */
  abort(): void {
    this.abortController?.abort();
    this.abortController = null;
    this.stopTrafficLightCycles();
  }

  /**
   * Resetea al estado inicial del nivel (soft reset).
   */
  reset(): void {
    this.abort();
    if (this.level) {
      this.worldSnapshot = createInitialSnapshot(this.level);
      this.cursor = null;
      this.updateRunnerState({
        status: RunnerStatus.READY,
        currentStep: 0,
        totalSteps: 0,
        success: false,
      });
      this.emitSnapshot(this.worldSnapshot);
      this.emitEvent({
        type: 'reset',
        stepIndex: -1,
        originalBlockIndex: -1,
        timestamp: Date.now(),
      });
    }
  }

  /**
   * Limpieza total.
   */
  cleanup(): void {
    this.abort();
    this.level = null;
    this.worldSnapshot = null;
    this.cursor = null;
  }

  /**
   * Destruye el engine y limpia listeners.
   */
  destroy(): void {
    this.cleanup();
    this.eventListeners.clear();
    this.snapshotListeners.clear();
    this.stateListeners.clear();
  }

  /* ── Getters ─────────────────────────────── */

  getRunnerState(): RunnerState {
    return this.runnerState;
  }

  getWorldSnapshot(): WorldSnapshot | null {
    return this.worldSnapshot;
  }

  getLevel(): LevelDefinition | null {
    return this.level;
  }

  isRunning(): boolean {
    return this.runnerState.status === RunnerStatus.RUNNING;
  }

  /* ── Listeners ───────────────────────────── */

  onEvent(listener: RunnerEventListener): () => void {
    this.eventListeners.add(listener);
    return () => this.eventListeners.delete(listener);
  }

  onSnapshot(listener: WorldSnapshotListener): () => void {
    this.snapshotListeners.add(listener);
    return () => this.snapshotListeners.delete(listener);
  }

  onStateChange(listener: (state: RunnerState) => void): () => void {
    this.stateListeners.add(listener);
    return () => this.stateListeners.delete(listener);
  }

  /* ── Config ──────────────────────────────── */

  updateConfig(config: Partial<RunnerConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /* ── Métodos internos ────────────────────── */

  /**
   * Espera hasta que el semáforo esté verde.
   * Verifica cada 200ms (polling sobre el snapshot).
   */
  private async waitForGreenLight(
    trafficLightId: string,
    signal: AbortSignal,
  ): Promise<void> {
    const maxWaitMs = this.config.trafficLightCycleMs * 2;
    const checkIntervalMs = 200;
    let waited = 0;

    while (waited < maxWaitMs && !signal.aborted) {
      if (this.worldSnapshot && isTrafficLightGreenInWorld(this.worldSnapshot, trafficLightId)) {
        return;
      }
      await this.delay(checkIntervalMs, signal);
      waited += checkIntervalMs;
    }
  }

  /**
   * Inicia los ciclos de semáforo como timers independientes.
   */
  private startTrafficLightCycles(signal: AbortSignal): void {
    if (!this.worldSnapshot) return;

    const trafficLights = this.worldSnapshot.entities.filter(
      (e) => e.type === 'traffic_light',
    );

    for (const tl of trafficLights) {
      const cycleMs = getTrafficLightCycleMs(tl);

      const timer = setInterval(() => {
        if (signal.aborted || !this.worldSnapshot) {
          clearInterval(timer);
          return;
        }

        // Toggle
        const prevState = this.worldSnapshot.entities.find(
          (e) => e.id === tl.id,
        )?.state as TrafficLightState | undefined;

        this.worldSnapshot = toggleTrafficLightInWorld(this.worldSnapshot, tl.id);

        const newState = this.worldSnapshot.entities.find(
          (e) => e.id === tl.id,
        )?.state as TrafficLightState | undefined;

        // Emitir evento de cambio
        this.emitEvent({
          type: 'traffic_light_change',
          stepIndex: this.cursor?.position ?? -1,
          originalBlockIndex: -1,
          payload: {
            entityId: tl.id,
            previousState: prevState ?? 'red',
            newState: newState ?? 'green',
          } satisfies TrafficLightPayload,
          timestamp: Date.now(),
        });

        // Emitir snapshot actualizado
        this.emitSnapshot(this.worldSnapshot);
      }, cycleMs);

      this.trafficLightTimers.set(tl.id, timer);
    }
  }

  /**
   * Detiene todos los ciclos de semáforo.
   */
  private stopTrafficLightCycles(): void {
    for (const timer of this.trafficLightTimers.values()) {
      clearInterval(timer);
    }
    this.trafficLightTimers.clear();
  }

  /**
   * Calcula el delay apropiado para cada tipo de acción.
   */
  private getDelayForAction(actionId: string): number {
    switch (actionId) {
      case 'MOVE':
        return this.config.moveAnimationMs + this.config.stepDelayMs;
      case 'TURN_LEFT':
      case 'TURN_RIGHT':
        return this.config.turnAnimationMs + this.config.stepDelayMs;
      case 'WAIT':
      case 'LOOK':
        return this.config.waitDurationMs;
      case 'BLOW':
        return this.config.stepDelayMs + 200; // Extra para la animación de burbuja
      default:
        return this.config.stepDelayMs;
    }
  }

  /**
   * Delay cancelable.
   */
  private delay(ms: number, signal: AbortSignal): Promise<void> {
    return new Promise<void>((resolve) => {
      if (signal.aborted) {
        resolve();
        return;
      }
      const timer = setTimeout(resolve, ms);
      signal.addEventListener(
        'abort',
        () => {
          clearTimeout(timer);
          resolve();
        },
        { once: true },
      );
    });
  }

  /**
   * Emite eventos específicos según lo que ocurrió en la acción.
   */
  private emitActionEvents(
    step: ExpandedStep,
    result: ReturnType<typeof processAction>,
  ): void {
    if (result.playerMoved && this.worldSnapshot) {
      this.emitEvent({
        type: 'player_move',
        stepIndex: step.index,
        originalBlockIndex: step.originalBlockIndex,
        actionId: step.actionId,
        payload: {
          from: result.snapshot.player.position, // Ya movido, pero la UI usa el snapshot
          to: result.snapshot.player.position,
          direction: result.snapshot.player.direction,
          blocked: false,
        } satisfies PlayerMovePayload,
        timestamp: Date.now(),
      });
    }

    if (result.playerTurned && this.worldSnapshot) {
      this.emitEvent({
        type: 'player_turn',
        stepIndex: step.index,
        originalBlockIndex: step.originalBlockIndex,
        actionId: step.actionId,
        payload: {
          from: this.worldSnapshot.player.direction,
          to: result.snapshot.player.direction,
        } satisfies PlayerTurnPayload,
        timestamp: Date.now(),
      });
    }

    if (result.bubbleCreated) {
      this.emitEvent({
        type: 'bubble_create',
        stepIndex: step.index,
        originalBlockIndex: step.originalBlockIndex,
        actionId: step.actionId,
        payload: {
          totalBubbles: result.snapshot.createdItems,
        } satisfies BubbleCreatePayload,
        timestamp: Date.now(),
      });
    }

    if (result.blocked) {
      this.emitEvent({
        type: 'player_move',
        stepIndex: step.index,
        originalBlockIndex: step.originalBlockIndex,
        actionId: step.actionId,
        payload: {
          from: result.snapshot.player.position,
          to: result.snapshot.player.position,
          direction: result.snapshot.player.direction,
          blocked: true,
        } satisfies PlayerMovePayload,
        timestamp: Date.now(),
      });
    }
  }

  /**
   * Emite un evento a todos los listeners registrados.
   */
  private emitEvent(event: RunnerEvent): void {
    for (const listener of this.eventListeners) {
      try {
        listener(event);
      } catch (err) {
        console.error('[RunnerEngine] Error en event listener:', err);
      }
    }
  }

  /**
   * Emite un snapshot a todos los listeners registrados.
   */
  private emitSnapshot(snapshot: WorldSnapshot): void {
    for (const listener of this.snapshotListeners) {
      try {
        listener(snapshot);
      } catch (err) {
        console.error('[RunnerEngine] Error en snapshot listener:', err);
      }
    }
  }

  /**
   * Actualiza el estado del runner y notifica listeners.
   */
  private updateRunnerState(state: RunnerState): void {
    this.runnerState = state;
    for (const listener of this.stateListeners) {
      try {
        listener(state);
      } catch (err) {
        console.error('[RunnerEngine] Error en state listener:', err);
      }
    }
  }
}

/* ══════════════════════════════════════════════════════════════
 *  Factory
 * ══════════════════════════════════════════════════════════════ */

/**
 * Crea una instancia del RunnerEngine con configuración opcional.
 */
export function createRunnerEngine(config?: Partial<RunnerConfig>): RunnerEngine {
  return new RunnerEngine(config);
}
