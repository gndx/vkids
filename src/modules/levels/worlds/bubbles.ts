import type { LevelDefinition } from '@/types/level';

/**
 * 🫧 Mundo "Burbujas" — Reto 3: Burbuja de Jabón
 *
 * Enseña: REPETICIÓN / LOOPS
 *
 * Contexto: Patio con pompas de jabón. El personaje tiene un aro
 * y necesita soplar varias veces para llenar el aire de burbujas
 * y "hacer reír" a un perrito 🐶.
 *
 * Mecánicas clave:
 * - BLOW = soplar una burbuja
 * - REPEAT = repetir la acción anterior N veces
 *   (selector visual: • •• ••• representado por puntos)
 * - Al completar el número de burbujas, el perrito se ríe
 *
 * Progresión:
 *  3-1: Soplar 2 burbujas (solo BLOW, sin REPEAT)
 *  3-2: Soplar 3 burbujas (introduce REPEAT como opción)
 *  3-3: Soplar 4 burbujas (REPEAT recomendado)
 *  3-4: Soplar 5 burbujas (REPEAT obligatorio por maxBlocks)
 *
 * Nota: Este mundo usa un "grid" mínimo (1×1) porque la mecánica
 * no es de movimiento sino de acciones repetidas.
 */

// ════════════════════════════════════════════════════════════
// Nivel 3-1: "Dos burbujitas"
// Sin movimiento — Solo soplar 2 veces
// Bloques: BLOW
// Solución: BLOW, BLOW
// ════════════════════════════════════════════════════════════
const level_3_1: LevelDefinition = {
  id: 'bubbles-3-1',
  worldId: 'bubbles',
  order: 1,
  icon: '🫧',
  introAudioKey: 'level.bubbles.3-1.intro',
  allowedActions: ['BLOW'],
  maxBlocks: 4,
  gridSize: { cols: 3, rows: 3 },
  playerStart: { col: 1, row: 2 },
  playerStartDirection: 'up',
  scene: {
    backgroundColor: 'bg-world-bubbles',
    playerSprite: '🧒',
    floorTile: '🟩',
    decorations: [
      { position: { col: 0, row: 0 }, sprite: '🌸', label: 'flor' },
      { position: { col: 2, row: 0 }, sprite: '🌻', label: 'girasol' },
      { position: { col: 0, row: 2 }, sprite: '🪣', label: 'balde' },
    ],
    entities: [
      {
        id: 'doggy',
        type: 'npc',
        position: { col: 1, row: 0 },
        sprite: '🐶',
        initialState: 'waiting',
        props: { happyAt: 2 },
      },
      {
        id: 'bubble-zone',
        type: 'bubble_zone',
        position: { col: 1, row: 1 },
        sprite: '🫧',
        initialState: 'empty',
        props: { maxBubbles: 2 },
      },
    ],
  },
  goal: {
    type: 'create_items',
    requiredCount: 2,
    audioKey: 'level.bubbles.3-1.goal',
  },
  solutions: [
    { steps: ['BLOW', 'BLOW'], isOptimal: true },
  ],
  hints: [
    {
      audioKey: 'level.bubbles.3-1.hint1',
      highlightBlockIndex: 0,
      debugMessage: 'Pon soplar dos veces',
    },
  ],
  obstacles: [],
  requiredAssets: [
    'audio/es/levels/bubbles-3-1-intro.mp3',
    'sprites/bubbles/bubble.png',
  ],
  parentInstructions: {
    concept: 'Repetición manual: realizar la misma acción varias veces colocando bloques individuales.',
    howToGuide: 'El niño/a debe tocar el bloque "Soplar" (💨) dos veces para crear dos burbujas y hacer reír al perrito. Luego presiona Play (▶️) para ver las burbujas aparecer.',
    availableBlocks: 'Soplar (💨): crea una burbuja de jabón.',
    tip: 'Este nivel prepara el terreno para el concepto de "repetir". Por ahora, el niño/a pone cada acción a mano. Más adelante descubrirá que hay una forma más rápida.',
  },
};

