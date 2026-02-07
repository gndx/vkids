/**
 * Estado de progreso del jugador.
 * Se persiste en localStorage / IndexedDB.
 */
export interface ProgressState {
  /** Mundos desbloqueados (IDs) */
  unlockedWorlds: string[];
  /** Último nivel jugado */
  lastLevelId: string | null;
  /** Stickers coleccionados { levelId: stickerType } */
  stickers: Record<string, StickerType>;
  /** Niveles completados (IDs) */
  completedLevels: string[];
}

/**
 * Tipos de sticker coleccionable.
 */
export type StickerType = 'star' | 'moon' | 'rainbow';

/**
 * Configuración del modo adulto.
 */
export interface GameSettings {
  /** Narración de voz habilitada */
  voiceEnabled: boolean;
  /** Idioma seleccionado */
  locale: string;
  /** Nivel de dificultad */
  difficulty: 'easy' | 'medium' | 'hard';
  /** Límite de sesión en minutos (0 = sin límite) */
  sessionLimitMinutes: number;
}

/**
 * Valores por defecto de progreso para jugador nuevo.
 */
export const defaultProgress: ProgressState = {
  unlockedWorlds: ['bedroom'],
  lastLevelId: null,
  stickers: {},
  completedLevels: [],
};

/**
 * Configuración por defecto del juego.
 */
export const defaultSettings: GameSettings = {
  voiceEnabled: true,
  locale: 'es',
  difficulty: 'easy',
  sessionLimitMinutes: 0,
};
