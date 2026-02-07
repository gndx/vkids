'use client';

/**
 * Hook React — useAudioEngine
 *
 * Integra el AudioEngine con el ciclo de vida de React.
 * Provee una API declarativa para:
 * - Reproducir audio de acciones (tap en bloque).
 * - Reproducir intro del nivel.
 * - Narrar la ejecución paso a paso.
 * - Reproducir feedback de éxito/fallo.
 * - Repetir la misión (botón 🎧).
 * - Acceder al motor de captura de audio.
 *
 * Conecta los eventos del Runner con el sistema de audio
 * para narración automática durante la ejecución.
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import type { LevelDefinition } from '@/types/level';
import type { ActionId } from '@/types/actions';
import type { RunnerEvent, FailPayload } from '@/modules/runner';

import {
  AudioEngine,
  AudioPriority,
  AudioCapture,
  buildAudioMap,
  getActionTTSText,
  getStepNarrationText,
  getStepCounterText,
  getFeedbackText,
  getLevelIntroText,
} from '@/modules/audio';
import type {
  AudioEngineState,
  AudioEngineConfig,
  GameAudioMap,
  VolumeData,
} from '@/modules/audio';

/* ══════════════════════════════════════════════════════════════
 *  Tipos
 * ══════════════════════════════════════════════════════════════ */

export interface UseAudioEngineOptions {
  /** Configuración del audio engine */
  config?: Partial<AudioEngineConfig>;
  /** Locale para TTS y selección de audios (default: 'es') */
  locale?: string;
  /** ¿Está habilitado el audio? */
  enabled?: boolean;
}

export interface UseAudioEngineReturn {
  /* ── Estado ──────────────────────────── */
  /** Estado actual del engine */
  audioState: AudioEngineState;
  /** ¿Está reproduciendo algo? */
  isPlaying: boolean;
  /** ¿El audio está habilitado? */
  isEnabled: boolean;

  /* ── Acciones ────────────────────────── */
  /** Reproduce el audio de un bloque de acción (tap) */
  playBlockAudio: (actionId: ActionId) => void;
  /** Reproduce la intro de un nivel */
  playLevelIntro: (level: LevelDefinition) => void;
  /** Repite el último audio de misión (botón 🎧) */
  replayMission: () => void;
  /** Reproduce feedback de éxito */
  playSuccess: () => void;
  /** Reproduce feedback de fallo */
  playFail: (reason?: string) => void;
  /** Narra un paso de ejecución */
  narrateStep: (actionId: ActionId, stepIndex: number) => void;
  /** Cancela toda reproducción */
  cancelAll: () => void;
  /** Habilita/deshabilita el audio */
  setEnabled: (enabled: boolean) => void;
  /** Actualiza el locale */
  setLocale: (locale: string) => void;

  /* ── Handler de eventos del Runner ───── */
  /** Conectar a los eventos del Runner para narración automática */
  handleRunnerEvent: (event: RunnerEvent) => void;

  /* ── Captura de audio ──────────────── */
  /** Motor de captura de audio (micrófono) */
  audioCapture: AudioCapture;
  /** Inicia análisis de volumen (para detección de soplido) */
  startBlowDetection: (onBlow: () => void) => Promise<void>;
  /** Detiene análisis de volumen */
  stopBlowDetection: () => void;

  /* ── Referencias ─────────────────────── */
  /** Referencia al AudioEngine (uso avanzado) */
  engine: AudioEngine;
}

/* ══════════════════════════════════════════════════════════════
 *  Hook
 * ══════════════════════════════════════════════════════════════ */

