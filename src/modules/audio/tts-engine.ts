/**
 * TTS Engine — wrapper de Web Speech API (SpeechSynthesis).
 *
 * Provee narración por voz sintetizada como fallback cuando
 * no hay archivos de audio pregrabados disponibles.
 *
 * Usa la API nativa del navegador `window.speechSynthesis`:
 * - Soporte amplio en navegadores modernos (Chrome, Safari, Firefox, Edge).
 * - Ideal para desarrollo y como fallback en producción.
 * - Configuración de locale, velocidad, tono y volumen.
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis
 */

/* ══════════════════════════════════════════════════════════════
 *  Tipos
 * ══════════════════════════════════════════════════════════════ */

/** Opciones para una utterance individual. */
export interface TTSOptions {
  /** Locale (ej: 'es-ES', 'en-US', 'pt-BR') */
  locale?: string;
  /** Velocidad de habla (0.1 a 2.0, default 0.9) */
  rate?: number;
  /** Tono de voz (0.0 a 2.0, default 1.1) */
  pitch?: number;
  /** Volumen (0.0 a 1.0, default 1.0) */
  volume?: number;
  /** Nombre de la voz preferida (opcional) */
  voiceName?: string;
}

/** Configuración inicial del TTSEngine. */
export interface TTSConfig {
  locale: string;
  rate: number;
  pitch: number;
  volume?: number;
  voiceName?: string;
}

/** Estado del TTS engine. */
export type TTSState = 'idle' | 'speaking' | 'paused' | 'unavailable';

/* ══════════════════════════════════════════════════════════════
 *  Detección de soporte
 * ══════════════════════════════════════════════════════════════ */

/**
 * Verifica si la Web Speech API TTS está disponible.
 */
export function isTTSAvailable(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

/**
 * Obtiene las voces disponibles del sistema.
 * Las voces se cargan de forma asíncrona en algunos navegadores.
 */
export function getAvailableVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (!isTTSAvailable()) {
      resolve([]);
      return;
    }

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      resolve(voices);
      return;
    }

    // En Chrome, las voces se cargan async
    window.speechSynthesis.addEventListener(
      'voiceschanged',
      () => {
        resolve(window.speechSynthesis.getVoices());
      },
      { once: true },
    );

    // Timeout si no llegan las voces
    setTimeout(() => {
      resolve(window.speechSynthesis.getVoices());
    }, 1000);
  });
}

/* ══════════════════════════════════════════════════════════════
 *  TTSEngine
 * ══════════════════════════════════════════════════════════════ */

export class TTSEngine {
  private defaultLocale: string;
  private defaultRate: number;
  private defaultPitch: number;
  private defaultVolume: number;
  private preferredVoiceName: string | undefined;

  /** Cache de la voz seleccionada */
  private cachedVoice: SpeechSynthesisVoice | null = null;
  private voicesLoaded = false;

  /** Utterance actual (para cancelar/pausar) */
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  constructor(config: TTSConfig) {
    this.defaultLocale = config.locale;
    this.defaultRate = config.rate;
    this.defaultPitch = config.pitch;
    this.defaultVolume = config.volume ?? 1.0;
    this.preferredVoiceName = config.voiceName;

    // Pre-cargar voces
    if (isTTSAvailable()) {
      this.loadVoice();
    }
  }

  /* ── API Pública ──────────────────────────── */

  /**
   * Habla un texto dado.
   * Retorna una promesa que se resuelve cuando termina de hablar.
   */
  speak(text: string, options?: TTSOptions): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      if (!isTTSAvailable()) {
        console.warn('[TTS] SpeechSynthesis no disponible');
        resolve();
        return;
      }

      // Cancelar cualquier utterance anterior
      this.cancel();

      const utterance = new SpeechSynthesisUtterance(text);

      // Configurar opciones
      utterance.lang = options?.locale ?? this.defaultLocale;
      utterance.rate = options?.rate ?? this.defaultRate;
      utterance.pitch = options?.pitch ?? this.defaultPitch;
      utterance.volume = options?.volume ?? this.defaultVolume;

