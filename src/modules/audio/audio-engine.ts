/**
 * Audio Engine — cola de reproducción con priorización, enqueue/cancel/interrupt.
 *
 * Gestiona toda la reproducción de audio del juego:
 * - Cola FIFO con prioridad (instrucciones > bloque tocado > narración).
 * - Interrumpe clips de menor prioridad cuando llega uno de mayor.
 * - Fallback automático a TTS (Web Speech API) si no hay archivo de audio.
 * - API simple: enqueue, cancel, cancelAll, replay.
 *
 * Usa las APIs nativas del navegador:
 * - HTMLAudioElement para archivos pregrabados.
 * - SpeechSynthesis (Web Speech API) para TTS fallback.
 */

import { AudioPriority } from './audio-types';
import type { AudioClip } from './audio-types';
import { TTSEngine, type TTSOptions } from './tts-engine';

/* ══════════════════════════════════════════════════════════════
 *  Tipos internos
 * ══════════════════════════════════════════════════════════════ */

/** Entrada en la cola de reproducción. */
interface QueueEntry {
  /** ID único de esta entrada en la cola */
  queueId: string;
  /** Clip de audio (con ruta a archivo) o null si es solo TTS */
  clip: AudioClip | null;
  /** Texto para TTS fallback (si el archivo no existe o falla) */
  ttsText?: string;
  /** Prioridad para ordenamiento y preemption */
  priority: AudioPriority;
  /** Callback al finalizar la reproducción */
  onEnd?: () => void;
  /** Callback si se cancela antes de terminar */
  onCancel?: () => void;
}

/** Estado actual del engine. */
export type AudioEngineState = 'idle' | 'playing' | 'paused' | 'destroyed';

/** Opciones de configuración del AudioEngine. */
export interface AudioEngineConfig {
  /** Volumen global (0.0 a 1.0) */
  volume: number;
  /** ¿Está habilitado el audio? */
  enabled: boolean;
  /** ¿Usar TTS como fallback cuando falta un archivo? */
  ttsFallback: boolean;
  /** Locale para TTS (ej: 'es-ES', 'en-US') */
  ttsLocale: string;
  /** Velocidad de habla TTS (0.1 a 2.0) */
  ttsRate: number;
  /** Tono de voz TTS (0.0 a 2.0) */
  ttsPitch: number;
}

/** Configuración por defecto. */
const DEFAULT_CONFIG: AudioEngineConfig = {
  volume: 1.0,
  enabled: true,
  ttsFallback: true,
  ttsLocale: 'es-ES',
  ttsRate: 0.9,
  ttsPitch: 1.1,
};

/** Listener de cambio de estado del engine. */
export type AudioStateListener = (state: AudioEngineState) => void;

/* ══════════════════════════════════════════════════════════════
 *  AudioEngine
 * ══════════════════════════════════════════════════════════════ */

let _queueIdCounter = 0;
function generateQueueId(): string {
  return `aq-${Date.now()}-${++_queueIdCounter}`;
}

export class AudioEngine {
  private config: AudioEngineConfig;
  private state: AudioEngineState = 'idle';

  /** Cola de reproducción ordenada por prioridad */
  private queue: QueueEntry[] = [];

  /** Entrada actualmente en reproducción */
  private currentEntry: QueueEntry | null = null;

  /** HTMLAudioElement activo (para archivos pregrabados) */
  private currentAudio: HTMLAudioElement | null = null;

  /** Cache de elementos de audio precargados */
  private audioCache: Map<string, HTMLAudioElement> = new Map();

  /** Motor TTS para fallback */
  private ttsEngine: TTSEngine;

  /** Listeners de cambio de estado */
  private stateListeners: Set<AudioStateListener> = new Set();

  /** Último clip reproducido (para replay) */
  private lastPlayedEntry: QueueEntry | null = null;

  constructor(config: Partial<AudioEngineConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.ttsEngine = new TTSEngine({
      locale: this.config.ttsLocale,
      rate: this.config.ttsRate,
      pitch: this.config.ttsPitch,
    });
  }

  /* ── API Pública ──────────────────────────── */

  /**
   * Encola un clip de audio para reproducción.
   * Si la prioridad es mayor que lo que se está reproduciendo, interrumpe.
   *
   * @returns ID de la entrada en la cola (para cancelar después)
   */
  enqueue(
    clip: AudioClip,
    options?: { ttsText?: string; onEnd?: () => void; onCancel?: () => void },
  ): string {
    if (this.state === 'destroyed' || !this.config.enabled) return '';

    const entry: QueueEntry = {
      queueId: generateQueueId(),
      clip,
      ttsText: options?.ttsText,
      priority: clip.priority,
      onEnd: options?.onEnd,
      onCancel: options?.onCancel,
    };

    // Si tiene mayor prioridad que lo actual, interrumpir
    if (
      this.currentEntry &&
      entry.priority > this.currentEntry.priority
    ) {
      this.interruptCurrent();
      this.queue.unshift(entry);
    } else {
      // Insertar en la cola ordenada por prioridad (mayor primero)
      const insertIdx = this.queue.findIndex(
        (q) => q.priority < entry.priority,
      );
      if (insertIdx === -1) {
        this.queue.push(entry);
      } else {
        this.queue.splice(insertIdx, 0, entry);
      }
    }

    // Si no hay nada reproduciéndose, iniciar
    if (this.state === 'idle') {
      this.processQueue();
    }

    return entry.queueId;
  }

