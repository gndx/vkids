/**
 * Catálogo de acciones (bloques) disponibles en el juego.
 * Cada acción representa un bloque-ícono que el niño puede usar.
 */

/**
 * Identificadores de las acciones primitivas.
 */
export type ActionId =
  | 'MOVE'
  | 'TURN_LEFT'
  | 'TURN_RIGHT'
  | 'WAIT'
  | 'BLOW'
  | 'WAIT_GREEN'
  | 'LOOK'
  | 'GRAB'
  | 'DROP'
  | 'REPEAT';

/**
 * Definición de un bloque de acción (lo que el niño ve y arrastra).
 */
export interface ActionBlock {
  /** Identificador de la acción */
  id: ActionId;
  /** Ícono visual del bloque */
  icon: string;
  /** Color de fondo del bloque (Tailwind class o hex) */
  color: string;
  /** Clave de audio para la narración al hacer tap */
  audioKey: string;
  /** ¿Es un bloque compuesto (ej: REPEAT con cantidad)? */
  isCompound: boolean;
}

/**
 * Entrada en el programa del niño (un bloque colocado en el carril).
 */
export interface ProgramEntry {
  /** Referencia al tipo de acción */
  actionId: ActionId;
  /** Para bloques compuestos: cantidad de repeticiones */
  repeatCount?: number;
  /** ID único de esta instancia en el programa */
  instanceId: string;
}

/**
 * Catálogo completo de bloques disponibles.
 */
export const ACTION_CATALOG: Record<ActionId, ActionBlock> = {
  MOVE: {
    id: 'MOVE',
    icon: '⬆️',
    color: 'bg-emerald-400',
    audioKey: 'action.move',
    isCompound: false,
  },
  TURN_LEFT: {
    id: 'TURN_LEFT',
    icon: '↩️',
    color: 'bg-blue-400',
    audioKey: 'action.turn_left',
    isCompound: false,
  },
  TURN_RIGHT: {
    id: 'TURN_RIGHT',
    icon: '↪️',
    color: 'bg-indigo-400',
    audioKey: 'action.turn_right',
    isCompound: false,
  },
  WAIT: {
    id: 'WAIT',
    icon: '⏸️',
    color: 'bg-amber-400',
    audioKey: 'action.wait',
    isCompound: false,
  },
  BLOW: {
    id: 'BLOW',
    icon: '💨',
    color: 'bg-sky-400',
    audioKey: 'action.blow',
    isCompound: false,
  },
  WAIT_GREEN: {
    id: 'WAIT_GREEN',
    icon: '🚦',
    color: 'bg-green-500',
    audioKey: 'action.wait_green',
    isCompound: false,
  },
  LOOK: {
    id: 'LOOK',
    icon: '👀',
    color: 'bg-purple-400',
    audioKey: 'action.look',
    isCompound: false,
  },
  GRAB: {
    id: 'GRAB',
    icon: '🤲',
    color: 'bg-orange-400',
    audioKey: 'action.grab',
    isCompound: false,
  },
  DROP: {
    id: 'DROP',
    icon: '👐',
    color: 'bg-rose-400',
    audioKey: 'action.drop',
    isCompound: false,
  },
  REPEAT: {
    id: 'REPEAT',
    icon: '🔁',
    color: 'bg-violet-500',
    audioKey: 'action.repeat',
    isCompound: true,
  },
};
