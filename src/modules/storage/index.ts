/**
 * Módulo de Storage — persistencia offline del progreso.
 *
 * Usa localStorage (MVP) con posibilidad de migrar a IndexedDB.
 * Guarda progreso, stickers, configuración de adulto.
 */

export type { ProgressState, GameSettings } from './storage-types';
