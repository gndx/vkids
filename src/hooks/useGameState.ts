'use client';

import { useReducer, useCallback, useRef } from 'react';
import type { LevelDefinition } from '@/types/level';
import type { ActionId, ProgramEntry } from '@/types/actions';
import { GameUIState } from '@/modules/ui/ui-state';

/* ── State ───────────────────────────────────────────────── */

export interface GameState {
  /** Nivel actual cargado */
  level: LevelDefinition | null;
  /** Entradas del programa (bloques en el carril) */
  program: ProgramEntry[];
  /** Estado de la UI */
  uiState: GameUIState;
  /** Índice del bloque en ejecución (-1 si no corre) */
  currentStep: number;
  /** Índice del bloque con error (pista visual) */
  errorStep: number;
  /** Contador de intentos */
  attempts: number;
}

export const initialGameState: GameState = {
  level: null,
  program: [],
  uiState: GameUIState.IDLE,
  currentStep: -1,
  errorStep: -1,
  attempts: 0,
};

/* ── Actions ─────────────────────────────────────────────── */

type GameAction =
  | { type: 'LOAD_LEVEL'; level: LevelDefinition }
  | { type: 'ADD_BLOCK'; actionId: ActionId; repeatCount?: number }
  | { type: 'REMOVE_BLOCK'; instanceId: string }
  | { type: 'REORDER_BLOCK'; fromIndex: number; toIndex: number }
  | { type: 'UPDATE_REPEAT'; instanceId: string; repeatCount: number }
  | { type: 'CLEAR_PROGRAM' }
  | { type: 'START_RUN' }
  | { type: 'STEP_FORWARD' }
  | { type: 'SET_SUCCESS' }
  | { type: 'SET_FAIL'; errorStep?: number }
  | { type: 'RESET' }
  | { type: 'SET_UI_STATE'; state: GameUIState };

/* ── Helpers ─────────────────────────────────────────────── */

let _instanceCounter = 0;
function generateInstanceId(): string {
  return `block-${Date.now()}-${++_instanceCounter}`;
}

/* ── Reducer ─────────────────────────────────────────────── */

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'LOAD_LEVEL':
      return {
        ...initialGameState,
        level: action.level,
        uiState: GameUIState.IDLE,
      };

    case 'ADD_BLOCK': {
      if (!state.level) return state;
      if (state.uiState === GameUIState.RUNNING) return state;
      if (state.program.length >= state.level.maxBlocks) return state;

      const entry: ProgramEntry = {
        actionId: action.actionId,
        instanceId: generateInstanceId(),
        ...(action.repeatCount !== undefined && {
          repeatCount: action.repeatCount,
        }),
      };

      return {
        ...state,
        program: [...state.program, entry],
        uiState: GameUIState.EDITING,
      };
    }

    case 'REMOVE_BLOCK': {
      if (state.uiState === GameUIState.RUNNING) return state;

      return {
        ...state,
        program: state.program.filter((e) => e.instanceId !== action.instanceId),
        uiState:
          state.program.length <= 1 ? GameUIState.IDLE : GameUIState.EDITING,
      };
    }

    case 'REORDER_BLOCK': {
      if (state.uiState === GameUIState.RUNNING) return state;

      const newProgram = [...state.program];
      const [moved] = newProgram.splice(action.fromIndex, 1);
      newProgram.splice(action.toIndex, 0, moved);

      return { ...state, program: newProgram };
    }

    case 'UPDATE_REPEAT': {
      if (state.uiState === GameUIState.RUNNING) return state;

      return {
        ...state,
        program: state.program.map((e) =>
          e.instanceId === action.instanceId
            ? { ...e, repeatCount: action.repeatCount }
            : e,
        ),
      };
    }

    case 'CLEAR_PROGRAM':
      return {
        ...state,
        program: [],
        uiState: GameUIState.IDLE,
        currentStep: -1,
        errorStep: -1,
      };

    case 'START_RUN':
      if (state.program.length === 0) return state;
      return {
        ...state,
        uiState: GameUIState.RUNNING,
        currentStep: 0,
        errorStep: -1,
        attempts: state.attempts + 1,
      };

    case 'STEP_FORWARD':
      return {
        ...state,
        currentStep: state.currentStep + 1,
      };

    case 'SET_SUCCESS':
      return {
        ...state,
        uiState: GameUIState.SUCCESS,
        currentStep: -1,
      };

    case 'SET_FAIL':
      return {
        ...state,
        uiState: GameUIState.FAIL,
        currentStep: -1,
        errorStep: action.errorStep ?? -1,
      };

    case 'RESET':
      return {
        ...state,
        uiState: state.program.length > 0 ? GameUIState.EDITING : GameUIState.IDLE,
        currentStep: -1,
        errorStep: -1,
      };

    case 'SET_UI_STATE':
      return { ...state, uiState: action.state };

    default:
      return state;
  }
}

/* ── Hook ────────────────────────────────────────────────── */

export function useGameState(level?: LevelDefinition) {
  const [state, dispatch] = useReducer(gameReducer, {
    ...initialGameState,
    level: level ?? null,
    uiState: level ? GameUIState.IDLE : GameUIState.IDLE,
  });

  /* Ref para acceder al state actual dentro de callbacks asíncronos */
  const stateRef = useRef(state);
  stateRef.current = state;

  const loadLevel = useCallback(
    (l: LevelDefinition) => dispatch({ type: 'LOAD_LEVEL', level: l }),
    [],
  );

  const addBlock = useCallback(
    (actionId: ActionId, repeatCount?: number) =>
      dispatch({ type: 'ADD_BLOCK', actionId, repeatCount }),
    [],
  );

  const removeBlock = useCallback(
    (instanceId: string) => dispatch({ type: 'REMOVE_BLOCK', instanceId }),
    [],
  );

  const reorderBlock = useCallback(
    (fromIndex: number, toIndex: number) =>
      dispatch({ type: 'REORDER_BLOCK', fromIndex, toIndex }),
    [],
  );

  const updateRepeat = useCallback(
    (instanceId: string, repeatCount: number) =>
      dispatch({ type: 'UPDATE_REPEAT', instanceId, repeatCount }),
    [],
  );

  const clearProgram = useCallback(
    () => dispatch({ type: 'CLEAR_PROGRAM' }),
    [],
  );

  const startRun = useCallback(() => dispatch({ type: 'START_RUN' }), []);

  const stepForward = useCallback(
    () => dispatch({ type: 'STEP_FORWARD' }),
    [],
  );

  const setSuccess = useCallback(
    () => dispatch({ type: 'SET_SUCCESS' }),
    [],
  );

  const setFail = useCallback(
    (errorStep?: number) => dispatch({ type: 'SET_FAIL', errorStep }),
    [],
  );

  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  /* Helpers derivados */
  const isRunning = state.uiState === GameUIState.RUNNING;
  const canAddBlock =
    !!state.level && state.program.length < state.level.maxBlocks && !isRunning;
  const canRun = state.program.length > 0 && !isRunning;
  const blocksRemaining = state.level
    ? state.level.maxBlocks - state.program.length
    : 0;

  return {
    state,
    stateRef,
    /* Actions */
    loadLevel,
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
    /* Derivados */
    isRunning,
    canAddBlock,
    canRun,
    blocksRemaining,
  };
}
