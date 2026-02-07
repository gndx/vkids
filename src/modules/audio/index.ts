/**
 * Módulo de Audio — sistema completo de audio del juego.
 *
 * Componentes:
 * - AudioEngine: cola de reproducción con priorización y TTS fallback.
 * - TTSEngine: síntesis de voz con Web Speech API.
 * - AudioCapture: captura de audio del micrófono (MediaRecorder + Web Audio API).
 * - AudioMap: mapa de audios por acción, nivel y feedback.
 *
 * Priorización: instrucciones > bloque tocado > narración de ejecución.
 */

/* ── Tipos base ──────────────────────────── */
export { AudioPriority } from './audio-types';
export type { AudioClip, AudioMap } from './audio-types';

/* ── Audio Engine (cola + reproducción) ──── */
export { AudioEngine, createAudioEngine } from './audio-engine';
export type {
  AudioEngineConfig,
  AudioEngineState,
  AudioStateListener,
} from './audio-engine';

/* ── TTS Engine (Web Speech API) ─────────── */
export { TTSEngine, isTTSAvailable, getAvailableVoices } from './tts-engine';
export type { TTSOptions, TTSConfig, TTSState } from './tts-engine';

/* ── Audio Capture (MediaRecorder + Web Audio) */
export {
  AudioCapture,
  createAudioCapture,
  releaseRecordingUrl,
  isAudioCaptureSupported,
  isMediaRecorderSupported,
  isWebAudioSupported,
  getSupportedMimeType,
} from './audio-capture';
export type {
  CaptureState,
  RecordingResult,
  RecordingOptions,
  VolumeAnalysisOptions,
  VolumeCallback,
  VolumeData,
} from './audio-capture';

/* ── Audio Map (contenido localizado) ─────── */
export {
  buildAudioMap,
  getActionTTSText,
  getStepNarrationText,
  getStepCounterText,
  getFeedbackText,
  getLevelIntroText,
} from './audio-map';
export type { AudioMapEntry, GameAudioMap } from './audio-map';
