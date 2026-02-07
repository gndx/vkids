'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { LevelDefinition } from '@/types/level';
import type { ActionId } from '@/types/actions';
import { GameUIState } from '@/modules/ui/ui-state';
import { getNextLevel } from '@/modules/levels/level-catalog';

import { useGameState } from '@/hooks/useGameState';
import { useRunner } from '@/hooks/useRunner';
import type { WorldSnapshot, FailPayload, RunnerEvent } from '@/modules/runner';

import { SceneViewport } from './SceneViewport';
import { BlockTray } from './BlockTray';
import { ProgramLane } from './ProgramLane';
import { BigControls } from './BigControls';
import { RepeatSelector } from './RepeatSelector';
import { FeedbackOverlay } from './FeedbackOverlay';

interface ChallengeScreenProps {
  level: LevelDefinition;
}

/**
 * Pantalla completa de un reto.
 *
 * Fase 3: Integra el RunnerEngine completo para:
 * - Animación determinista paso a paso.
 * - Semáforos con ciclos reales (rojo ↔ verde).
 * - Entidades reactivas (burbujas, NPCs).
 * - Eventos emitidos para futura integración con audio (Fase 4).
 *
 * Layout "una acción por pantalla":
 * ┌──────────────────────┐
 * │  ← (back)            │  Header mínimo
 * ├──────────────────────┤
 * │                      │
 * │   SceneViewport      │  Escenario (arriba)
 * │                      │
 * ├──────────────────────┤
 * │   ProgramLane        │  Carril (centro)
 * ├──────────────────────┤
 * │ BlockTray │ Controls │  Bandeja + Controles (abajo)
 * └──────────────────────┘
 */
