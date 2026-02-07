/**
 * Tipos para el sistema de grid / tablero del juego.
 */

/**
 * Posición en el grid (fila/columna, 0-based).
 */
export interface GridPosition {
  col: number;
  row: number;
}

/**
 * Direcciones cardinales para el movimiento del personaje.
 */
export type Direction = 'up' | 'down' | 'left' | 'right';

/**
 * Tipo de celda en el grid.
 */
export type CellType =
  | 'empty'
  | 'obstacle'
  | 'start'
  | 'target'
  | 'decoration';

/**
 * Definición de una celda individual del grid.
 */
export interface GridCell {
  position: GridPosition;
  type: CellType;
  /** Sprite/icono decorativo (opcional) */
  sprite?: string;
}

/**
 * Entidad dentro del grid (personaje, objetos interactivos, etc.).
 */
export interface GridEntity {
  id: string;
  position: GridPosition;
  direction: Direction;
  /** Tipo de entidad para seleccionar sprite */
  entityType: 'player' | 'target' | 'traffic_light' | 'bubble' | 'item';
  /** Estado actual de la entidad (para animaciones) */
  state: string;
}
