/**
 * Manifest de assets del juego.
 *
 * Lista centralizada de todos los recursos (audio, sprites, icons)
 * organizados por categoría. Se usa para precarga y validación.
 */

export interface AssetEntry {
  /** Identificador único del asset */
  key: string;
  /** Ruta relativa desde /public */
  src: string;
  /** Tipo de asset */
  type: 'audio' | 'sprite' | 'icon';
  /** ¿Requerido en la carga inicial? */
  preload: boolean;
  /** Mundo al que pertenece (null = global) */
  worldId: string | null;
}

/**
 * Manifest completo de assets.
 * Se irá llenando conforme se agreguen sprites y audios reales.
 *
 * Estructura de carpetas esperada:
 * - /public/audio/{locale}/{category}/  — audios por idioma
 * - /public/sprites/{world}/            — sprites por mundo
 * - /public/icons/actions/              — íconos de bloques (SVG)
 */
export const assetManifest: AssetEntry[] = [
  // ── Audio global (placeholder) ──────────────────────────
  // Se agregarán audios reales en la Fase 4
  // {
  //   key: 'action.move',
  //   src: '/audio/es/actions/move.mp3',
  //   type: 'audio',
  //   preload: true,
  //   worldId: null,
  // },

  // ── Sprites (placeholder) ──────────────────────────────
  // Se agregarán sprites reales en la Fase 2-3

  // ── Icons (placeholder) ────────────────────────────────
  // Se agregarán íconos SVG de bloques
];

/**
 * Filtra los assets que deben precargarse para un mundo dado.
 */
export function getAssetsForWorld(worldId: string): AssetEntry[] {
  return assetManifest.filter(
    (a) => a.preload && (a.worldId === null || a.worldId === worldId),
  );
}

/**
 * Filtra los assets por tipo.
 */
export function getAssetsByType(type: AssetEntry['type']): AssetEntry[] {
  return assetManifest.filter((a) => a.type === type);
}
