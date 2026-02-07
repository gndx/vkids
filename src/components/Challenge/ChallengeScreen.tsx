'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { LevelDefinition } from '@/types/level';
import type { ActionId } from '@/types/actions';
import { GameUIState } from '@/modules/ui/ui-state';
import { getNextLevel } from '@/modules/levels/level-catalog';

import { useGameState } from '@/hooks/useGameState';
import { useMiniRunner, type SimulationSnapshot } from '@/hooks/useMiniRunner';

import { SceneViewport } from './SceneViewport';
import { BlockTray } from './BlockTray';
import { ProgramLane } from './ProgramLane';
import { BigControls } from './BigControls';
import { RepeatSelector } from './RepeatSelector';
import { FeedbackOverlay } from './FeedbackOverlay';

import type { GridPosition, Direction } from '@/types/grid';

interface ChallengeScreenProps {
  level: LevelDefinition;
}

/**
 * Pantalla completa de un reto.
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
  const { state, addBlock, removeBlock, reorderBlock, updateRepeat, clearProgram, startRun, stepForward, setSuccess, setFail, reset } = game;

  /* ── Mini-runner ─────────────────────────── */
  const runner = useMiniRunner({ stepDelayMs: 500 });

  /* ── Estado de animación del personaje ───── */
  const [playerPos, setPlayerPos] = useState<GridPosition>(level.playerStart);
  const [playerDir, setPlayerDir] = useState<Direction>(level.playerStartDirection);
  const [createdItems, setCreatedItems] = useState(0);

  /* ── Selector de repeat ──────────────────── */
  const [repeatSelector, setRepeatSelector] = useState<{
    instanceId: string;
    currentCount: number;
  } | null>(null);

  /* ── Reset posición al cambiar de nivel ──── */
  useEffect(() => {
    setPlayerPos(level.playerStart);
    setPlayerDir(level.playerStartDirection);
    setCreatedItems(0);
  }, [level]);

  /* ── Handlers ────────────────────────────── */

  const handleBlockTap = useCallback(
    (actionId: ActionId) => {
      if (actionId === 'REPEAT') {
        // Agregar con count default y abrir selector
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
    [],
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

    // Reset posición visual
    setPlayerPos(level.playerStart);
    setPlayerDir(level.playerStartDirection);
    setCreatedItems(0);

    startRun();

    await runner.run(level, state.program, {
      onStep: (snap: SimulationSnapshot) => {
        setPlayerPos(snap.position);
        setPlayerDir(snap.direction);
        setCreatedItems(snap.createdItems);
        stepForward();
      },
      onComplete: (snap: SimulationSnapshot) => {
        setPlayerPos(snap.position);
        setPlayerDir(snap.direction);
        setCreatedItems(snap.createdItems);

        if (snap.success) {
          setSuccess();
        } else {
          // Mapear el failedAtStep al índice original del programa
          setFail(snap.failedAtStep >= 0 ? findOriginalIndex(snap.failedAtStep) : undefined);
        }
      },
    });
  }, [game.canRun, level, state.program, startRun, runner, stepForward, setSuccess, setFail]);

  /**
   * Mapea un índice expandido al índice del bloque original en el programa.
   * Simplificado para Fase 2.
   */
  function findOriginalIndex(expandedIndex: number): number {
    let count = 0;
    for (let i = 0; i < state.program.length; i++) {
      const entry = state.program[i];
      if (entry.actionId === 'REPEAT') {
        const repeatCount = entry.repeatCount ?? 2;
        count += repeatCount - 1;
      } else {
        count++;
      }
      if (count > expandedIndex) return i;
    }
    return state.program.length - 1;
  }

  const handleReset = useCallback(() => {
    runner.abort();
    setPlayerPos(level.playerStart);
    setPlayerDir(level.playerStartDirection);
    setCreatedItems(0);
    reset();
  }, [runner, level, reset]);

  const handleClear = useCallback(() => {
    runner.abort();
    setPlayerPos(level.playerStart);
    setPlayerDir(level.playerStartDirection);
    setCreatedItems(0);
    clearProgram();
  }, [runner, level, clearProgram]);

  const handleReplayAudio = useCallback(() => {
    // Fase 4 implementará el audio engine real
    // Por ahora, feedback visual
    console.log('[Audio] Reproducir intro:', level.introAudioKey);
  }, [level.introAudioKey]);

  const handleNextLevel = useCallback(() => {
    const next = getNextLevel(level.id);
    if (next) {
      router.push(`/challenge/${next.id}`);
    } else {
      // Último nivel del mundo → volver al mundo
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
          playerPosition={playerPos}
          playerDirection={playerDir}
          uiState={state.uiState}
          createdItems={createdItems}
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
