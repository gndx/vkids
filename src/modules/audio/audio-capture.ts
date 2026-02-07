/**
 * Audio Capture — captura de audio del micrófono usando APIs del navegador.
 *
 * Provee dos modos de captura:
 *
 * 1. **MediaRecorder API**: graba audio del micrófono en blobs (WebM/Opus).
 *    Útil para grabar narración personalizada o para features futuras.
 *
 * 2. **Web Audio API (AudioContext + AnalyserNode)**: analiza audio en
 *    tiempo real para detectar volumen/soplido (feature del Reto 3 "Burbujas").
 *
 * Ambos usan `navigator.mediaDevices.getUserMedia()` para acceder al micrófono.
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API
 * @see https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
 */

/* ══════════════════════════════════════════════════════════════
 *  Tipos
 * ══════════════════════════════════════════════════════════════ */

/** Estado de la captura de audio. */
export type CaptureState = 'idle' | 'requesting' | 'recording' | 'analyzing' | 'error';

/** Resultado de una grabación. */
export interface RecordingResult {
  /** Blob con el audio grabado */
  blob: Blob;
  /** URL del blob (para reproducir con <audio>) */
  url: string;
  /** Duración estimada en milisegundos */
  durationMs: number;
  /** Tipo MIME del audio */
  mimeType: string;
}

/** Opciones para la grabación. */
export interface RecordingOptions {
  /** Duración máxima en ms (se detiene automáticamente) */
  maxDurationMs?: number;
  /** Tipo MIME preferido (default: 'audio/webm;codecs=opus') */
  mimeType?: string;
}

/** Opciones para el análisis de volumen. */
export interface VolumeAnalysisOptions {
  /** Intervalo de muestreo en ms (default: 100) */
  sampleIntervalMs?: number;
  /** Umbral de volumen para detección de "soplido" (0-255, default: 128) */
  blowThreshold?: number;
  /** Duración mínima del soplido para considerarlo válido (ms, default: 300) */
  minBlowDurationMs?: number;
}

/** Callback para análisis de volumen en tiempo real. */
export type VolumeCallback = (data: VolumeData) => void;

/** Datos de volumen en un punto de muestreo. */
export interface VolumeData {
  /** Nivel de volumen promedio (0-255) */
  averageVolume: number;
  /** Nivel de volumen pico (0-255) */
  peakVolume: number;
  /** ¿Se detectó un soplido? */
  isBlowing: boolean;
  /** Duración del soplido actual en ms (0 si no hay soplido) */
  blowDurationMs: number;
  /** Timestamp */
  timestamp: number;
}

/* ══════════════════════════════════════════════════════════════
 *  Detección de soporte
 * ══════════════════════════════════════════════════════════════ */

/**
 * Verifica si la captura de audio está soportada.
 */
export function isAudioCaptureSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    'mediaDevices' in navigator &&
    typeof navigator.mediaDevices.getUserMedia === 'function'
  );
}

/**
 * Verifica si MediaRecorder está disponible.
 */
export function isMediaRecorderSupported(): boolean {
  return typeof window !== 'undefined' && typeof MediaRecorder !== 'undefined';
}

/**
 * Verifica si Web Audio API está disponible.
 */
export function isWebAudioSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    (typeof AudioContext !== 'undefined' ||
      typeof (window as unknown as Record<string, unknown>).webkitAudioContext !== 'undefined')
  );
}

/**
 * Obtiene el mejor MIME type soportado para grabación.
 */
export function getSupportedMimeType(): string {
  if (!isMediaRecorderSupported()) return '';

  const types = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ];

  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }

  return '';
}

/* ══════════════════════════════════════════════════════════════
 *  AudioCapture
 * ══════════════════════════════════════════════════════════════ */

export class AudioCapture {
  private state: CaptureState = 'idle';
  private stream: MediaStream | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;

  /** Timer para análisis de volumen */
  private volumeTimer: ReturnType<typeof setInterval> | null = null;

  /** Tracking de soplido */
  private blowStartTime: number | null = null;

  /** Chunks de audio grabado */
  private chunks: Blob[] = [];
  private recordingStartTime = 0;

  /* ── API Pública: Permisos ──────────────── */