// ════════════════════════════════════════════════════════════
// Nivel 3-2: "Tres burbujas"
// Introduce REPEAT como alternativa
// Bloques: BLOW, REPEAT
// Solución: BLOW, BLOW, BLOW  ó  BLOW + REPEAT(3)
// ════════════════════════════════════════════════════════════
const level_3_2: LevelDefinition = {
  id: 'bubbles-3-2',
  worldId: 'bubbles',
  order: 2,
  icon: '🫧',
  introAudioKey: 'level.bubbles.3-2.intro',
  allowedActions: ['BLOW', 'REPEAT'],
  maxBlocks: 5,
  gridSize: { cols: 3, rows: 3 },
  playerStart: { col: 1, row: 2 },
  playerStartDirection: 'up',
  scene: {
    backgroundColor: 'bg-world-bubbles',
    playerSprite: '🧒',
    floorTile: '🟩',
    decorations: [
      { position: { col: 0, row: 1 }, sprite: '🦋', label: 'mariposa' },
      { position: { col: 2, row: 2 }, sprite: '🌈', label: 'arcoíris' },
    ],
    entities: [
      {
        id: 'doggy',
        type: 'npc',
        position: { col: 1, row: 0 },
        sprite: '🐶',
        initialState: 'waiting',
        props: { happyAt: 3 },
      },
      {
        id: 'bubble-zone',
        type: 'bubble_zone',
        position: { col: 1, row: 1 },
        sprite: '🫧',
        initialState: 'empty',
        props: { maxBubbles: 3 },
      },
    ],
  },
  goal: {
    type: 'create_items',
    requiredCount: 3,
    audioKey: 'level.bubbles.3-2.goal',
  },
  solutions: [
    { steps: ['BLOW', 'BLOW', 'BLOW'], isOptimal: false },
    { steps: ['BLOW', 'REPEAT'], isOptimal: true },
  ],
  hints: [
    {
      audioKey: 'level.bubbles.3-2.hint1',
      highlightBlockIndex: 0,
      debugMessage:
        'Puedes soplar tres veces… o usar el bloque de repetir.',
    },
    {
      audioKey: 'level.bubbles.3-2.hint2',
      debugMessage: 'Pon soplar y luego repetir con 3 puntos (•••)',
    },
  ],
  obstacles: [],
  requiredAssets: [
    'audio/es/levels/bubbles-3-2-intro.mp3',
    'sprites/bubbles/bubble.png',
  ],
  parentInstructions: {
    concept: 'Introducción a loops: aparece el bloque "Repetir" como alternativa a poner la misma acción muchas veces.',
    howToGuide: 'Necesita 3 burbujas. Puede hacerlo de dos formas: poner "Soplar" tres veces, o poner "Soplar" + "Repetir" (🔁) y seleccionar 3 puntos (•••). Ambas son válidas, pero "Repetir" es más eficiente.',
    availableBlocks: 'Soplar (💨): crea una burbuja. Repetir (🔁): repite la acción anterior las veces que indiquen los puntos (se elige tocando el bloque).',
    tip: 'No obligues a usar "Repetir". Deja que el niño/a descubra por sí mismo que existe otra forma. Si pone soplar tres veces, felicítalo también.',
  },
};

// ════════════════════════════════════════════════════════════
// Nivel 3-3: "¡Más burbujas!"
// REPEAT recomendado — 4 burbujas
// Bloques: BLOW, REPEAT
// maxBlocks: 4 (fuerza a ser eficiente)
// Solución: BLOW + REPEAT(4)
// ════════════════════════════════════════════════════════════
const level_3_3: LevelDefinition = {
  id: 'bubbles-3-3',
  worldId: 'bubbles',
  order: 3,
  icon: '💨',
  introAudioKey: 'level.bubbles.3-3.intro',
  allowedActions: ['BLOW', 'REPEAT'],
  maxBlocks: 4,
  gridSize: { cols: 3, rows: 3 },
  playerStart: { col: 1, row: 2 },
  playerStartDirection: 'up',
  scene: {
    backgroundColor: 'bg-world-bubbles',
    playerSprite: '🧒',
    floorTile: '🟩',
    decorations: [
      { position: { col: 0, row: 0 }, sprite: '☁️', label: 'nube' },
      { position: { col: 2, row: 0 }, sprite: '☁️', label: 'nube' },
      { position: { col: 0, row: 2 }, sprite: '🌺', label: 'flor' },
    ],
    entities: [
      {
        id: 'doggy',
        type: 'npc',
        position: { col: 1, row: 0 },
        sprite: '🐶',
        initialState: 'waiting',
        props: { happyAt: 4 },
      },
      {
        id: 'bubble-zone',
        type: 'bubble_zone',
        position: { col: 1, row: 1 },
        sprite: '🫧',
        initialState: 'empty',
        props: { maxBubbles: 4 },
      },
    ],
  },
  goal: {
    type: 'create_items',
    requiredCount: 4,
    audioKey: 'level.bubbles.3-3.goal',
  },
  solutions: [
    { steps: ['BLOW', 'REPEAT'], isOptimal: true },
    { steps: ['BLOW', 'BLOW', 'BLOW', 'BLOW'], isOptimal: false },
  ],
  hints: [
    {
      audioKey: 'level.bubbles.3-3.hint1',
      highlightBlockIndex: 1,
      debugMessage: 'Usa repetir con 4 puntos (••••) para ser más rápido',
    },
  ],
  obstacles: [],
  requiredAssets: [
    'audio/es/levels/bubbles-3-3-intro.mp3',
    'sprites/bubbles/bubble.png',
  ],
  parentInstructions: {
    concept: 'Loops recomendados: usar "Repetir" se vuelve la mejor estrategia porque se necesitan más burbujas.',
    howToGuide: 'Necesita 4 burbujas pero tiene espacio para pocos bloques. La forma más eficiente es: "Soplar" + "Repetir" con 4 puntos (••••). También puede poner "Soplar" cuatro veces si cabe.',
    availableBlocks: 'Soplar (💨): crea una burbuja. Repetir (🔁): repite la acción anterior N veces. Toca "Repetir" en el carril para elegir cuántas veces.',
    tip: 'Si el niño/a intenta poner 4 bloques de soplar y no le caben, pregúntale: "¿Hay algún bloque que te ayude a hacer lo mismo con menos?". Esto estimula el pensamiento de optimización.',
  },
};