  /**
   * Encola un texto para reproducción por TTS (sin archivo de audio).
   * Útil para narración dinámica durante la ejecución.
   */
  enqueueTTS(
    text: string,
    priority: AudioPriority = AudioPriority.NARRATION,
    options?: { onEnd?: () => void; onCancel?: () => void },
  ): string {
    if (this.state === 'destroyed' || !this.config.enabled) return '';

    const entry: QueueEntry = {
      queueId: generateQueueId(),
      clip: null,
      ttsText: text,
      priority,
      onEnd: options?.onEnd,
      onCancel: options?.onCancel,
    };

    // Misma lógica de prioridad
    if (
      this.currentEntry &&
      entry.priority > this.currentEntry.priority
    ) {
      this.interruptCurrent();
      this.queue.unshift(entry);
    } else {
      const insertIdx = this.queue.findIndex(
        (q) => q.priority < entry.priority,
      );
      if (insertIdx === -1) {
        this.queue.push(entry);
      } else {
        this.queue.splice(insertIdx, 0, entry);
      }
    }

    if (this.state === 'idle') {
      this.processQueue();
    }

    return entry.queueId;
  }

  /**
   * Cancela una entrada específica de la cola por su ID.
   */
  cancel(queueId: string): void {
    // Si es la que está sonando, interrumpir
    if (this.currentEntry?.queueId === queueId) {
      this.interruptCurrent();
      this.processQueue();
      return;
    }

    // Sacar de la cola
    const idx = this.queue.findIndex((q) => q.queueId === queueId);
    if (idx !== -1) {
      const [removed] = this.queue.splice(idx, 1);
      removed.onCancel?.();
    }
  }

  /**
   * Cancela todo y limpia la cola.
   */
  cancelAll(): void {
    this.interruptCurrent();
    for (const entry of this.queue) {
      entry.onCancel?.();
    }
    this.queue = [];
    this.setState('idle');
  }

  /**
   * Repite el último clip reproducido.
   * Ideal para el botón 🎧 "repetir misión".
   */
  replay(): void {
    if (!this.lastPlayedEntry || this.state === 'destroyed') return;

    const entry = { ...this.lastPlayedEntry, queueId: generateQueueId() };

    // El replay interrumpe todo (prioridad máxima de instrucción)
    this.cancelAll();
    this.queue.unshift(entry);
    this.processQueue();
  }

  /**
   * Pausa la reproducción actual.
   */
  pause(): void {
    if (this.state !== 'playing') return;

    if (this.currentAudio) {
      this.currentAudio.pause();
    }
    this.ttsEngine.pause();
    this.setState('paused');
  }

  /**
   * Reanuda la reproducción pausada.
   */
  resume(): void {
    if (this.state !== 'paused') return;

    if (this.currentAudio) {
      this.currentAudio.play().catch(() => {});
    }
    this.ttsEngine.resume();
    this.setState('playing');
  }

  /**
   * Precarga un archivo de audio en el cache.
   */
  preload(src: string, key: string): Promise<void> {
    return new Promise<void>((resolve) => {
      if (this.audioCache.has(key)) {
        resolve();
        return;
      }

      const audio = new Audio(src);
      audio.preload = 'auto';

      audio.addEventListener(
        'canplaythrough',
        () => {
          this.audioCache.set(key, audio);
          resolve();
        },
        { once: true },
      );

      audio.addEventListener(
        'error',
        () => {
          console.warn(`[AudioEngine] No se pudo precargar: ${src}`);
          resolve();
        },
        { once: true },
      );

      audio.load();
    });
  }

  /**
   * Precarga múltiples archivos de audio.
   */
  async preloadAll(entries: Array<{ src: string; key: string }>): Promise<void> {
    await Promise.all(entries.map((e) => this.preload(e.src, e.key)));
  }

  /* ── Configuración ──────────────────────── */

  /** Actualiza el volumen global (0.0 a 1.0). */
  setVolume(volume: number): void {
    this.config.volume = Math.max(0, Math.min(1, volume));
    if (this.currentAudio) {
      this.currentAudio.volume = this.config.volume;
    }
  }