export function ChallengeScreen({ level }: ChallengeScreenProps) {
  const router = useRouter();

  /* ── Estado del juego ────────────────────── */
  const game = useGameState(level);
  const {
    state,
    addBlock,
    removeBlock,
    reorderBlock,
    updateRepeat,
    clearProgram,
    startRun,
    stepForward,
    setSuccess,
    setFail,
    reset,
  } = game;

  /* ── Runner (Fase 3) ─────────────────────── */
  const runner = useRunner(level, {
    config: { stepDelayMs: 500, moveAnimationMs: 400, turnAnimationMs: 300 },
    onEvent: handleRunnerEvent,
    onSuccess: handleRunnerSuccess,
    onFail: handleRunnerFail,
  });

  /* ── Selector de repeat ──────────────────── */
  const [repeatSelector, setRepeatSelector] = useState<{
    instanceId: string;
    currentCount: number;
  } | null>(null);

  /* ── Reset estado visual al cambiar de nivel ─ */
  useEffect(() => {
    runner.reset();
  }, [level]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Callbacks del Runner ────────────────── */

  function handleRunnerEvent(event: RunnerEvent) {
    // Sincronizar paso actual con el game state
    if (event.type === 'step_start') {
      stepForward();
    }

    // Log para debug (Fase 4 conectará audio aquí)
    if (event.type === 'traffic_light_change') {
      console.log('[Runner] Semáforo cambió:', event.payload);
    }
    if (event.type === 'bubble_create') {
      console.log('[Runner] Burbuja creada:', event.payload);
    }
  }

  function handleRunnerSuccess() {
    setSuccess();
  }

  function handleRunnerFail(
    _: WorldSnapshot,
    failInfo: FailPayload | undefined,
  ) {
    setFail(failInfo?.failedAtBlock);
  }

  /* ── Handlers de UI ──────────────────────── */

  const handleBlockTap = useCallback(
    (actionId: ActionId) => {
      if (actionId === 'REPEAT') {
        addBlock(actionId, 2);
      } else {
        addBlock(actionId);
      }
    },
    [addBlock],
  );

  const handleRepeatTap = useCallback(
    (instanceId: string, currentCount: number) => {
      setRepeatSelector({ instanceId, currentCount });
    },
    [setRepeatSelector],
  );

  const handleRepeatChange = useCallback(
    (count: number) => {
      if (repeatSelector) {
        updateRepeat(repeatSelector.instanceId, count);
      }
    },
    [repeatSelector, updateRepeat],
  );

  const handlePlay = useCallback(async () => {
    if (!game.canRun) return;

    startRun();

    // Ejecutar con el RunnerEngine completo
    await runner.run(state.program);
  }, [game.canRun, startRun, runner, state.program]);

  const handleReset = useCallback(() => {
    runner.abort();
    runner.reset();
    reset();
  }, [runner, reset]);

  const handleClear = useCallback(() => {
    runner.abort();
    runner.reset();
    clearProgram();
  }, [runner, clearProgram]);

  const handleReplayAudio = useCallback(() => {
    // Fase 4 implementará el audio engine real
    console.log('[Audio] Reproducir intro:', level.introAudioKey);
  }, [level.introAudioKey]);

  const handleNextLevel = useCallback(() => {
    const next = getNextLevel(level.id);
    if (next) {
      router.push(`/challenge/${next.id}`);
    } else {
      router.push(`/world/${level.worldId}`);
    }
  }, [level, router]);

  const handleBack = useCallback(() => {
    runner.abort();
    router.push(`/world/${level.worldId}`);
  }, [runner, level.worldId, router]);

  /* ── Render ──────────────────────────────── */
  return (
    <div className="flex flex-col h-dvh p-3 gap-3 safe-area-bottom overflow-hidden">
      {/* ── Header mínimo ──────────────────── */}
      <header className="flex items-center justify-between shrink-0">
        <button
          onClick={handleBack}
          className="
            w-12 h-12 rounded-full
            flex items-center justify-center text-xl
            bg-foreground/5 active:scale-90
            transition-all duration-150
            touch-manipulation
          "
          aria-label="Volver"
        >
          ←
        </button>

        {/* Ícono del nivel */}
        <span className="text-3xl" role="img" aria-hidden="true">
          {level.icon}
        </span>

        {/* Spacer para centrar el ícono */}
        <div className="w-12" />
      </header>

      {/* ── Escenario ──────────────────────── */}
      <section className="flex-1 flex items-center justify-center min-h-0">
        <SceneViewport
          level={level}
          worldSnapshot={runner.worldSnapshot}
          uiState={state.uiState}
        />
      </section>

      {/* ── Carril del programa ────────────── */}
      <section className="shrink-0">
        <ProgramLane
          program={state.program}
          currentStep={state.currentStep}
          errorStep={state.errorStep}
          uiState={state.uiState}
          maxBlocks={level.maxBlocks}
          onRemoveBlock={removeBlock}
          onReorderBlock={reorderBlock}
          onRepeatTap={handleRepeatTap}
        />
      </section>

      {/* ── Bandeja + Controles ─────────────── */}
      <section className="shrink-0 flex flex-col gap-3 pb-2">
        <BlockTray
          allowedActions={level.allowedActions}
          canAdd={game.canAddBlock}
          blocksRemaining={game.blocksRemaining}
          disabled={game.isRunning}
          onBlockTap={handleBlockTap}
        />
        <BigControls
          uiState={state.uiState}
          canRun={game.canRun}
          hasBlocks={state.program.length > 0}
          onPlay={handlePlay}
          onClear={handleClear}
          onReset={handleReset}
          onReplayAudio={handleReplayAudio}
          onNextLevel={handleNextLevel}
        />
      </section>

      {/* ── Selector de repeat ─────────────── */}
      {repeatSelector && (
        <RepeatSelector
          currentCount={repeatSelector.currentCount}
          onChange={handleRepeatChange}
          onClose={() => setRepeatSelector(null)}
        />
      )}

      {/* ── Feedback overlay ───────────────── */}
      <FeedbackOverlay
        uiState={state.uiState}
        onDismiss={handleReset}
        autoDismissMs={state.uiState === GameUIState.FAIL ? 2000 : 0}
      />
    </div>
  );
}