// ════════════════════════════════════════════════════════════
// Nivel 3-4: "¡Fiesta de burbujas!"
// REPEAT obligatorio — 5 burbujas con maxBlocks=3
// Bloques: BLOW, REPEAT
// Solución: BLOW + REPEAT(5)
// ════════════════════════════════════════════════════════════
const level_3_4: LevelDefinition = {
  id: 'bubbles-3-4',
  worldId: 'bubbles',
  order: 4,
  icon: '🏆',
  introAudioKey: 'level.bubbles.3-4.intro',
  allowedActions: ['BLOW', 'REPEAT'],
  maxBlocks: 3,
  gridSize: { cols: 3, rows: 3 },
  playerStart: { col: 1, row: 2 },
  playerStartDirection: 'up',
  scene: {
    backgroundColor: 'bg-world-bubbles',
    playerSprite: '🧒',
    floorTile: '🟩',
    decorations: [
      { position: { col: 0, row: 0 }, sprite: '🎉', label: 'fiesta' },
      { position: { col: 2, row: 0 }, sprite: '🎊', label: 'confeti' },
      { position: { col: 0, row: 1 }, sprite: '🦋', label: 'mariposa' },
      { position: { col: 2, row: 1 }, sprite: '🐦', label: 'pajarito' },
    ],
    entities: [
      {
        id: 'doggy',
        type: 'npc',
        position: { col: 1, row: 0 },
        sprite: '🐶',
        initialState: 'waiting',
        props: { happyAt: 5 },
      },
      {
        id: 'bubble-zone',
        type: 'bubble_zone',
        position: { col: 1, row: 1 },
        sprite: '🫧',
        initialState: 'empty',
        props: { maxBubbles: 5 },
      },
    ],
  },
  goal: {
    type: 'create_items',
    requiredCount: 5,
    audioKey: 'level.bubbles.3-4.goal',
  },
  solutions: [
    { steps: ['BLOW', 'REPEAT'], isOptimal: true },
  ],
  hints: [
    {
      audioKey: 'level.bubbles.3-4.hint1',
      highlightBlockIndex: 1,
      debugMessage:
        'Necesitas 5 burbujas pero solo puedes poner 3 bloques. ¡Usa repetir!',
    },
    {
      audioKey: 'level.bubbles.3-4.hint2',
      debugMessage: 'Pon soplar y repetir con 5 puntos (•••••)',
    },
  ],
  obstacles: [],
  requiredAssets: [
    'audio/es/levels/bubbles-3-4-intro.mp3',
    'sprites/bubbles/bubble.png',
  ],
  parentInstructions: {
    concept: 'Loops obligatorios: necesita 5 burbujas pero solo puede colocar 3 bloques. Tiene que usar "Repetir" sí o sí.',
    howToGuide: 'Solo caben 3 bloques y necesita 5 burbujas. La única forma es: "Soplar" + "Repetir" con 5 puntos (•••••). Si intenta poner 5 bloques de soplar, verá que no caben. Esa limitación le enseña que "Repetir" es necesario.',
    availableBlocks: 'Soplar (💨): crea una burbuja. Repetir (🔁): repite la acción anterior N veces. Aquí debe elegir 5 puntos.',
    tip: 'Este nivel es un "¡ajá!" importante: el niño/a descubre que repetir no solo es cómodo, sino necesario. Es un concepto fundamental en programación. Celebra cuando lo resuelva.',
  },
};

/**
 * Todos los niveles del mundo "Burbujas" (Burbuja de Jabón).
 */
export const bubblesLevels: LevelDefinition[] = [
  level_3_1,
  level_3_2,
  level_3_3,
  level_3_4,
];