  /** Habilita o deshabilita todo el audio. */
  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
    if (!enabled) {
      this.cancelAll();
    }
  }

  /** Actualiza el locale del TTS. */
  setLocale(locale: string): void {
    this.config.ttsLocale = locale;
    this.ttsEngine.setLocale(locale);
  }

  /** Obtiene la configuración actual. */
  getConfig(): Readonly<AudioEngineConfig> {
    return { ...this.config };
  }

  /** Obtiene el estado actual. */
  getState(): AudioEngineState {
    return this.state;
  }

  /** ¿Está reproduciendo algo? */
  isPlaying(): boolean {
    return this.state === 'playing';
  }

  /** ¿La cola está vacía y no reproduce nada? */
  isIdle(): boolean {
    return this.state === 'idle' && this.queue.length === 0;
  }

  /* ── Listeners ──────────────────────────── */

  onStateChange(listener: AudioStateListener): () => void {
    this.stateListeners.add(listener);
    return () => this.stateListeners.delete(listener);
  }

  /* ── Limpieza ──────────────────────────── */

  /**
   * Destruye el engine y libera todos los recursos.
   */
  destroy(): void {
    this.cancelAll();
    this.ttsEngine.cancel();
    this.audioCache.forEach((audio) => {
      audio.src = '';
    });
    this.audioCache.clear();
    this.stateListeners.clear();
    this.setState('destroyed');
  }

  /* ── Métodos internos ──────────────────── */

  /**
   * Procesa la cola: toma la siguiente entrada y la reproduce.
   */
  private async processQueue(): Promise<void> {
    if (this.state === 'destroyed' || this.state === 'playing') return;

    const entry = this.queue.shift();
    if (!entry) {
      this.setState('idle');
      return;
    }

    this.currentEntry = entry;
    this.lastPlayedEntry = entry;
    this.setState('playing');

    try {
      // Intentar reproducir archivo de audio primero
      if (entry.clip?.src) {
        const played = await this.playAudioFile(entry.clip.src, entry.clip.id);
        if (played) {
          entry.onEnd?.();
          this.finishCurrent();
          return;
        }
      }

      // Fallback a TTS si hay texto disponible
      if (entry.ttsText && this.config.ttsFallback) {
        await this.playTTS(entry.ttsText);
        entry.onEnd?.();
        this.finishCurrent();
        return;
      }

      // Nada que reproducir
      entry.onEnd?.();
      this.finishCurrent();
    } catch {
      // Error en reproducción — continuar con la cola
      console.warn('[AudioEngine] Error reproduciendo audio');
      entry.onEnd?.();
      this.finishCurrent();
    }
  }

  /**
   * Reproduce un archivo de audio por su ruta.
   * Usa el cache si está disponible.
   *
   * @returns true si se reprodujo correctamente, false si falló
   */
  private playAudioFile(src: string, key: string): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      // Buscar en cache
      let audio = this.audioCache.get(key);

      if (!audio) {
        audio = new Audio(src);
        audio.preload = 'auto';
      }

      audio.volume = this.config.volume;
      audio.currentTime = 0;
      this.currentAudio = audio;

      const cleanup = () => {
        audio!.removeEventListener('ended', onEnded);
        audio!.removeEventListener('error', onError);
        this.currentAudio = null;
      };

      const onEnded = () => {
        cleanup();
        resolve(true);
      };

      const onError = () => {
        cleanup();
        resolve(false);
      };

      audio.addEventListener('ended', onEnded, { once: true });
      audio.addEventListener('error', onError, { once: true });

      audio.play().catch(() => {
        cleanup();
        resolve(false);
      });
    });
  }

  /**
   * Reproduce texto por TTS usando la Web Speech API.
   */
  private playTTS(text: string): Promise<void> {
    const options: TTSOptions = {
      locale: this.config.ttsLocale,
      rate: this.config.ttsRate,
      pitch: this.config.ttsPitch,
      volume: this.config.volume,
    };

    return this.ttsEngine.speak(text, options);
  }

  /**
   * Interrumpe la reproducción actual.
   */
  private interruptCurrent(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }

    this.ttsEngine.cancel();

    if (this.currentEntry) {
      this.currentEntry.onCancel?.();
      this.currentEntry = null;
    }
  }

  /**
   * Limpia la entrada actual y procesa la siguiente.
   */
  private finishCurrent(): void {
    this.currentEntry = null;
    this.currentAudio = null;
    this.setState('idle');

    // Procesar siguiente en la cola
    if (this.queue.length > 0) {
      this.processQueue();
    }
  }

  /**
   * Actualiza el estado y notifica listeners.
   */
  private setState(newState: AudioEngineState): void {
    if (this.state === newState) return;
    this.state = newState;
    for (const listener of this.stateListeners) {
      try {
        listener(newState);
      } catch (err) {
        console.error('[AudioEngine] Error en state listener:', err);
      }
    }
  }
}

/* ══════════════════════════════════════════════════════════════
 *  Factory
 * ══════════════════════════════════════════════════════════════ */

/**
 * Crea una instancia del AudioEngine con configuración opcional.
 */
export function createAudioEngine(
  config?: Partial<AudioEngineConfig>,
): AudioEngine {
  return new AudioEngine(config);
}
