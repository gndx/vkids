/**
 * Tipos para el sistema de grid / tablero del juego.
 */

/**
 * Posición en el grid (columna/fila, 0-based).
 *
 *   col →
 * row  (0,0) (1,0) (2,0) (3,0)
 *  ↓   (0,1) (1,1) (2,1) (3,1)
 *      (0,2) (1,2) (2,2) (3,2)
 *      (0,3) (1,3) (2,3) (3,3)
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

/**
 * Helpers de posición.
 */
export function positionsEqual(a: GridPosition, b: GridPosition): boolean {
  return a.col === b.col && a.row === b.row;
}

export function positionToString(pos: GridPosition): string {
  return `(${pos.col},${pos.row})`;
}

/**
 * Calcula la nueva posición al moverse en una dirección.
 */
export function moveInDirection(pos: GridPosition, dir: Direction): GridPosition {
  switch (dir) {
    case 'up':
      return { col: pos.col, row: pos.row - 1 };
    case 'down':
      return { col: pos.col, row: pos.row + 1 };
    case 'left':
      return { col: pos.col - 1, row: pos.row };
    case 'right':
      return { col: pos.col + 1, row: pos.row };
  }
}

/**
 * Gira una dirección 90° a la izquierda.
 */
export function turnLeft(dir: Direction): Direction {
  const map: Record<Direction, Direction> = {
    up: 'left',
    left: 'down',
    down: 'right',
    right: 'up',
  };
  return map[dir];
}

/**
 * Gira una dirección 90° a la derecha.
 */
export function turnRight(dir: Direction): Direction {
  const map: Record<Direction, Direction> = {
    up: 'right',
    right: 'down',
    down: 'left',
    left: 'up',
  };
  return map[dir];
}
