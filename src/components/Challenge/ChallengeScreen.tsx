'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import type { LevelDefinition } from '@/types/level';
import type { ActionId } from '@/types/actions';
import { GameUIState } from '@/modules/ui/ui-state';
import { getNextLevel } from '@/modules/levels/level-catalog';

import { useGameState } from '@/hooks/useGameState';
import { useRunner } from '@/hooks/useRunner';
import { useAudioEngine } from '@/hooks/useAudioEngine';
import type { WorldSnapshot, FailPayload, RunnerEvent } from '@/modules/runner';

import { SceneViewport } from './SceneViewport';
import { BlockTray } from './BlockTray';
import { ProgramLane } from './ProgramLane';
import { BigControls } from './BigControls';
import { RepeatSelector } from './RepeatSelector';
import { FeedbackOverlay } from './FeedbackOverlay';
import { ParentGuide } from './ParentGuide';

interface ChallengeScreenProps {
  level: LevelDefinition;
}

/**
 * Pantalla completa de un reto.
 *
 * Incluye texto descriptivo visible para que un padre entienda
 * qué está pasando en cada parte de la pantalla.
 *
 * Layout:
 * ┌──────────────────────────┐
 * │  ← Nombre | Misión texto │  Header con contexto
 * ├──────────────────────────┤
 * │                          │
 * │   SceneViewport          │  Escenario (arriba)
 * │                          │
 * ├──────────────────────────┤
 * │  "Tu programa" label     │
 * │   ProgramLane            │  Carril (centro)
 * ├──────────────────────────┤
 * │  "Bloques" label         │
 * │ BlockTray │ Controls     │  Bandeja + Controles (abajo)
 * └──────────────────────────┘
 */
export function ChallengeScreen({ level }: ChallengeScreenProps) {
  const router = useRouter();
  const tGame = useTranslations('Game');
  const tNames = useTranslations('LevelNames');
  const tDesc = useTranslations('LevelDescriptions');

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

  /* ── Audio Engine (Fase 4) ──────────────── */
  const audio = useAudioEngine({
    locale: 'es',
    enabled: true,
    config: {
      ttsRate: 0.85,
      ttsPitch: 1.15,
    },
  });

  /* ── Runner ─────────────────────────────── */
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

  /* ── Audio intro al entrar al nivel ─────── */
  useEffect(() => {
    runner.reset();

    // Pequeño delay para que la UI se muestre antes de hablar
    const timer = setTimeout(() => {
      audio.playLevelIntro(level);
    }, 600);

    return () => clearTimeout(timer);
  }, [level]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Callbacks del Runner ────────────────── */

  function handleRunnerEvent(event: RunnerEvent) {
    // Sincronizar paso actual con el game state
    if (event.type === 'step_start') {
      stepForward();
    }

    // Conectar eventos del runner con el audio engine
    audio.handleRunnerEvent(event);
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
      audio.playBlockAudio(actionId);

      if (actionId === 'REPEAT') {
        addBlock(actionId, 2);
      } else {
        addBlock(actionId);
      }
    },
    [addBlock, audio],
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

    audio.cancelAll();
    startRun();
    await runner.run(state.program);
  }, [game.canRun, startRun, runner, state.program, audio]);

  const handleReset = useCallback(() => {
    audio.cancelAll();
    runner.abort();
    runner.reset();
    reset();
  }, [runner, reset, audio]);

  const handleClear = useCallback(() => {
    audio.cancelAll();
    runner.abort();
    runner.reset();
    clearProgram();
  }, [runner, clearProgram, audio]);

  const handleReplayAudio = useCallback(() => {
    audio.replayMission();
  }, [audio]);

  const handleNextLevel = useCallback(() => {
    audio.cancelAll();
    const next = getNextLevel(level.id);
    if (next) {
      router.push(`/challenge/${next.id}`);
    } else {
      router.push(`/world/${level.worldId}`);
    }
  }, [level, router, audio]);

  const handleBack = useCallback(() => {
    audio.cancelAll();
    runner.abort();
    router.push(`/world/${level.worldId}`);
  }, [runner, level.worldId, router, audio]);

  /* ── Render ──────────────────────────────── */
  return (
    <div className="flex flex-col h-dvh p-3 gap-2 safe-area-bottom overflow-hidden">
      {/* ── Header con nombre del nivel y misión ── */}
      <header className="flex items-start gap-3 shrink-0">
        <button
          onClick={handleBack}
          className="
            w-10 h-10 rounded-full shrink-0
            flex items-center justify-center text-lg
            bg-foreground/5 active:scale-90
            transition-all duration-150
            touch-manipulation
          "
          aria-label="Volver"
        >
          ←
        </button>

        <div className="flex flex-col gap-0.5 min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xl" role="img" aria-hidden="true">
              {level.icon}
            </span>
            <h1 className="text-sm font-bold text-foreground truncate">
              {tNames(level.id)}
            </h1>
          </div>
          <p className="text-xs text-foreground/50 leading-snug line-clamp-2">
            {tDesc(level.id)}
          </p>
        </div>
      </header>

      {/* ── Escenario ──────────────────────── */}
      <section className="flex-1 flex items-center justify-center min-h-0">
        <SceneViewport
          level={level}
          worldSnapshot={runner.worldSnapshot}
          uiState={state.uiState}
        />
      </section>

      {/* ── Etiqueta + Carril del programa ──── */}
      <section className="shrink-0">
        <p className="text-[10px] font-medium uppercase tracking-wide text-foreground/30 mb-1 px-1">
          {tGame('programArea')}
        </p>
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

      {/* ── Etiqueta + Bandeja + Controles ──── */}
      <section className="shrink-0 flex flex-col gap-2 pb-2">
        <p className="text-[10px] font-medium uppercase tracking-wide text-foreground/30 px-1">
          {tGame('blocksAvailable')}
        </p>
        <BlockTray
          allowedActions={level.allowedActions}
          canAdd={game.canAddBlock}
          blocksRemaining={game.blocksRemaining}
          disabled={game.isRunning}
          onBlockTap={handleBlockTap}
          onBlockAudio={audio.playBlockAudio}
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

      {/* ── Guía para padres ───────────────── */}
      <ParentGuide instructions={level.parentInstructions} />
    </div>
  );
}