export function useAudioEngine(
  options: UseAudioEngineOptions = {},
): UseAudioEngineReturn {
  const {
    config,
    locale: initialLocale = 'es',
    enabled: initialEnabled = true,
  } = options;

  /* ── Instancias estables ──────────────── */
  const [engine] = useState(
    () =>
      new AudioEngine({
        enabled: initialEnabled,
        ttsLocale: `${initialLocale}-ES`,
        ...config,
      }),
  );

  const [audioCapture] = useState(() => new AudioCapture());

  /* ── Estado reactivo ──────────────────── */
  const [audioState, setAudioState] = useState<AudioEngineState>('idle');
  const [isEnabled, setIsEnabled] = useState(initialEnabled);
  const [locale, setLocaleState] = useState(initialLocale);

  /* ── Refs para evitar stale closures ──── */
  const localeRef = useRef(locale);
  const audioMapRef = useRef<GameAudioMap>(buildAudioMap(initialLocale));

  const lastLevelRef = useRef<LevelDefinition | null>(null);

  /* ── Blow detection callback ref ──────── */
  const blowCallbackRef = useRef<(() => void) | null>(null);

  /* ── Sincronizar locale ref con estado ── */
  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  /* ── Suscripción al estado del engine ──── */
  useEffect(() => {
    const unsub = engine.onStateChange((state) => {
      setAudioState(state);
    });

    return () => {
      unsub();
    };
  }, [engine]);

  /* ── Cleanup al desmontar ──────────────── */
  useEffect(() => {
    return () => {
      engine.destroy();
      audioCapture.destroy();
    };
  }, [engine, audioCapture]);

  /* ── Acciones de audio ──────────────────── */

  /**
   * Reproduce el audio de un bloque de acción al hacer tap.
   * Prioridad: BLOCK_TAP (interrumpe narración, no instrucciones).
   */
  const playBlockAudio = useCallback(
    (actionId: ActionId) => {
      const key = `action.${actionId.toLowerCase()}`;
      const entry = audioMapRef.current[key];

      if (entry) {
        const ttsText = entry.ttsText[localeRef.current] ?? entry.ttsText['es'];
        engine.enqueue(entry.clip, { ttsText });
      } else {
        // Fallback directo a TTS
        const text = getActionTTSText(actionId, localeRef.current);
        engine.enqueueTTS(text, AudioPriority.BLOCK_TAP);
      }
    },
    [engine],
  );

  /**
   * Reproduce la intro de un nivel.
   * Prioridad: INSTRUCTION (la más alta, interrumpe todo).
   */
  const playLevelIntro = useCallback(
    (level: LevelDefinition) => {
      lastLevelRef.current = level;

      // Cancelar lo que esté sonando
      engine.cancelAll();

      const key = `level.intro.${level.id}`;
      const entry = audioMapRef.current[key];

      if (entry) {
        const ttsText = entry.ttsText[localeRef.current] ?? entry.ttsText['es'];
        engine.enqueue(entry.clip, { ttsText });
      } else {
        // Fallback: buscar texto de intro del nivel
        const text = getLevelIntroText(level.id, localeRef.current);
        if (text) {
          engine.enqueueTTS(text, AudioPriority.INSTRUCTION);
        }
      }
    },
    [engine],
  );

  /**
   * Repite el audio de la misión actual.
   * Conectado al botón 🎧.
   */
  const replayMission = useCallback(() => {
    if (lastLevelRef.current) {
      playLevelIntro(lastLevelRef.current);
    } else {
      engine.replay();
    }
  }, [engine, playLevelIntro]);

  /**
   * Reproduce feedback de éxito.
   */
  const playSuccess = useCallback(() => {
    engine.cancelAll();
    const text = getFeedbackText('success', localeRef.current);
    engine.enqueueTTS(text, AudioPriority.INSTRUCTION);
  }, [engine]);

  /**
   * Reproduce feedback de fallo.
   */
  const playFail = useCallback(
    (reason?: string) => {
      engine.cancelAll();
      const text = getFeedbackText(reason ?? 'goal_not_reached', localeRef.current);
      engine.enqueueTTS(text, AudioPriority.INSTRUCTION);
    },
    [engine],
  );

  /**
   * Narra un paso de ejecución con contador + acción.
   * Ej: "uno… avanza" o "dos… gira".
   */
  const narrateStep = useCallback(
    (actionId: ActionId, stepIndex: number) => {
      const counter = getStepCounterText(stepIndex, localeRef.current);
      const action = getStepNarrationText(actionId, stepIndex, localeRef.current);
      const text = `${counter}… ${action}`;

      engine.enqueueTTS(text, AudioPriority.NARRATION);
    },
    [engine],
  );

  /**
   * Cancela toda reproducción.
   */
  const cancelAll = useCallback(() => {
    engine.cancelAll();
  }, [engine]);

  /**
   * Habilita o deshabilita el audio.
   */
  const setEnabled = useCallback(
    (enabled: boolean) => {
      setIsEnabled(enabled);
      engine.setEnabled(enabled);
    },
    [engine],
  );

  /**
   * Actualiza el locale del audio.
   */
  const setLocale = useCallback(
    (newLocale: string) => {
      setLocaleState(newLocale);
      localeRef.current = newLocale;
      audioMapRef.current = buildAudioMap(newLocale);

      // Mapear locale simple a locale TTS
      const ttsLocaleMap: Record<string, string> = {
        es: 'es-ES',
        en: 'en-US',
        pt: 'pt-BR',
      };
      engine.setLocale(ttsLocaleMap[newLocale] ?? `${newLocale}-${newLocale.toUpperCase()}`);
    },
    [engine],
  );

  /* ── Handler de eventos del Runner ─────── */

  /**
   * Procesa eventos del Runner y dispara audio correspondiente.
   * Conectar con: `useRunner({ onEvent: audio.handleRunnerEvent })`
   */
  const handleRunnerEvent = useCallback(
    (event: RunnerEvent) => {
      switch (event.type) {
        case 'step_start':
          // Narrar cada paso: "uno… avanza", "dos… gira"…
          if (event.actionId) {
            narrateStep(event.actionId, event.stepIndex);
          }
          break;

        case 'success':
          playSuccess();
          break;

        case 'fail': {
          const payload = event.payload as FailPayload | undefined;
          playFail(payload?.reason);
          break;
        }

        case 'bubble_create':
          // Sonido "pop" para burbujas
          engine.enqueueTTS('¡Pop!', AudioPriority.NARRATION);
          break;

        case 'traffic_light_change':
          // No narrar cambios de semáforo — es visual
          break;

        default:
          break;
      }
    },
    [engine, narrateStep, playSuccess, playFail],
  );

  /* ── Captura de audio: detección de soplido ── */

  /**
   * Inicia la detección de soplido usando el micrófono.
   * Usa Web Audio API para análisis de volumen en tiempo real.
   */
  const startBlowDetection = useCallback(
    async (onBlow: () => void) => {
      blowCallbackRef.current = onBlow;

      await audioCapture.startVolumeAnalysis(
        (data: VolumeData) => {
          if (data.isBlowing && blowCallbackRef.current) {
            blowCallbackRef.current();
          }
        },
        {
          sampleIntervalMs: 100,
          blowThreshold: 120,
          minBlowDurationMs: 300,
        },
      );
    },
    [audioCapture],
  );

  /**
   * Detiene la detección de soplido.
   */
  const stopBlowDetection = useCallback(() => {
    audioCapture.stopVolumeAnalysis();
    blowCallbackRef.current = null;
  }, [audioCapture]);

  /* ── Return ──────────────────────────────── */

  return {
    /* Estado */
    audioState,
    isPlaying: audioState === 'playing',
    isEnabled,

    /* Acciones */
    playBlockAudio,
    playLevelIntro,
    replayMission,
    playSuccess,
    playFail,
    narrateStep,
    cancelAll,
    setEnabled,
    setLocale,

    /* Runner events */
    handleRunnerEvent,

    /* Captura */
    audioCapture,
    startBlowDetection,
    stopBlowDetection,

    /* Refs */
    engine,
  };
}