  /**
   * Solicita permiso de acceso al micrófono.
   * Retorna true si se otorgó el permiso.
   */
  async requestPermission(): Promise<boolean> {
    if (!isAudioCaptureSupported()) {
      console.warn('[AudioCapture] getUserMedia no soportado');
      return false;
    }

    this.state = 'requesting';

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      this.state = 'idle';
      return true;
    } catch (err) {
      console.warn('[AudioCapture] Permiso de micrófono denegado:', err);
      this.state = 'error';
      return false;
    }
  }

  /* ── API Pública: Grabación ─────────────── */

  /**
   * Inicia la grabación de audio del micrófono.
   *
   * @returns Promesa que se resuelve con el resultado de la grabación
   *          cuando se llama a stopRecording() o se alcanza maxDurationMs.
   */
  async startRecording(options: RecordingOptions = {}): Promise<RecordingResult> {
    if (!isMediaRecorderSupported()) {
      throw new Error('MediaRecorder no soportado en este navegador');
    }

    // Asegurar que tenemos acceso al micrófono
    if (!this.stream) {
      const granted = await this.requestPermission();
      if (!granted) {
        throw new Error('Permiso de micrófono denegado');
      }
    }

    const mimeType = options.mimeType ?? getSupportedMimeType();
    this.chunks = [];
    this.recordingStartTime = Date.now();

    return new Promise<RecordingResult>((resolve, reject) => {
      try {
        this.mediaRecorder = new MediaRecorder(this.stream!, {
          mimeType: mimeType || undefined,
        });

        this.mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            this.chunks.push(event.data);
          }
        };

        this.mediaRecorder.onstop = () => {
          const blob = new Blob(this.chunks, {
            type: mimeType || 'audio/webm',
          });
          const url = URL.createObjectURL(blob);
          const durationMs = Date.now() - this.recordingStartTime;

          this.state = 'idle';
          resolve({
            blob,
            url,
            durationMs,
            mimeType: mimeType || 'audio/webm',
          });
        };

        this.mediaRecorder.onerror = () => {
          this.state = 'error';
          reject(new Error('Error durante la grabación'));
        };

        this.mediaRecorder.start(100); // Chunks cada 100ms
        this.state = 'recording';

        // Auto-stop si hay duración máxima
        if (options.maxDurationMs) {
          setTimeout(() => {
            if (this.mediaRecorder?.state === 'recording') {
              this.stopRecording();
            }
          }, options.maxDurationMs);
        }
      } catch (err) {
        this.state = 'error';
        reject(err);
      }
    });
  }

  /**
   * Detiene la grabación en curso.
   */
  stopRecording(): void {
    if (this.mediaRecorder?.state === 'recording') {
      this.mediaRecorder.stop();
    }
  }

  /* ── API Pública: Análisis de volumen ───── */

  /**
   * Inicia el análisis de volumen en tiempo real.
   * Detecta el nivel de audio y soplidos.
   *
   * Usa Web Audio API (AudioContext + AnalyserNode) para
   * procesar la señal del micrófono en tiempo real.
   */
  async startVolumeAnalysis(
    callback: VolumeCallback,
    options: VolumeAnalysisOptions = {},
  ): Promise<void> {
    const {
      sampleIntervalMs = 100,
      blowThreshold = 128,
      minBlowDurationMs = 300,
    } = options;

    if (!isWebAudioSupported()) {
      console.warn('[AudioCapture] Web Audio API no soportada');
      return;
    }

    // Asegurar acceso al micrófono
    if (!this.stream) {
      const granted = await this.requestPermission();
      if (!granted) return;
    }

    // Crear AudioContext y AnalyserNode
    const AudioCtx =
      AudioContext ||
      (window as unknown as Record<string, typeof AudioContext>).webkitAudioContext;

    this.audioContext = new AudioCtx();
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.8;

    // Conectar micrófono al analyser
    this.sourceNode = this.audioContext.createMediaStreamSource(this.stream!);
    this.sourceNode.connect(this.analyser);

    this.state = 'analyzing';
    this.blowStartTime = null;

    // Buffer para datos de frecuencia
    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    // Muestreo periódico
    this.volumeTimer = setInterval(() => {
      if (!this.analyser) return;

      this.analyser.getByteFrequencyData(dataArray);

      // Calcular volumen promedio y pico
      let sum = 0;
      let peak = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
        if (dataArray[i] > peak) peak = dataArray[i];
      }
      const average = sum / bufferLength;

      // Detectar soplido
      const now = Date.now();
      const isLoud = average > blowThreshold;

      if (isLoud && !this.blowStartTime) {
        this.blowStartTime = now;
      } else if (!isLoud) {
        this.blowStartTime = null;
      }

      const blowDurationMs = this.blowStartTime
        ? now - this.blowStartTime
        : 0;

      const isBlowing = blowDurationMs >= minBlowDurationMs;

      callback({
        averageVolume: Math.round(average),
        peakVolume: peak,
        isBlowing,
        blowDurationMs,
        timestamp: now,
      });
    }, sampleIntervalMs);
  }

  /**
   * Detiene el análisis de volumen.
   */
  stopVolumeAnalysis(): void {
    if (this.volumeTimer) {
      clearInterval(this.volumeTimer);
      this.volumeTimer = null;
    }

    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }

    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }

    this.analyser = null;
    this.blowStartTime = null;

    if (this.state === 'analyzing') {
      this.state = 'idle';
    }
  }

  /* ── Estado ──────────────────────────────── */

  /** Obtiene el estado actual de la captura. */
  getState(): CaptureState {
    return this.state;
  }

  /** ¿Está grabando? */
  isRecording(): boolean {
    return this.state === 'recording';
  }

  /** ¿Está analizando volumen? */
  isAnalyzing(): boolean {
    return this.state === 'analyzing';
  }

  /** ¿Tiene permiso de micrófono? */
  hasPermission(): boolean {
    return this.stream !== null && this.stream.active;
  }

  /* ── Limpieza ──────────────────────────── */

  /**
   * Detiene todo y libera recursos.
   */
  destroy(): void {
    this.stopRecording();
    this.stopVolumeAnalysis();

    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }

    this.state = 'idle';
  }
}

/* ══════════════════════════════════════════════════════════════
 *  Factory
 * ══════════════════════════════════════════════════════════════ */

/**
 * Crea una instancia de AudioCapture.
 */
export function createAudioCapture(): AudioCapture {
  return new AudioCapture();
}

/**
 * Libera la URL de un blob de audio creado por la grabación.
 */
export function releaseRecordingUrl(url: string): void {
  URL.revokeObjectURL(url);
}