      // Asignar voz
      const voice = this.findVoice(
        options?.voiceName,
        options?.locale ?? this.defaultLocale,
      );
      if (voice) {
        utterance.voice = voice;
      }

      this.currentUtterance = utterance;

      utterance.onend = () => {
        this.currentUtterance = null;
        resolve();
      };

      utterance.onerror = (event) => {
        this.currentUtterance = null;
        // 'canceled' no es un error real
        if (event.error === 'canceled' || event.error === 'interrupted') {
          resolve();
        } else {
          console.warn('[TTS] Error al hablar:', event.error);
          reject(new Error(`TTS Error: ${event.error}`));
        }
      };

      window.speechSynthesis.speak(utterance);
    });
  }

  /**
   * Cancela toda la síntesis de voz en curso.
   */
  cancel(): void {
    if (!isTTSAvailable()) return;
    window.speechSynthesis.cancel();
    this.currentUtterance = null;
  }

  /**
   * Pausa la síntesis de voz.
   */
  pause(): void {
    if (!isTTSAvailable()) return;
    window.speechSynthesis.pause();
  }

  /**
   * Reanuda la síntesis de voz.
   */
  resume(): void {
    if (!isTTSAvailable()) return;
    window.speechSynthesis.resume();
  }

  /**
   * ¿Está hablando actualmente?
   */
  isSpeaking(): boolean {
    if (!isTTSAvailable()) return false;
    return window.speechSynthesis.speaking;
  }

  /**
   * Obtiene el estado actual.
   */
  getState(): TTSState {
    if (!isTTSAvailable()) return 'unavailable';
    if (window.speechSynthesis.speaking) {
      return window.speechSynthesis.paused ? 'paused' : 'speaking';
    }
    return 'idle';
  }

  /**
   * Actualiza el locale por defecto.
   */
  setLocale(locale: string): void {
    this.defaultLocale = locale;
    this.cachedVoice = null; // Forzar re-selección de voz
    this.voicesLoaded = false;
    this.loadVoice();
  }

  /**
   * Obtiene las voces disponibles para un locale dado.
   */
  async getVoicesForLocale(locale: string): Promise<SpeechSynthesisVoice[]> {
    const voices = await getAvailableVoices();
    return voices.filter(
      (v) => v.lang.startsWith(locale) || v.lang.startsWith(locale.split('-')[0]),
    );
  }

  /* ── Métodos internos ──────────────────── */

  /**
   * Carga y cachea la mejor voz disponible para el locale actual.
   */
  private async loadVoice(): Promise<void> {
    if (this.voicesLoaded) return;

    const voices = await getAvailableVoices();
    this.cachedVoice = this.selectBestVoice(voices, this.defaultLocale);
    this.voicesLoaded = true;
  }

  /**
   * Busca una voz por nombre o locale.
   */
  private findVoice(
    voiceName?: string,
    locale?: string,
  ): SpeechSynthesisVoice | null {
    if (!isTTSAvailable()) return null;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) return this.cachedVoice;

    // Buscar por nombre preferido
    if (voiceName || this.preferredVoiceName) {
      const name = voiceName ?? this.preferredVoiceName;
      const found = voices.find((v) => v.name === name);
      if (found) return found;
    }

    // Buscar por locale
    if (locale) {
      return this.selectBestVoice(voices, locale);
    }

    return this.cachedVoice;
  }

  /**
   * Selecciona la mejor voz para un locale dado.
   * Prioriza: coincidencia exacta > idioma base > default.
   */
  private selectBestVoice(
    voices: SpeechSynthesisVoice[],
    locale: string,
  ): SpeechSynthesisVoice | null {
    if (voices.length === 0) return null;

    // 1. Coincidencia exacta (ej: 'es-ES')
    const exact = voices.find((v) => v.lang === locale);
    if (exact) return exact;

    // 2. Mismo idioma base (ej: 'es-*')
    const baseLang = locale.split('-')[0];
    const sameLang = voices.find((v) => v.lang.startsWith(baseLang));
    if (sameLang) return sameLang;

    // 3. Voz por defecto del sistema
    const defaultVoice = voices.find((v) => v.default);
    if (defaultVoice) return defaultVoice;

    // 4. Primera disponible
    return voices[0];
  }
}
