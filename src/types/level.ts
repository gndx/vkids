import type { ActionId, ProgramEntry } from './actions';
import type { GridPosition, Direction } from './grid';

/**
 * Tipo de objetivo del nivel.
 */
export type GoalType =
  /** Llegar a una posición objetivo */
  | 'reach_target'
  /** Crear N ítems (ej: burbujas) */
  | 'create_items'
  /** Cruzar sin fallar (ej: semáforo) */
  | 'survive';

/**
 * Definición del objetivo de un nivel.
 */
export interface Goal {
  type: GoalType;
  /** Posición objetivo (para reach_target) */
  targetPosition?: GridPosition;
  /** Cantidad de ítems requeridos (para create_items) */
  requiredCount?: number;
  /** Descripción visual / audio key del objetivo */
  audioKey: string;
}

/**
 * Solución válida para un nivel (puede haber varias).
 */
export interface Solution {
  /** Secuencia de acciones que resuelve el nivel */
  steps: ActionId[];
  /** ¿Es la solución óptima? */
  isOptimal: boolean;
}

/**
 * Pista para ayudar al niño cuando falla.
 */
export interface Hint {
  /** Audio key para la pista hablada */
  audioKey: string;
  /** Índice del bloque a resaltar (0-based) */
  highlightBlockIndex?: number;
  /** Mensaje visual (solo para modo adulto/debug) */
  debugMessage?: string;
}

/**
 * Decoración visual en una celda del grid.
 * Elementos no interactivos que embellecen el escenario.
 */
export interface Decoration {
  /** Posición en el grid */
  position: GridPosition;
  /** Ícono / sprite del elemento decorativo */
  sprite: string;
  /** Nombre descriptivo (debug) */
  label: string;
}

/**
 * Entidad interactiva del escenario (semáforo, objetivo, etc.).
 */
export interface EntityDefinition {
  /** ID único de la entidad */
  id: string;
  /** Tipo de entidad */
  type: 'target' | 'traffic_light' | 'bubble_zone' | 'item' | 'npc';
  /** Posición en el grid */
  position: GridPosition;
  /** Dirección que mira la entidad */
  direction?: Direction;
  /** Ícono / sprite */
  sprite: string;
  /** Estado inicial */
  initialState: string;
  /** Propiedades extra por tipo */
  props?: Record<string, unknown>;
}

/**
 * Configuración visual del escenario de un nivel.
 */
export interface SceneConfig {
  /** Color de fondo del escenario (Tailwind class) */
  backgroundColor: string;
  /** Sprite/ícono del personaje jugable */
  playerSprite: string;
  /** Decoraciones (elementos visuales no interactivos) */
  decorations: Decoration[];
  /** Entidades interactivas */
  entities: EntityDefinition[];
  /** Sprite de fondo por celda (ej: "tapete", "asfalto") */
  floorTile?: string;
}

/**
 * Instrucciones para el padre/tutor.
 * Texto visible solo cuando se activa la guía para padres.
 */
export interface ParentInstructions {
  /** Qué concepto de lógica enseña este reto */
  concept: string;
  /** Instrucciones paso a paso para guiar al niño */
  howToGuide: string;
  /** Qué bloques hay disponibles y qué hacen */
  availableBlocks: string;
  /** Consejo extra o dato útil para el padre */
  tip: string;
}

/**
 * Definición completa de un nivel del juego.
 */
export interface LevelDefinition {
  /** Identificador único del nivel */
  id: string;
  /** ID del mundo al que pertenece */
  worldId: string;
  /** Orden del nivel dentro del mundo (1-based) */
  order: number;
  /** Ícono representativo del nivel */
  icon: string;
  /** Audio de intro (misión hablada al entrar) */
  introAudioKey: string;
  /** Bloques permitidos en este nivel */
  allowedActions: ActionId[];
  /** Máximo de bloques que se pueden colocar */
  maxBlocks: number;
  /** Configuración del grid/escenario */
  gridSize: { cols: number; rows: number };
  /** Posición inicial del personaje */
  playerStart: GridPosition;
  /** Dirección inicial del personaje */
  playerStartDirection: Direction;
  /** Configuración visual del escenario */
  scene: SceneConfig;
  /** Objetivo del nivel */
  goal: Goal;
  /** Soluciones válidas */
  solutions: Solution[];
  /** Pistas para cuando falla */
  hints: Hint[];
  /** Obstáculos en el grid */
  obstacles: GridPosition[];
  /** Assets requeridos (para precarga) */
  requiredAssets: string[];
  /** Instrucciones para el padre/tutor (modo adulto) */
  parentInstructions: ParentInstructions;
}

/**
 * Definición de un mundo (agrupación temática de niveles).
 */
export interface World {
  /** Identificador único del mundo */
  id: string;
  /** Ícono del mundo */
  icon: string;
  /** Nombre interno (no se muestra al niño) */
  name: string;
  /** Color temático (Tailwind class) */
  themeColor: string;
  /** Niveles del mundo ordenados */
  levels: LevelDefinition[];
}

/**
 * Estado del programa del niño para un nivel.
 */
export interface ProgramState {
  /** Entradas del programa (bloques en el carril) */
  entries: ProgramEntry[];
  /** ¿El programa está vacío? */
  isEmpty: boolean;
}
