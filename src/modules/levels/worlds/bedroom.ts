import type { LevelDefinition } from '@/types/level';

/**
 * 🧸 Mundo "Habitación" — Reto 1: Camino al Osito
 *
 * Enseña: SECUENCIAS (orden de instrucciones)
 *
 * Contexto: Habitación con juguetes. Un osito está en una alfombra,
 * el personaje (gatito 🐱) empieza en otra posición.
 * Objetivo: "Lleva al gatito con el osito."
 *
 * Progresión:
 *  1-1: 3 pasos en línea recta (muy fácil)
 *  1-2: 4 pasos en línea recta
 *  1-3: 3 pasos + 1 giro (introduce TURN_RIGHT)
 *  1-4: 5 pasos + 2 giros (combina todo)
 */

// ════════════════════════════════════════════════════════════
// Nivel 1-1: "Tres pasitos"
// Grid 4x4 — Gatito en (0,3) mirando ↑, Osito en (0,0)
// Solución: MOVE, MOVE, MOVE
// ════════════════════════════════════════════════════════════
const level_1_1: LevelDefinition = {
  id: 'bedroom-1-1',
  worldId: 'bedroom',
  order: 1,
  icon: '🐾',
  introAudioKey: 'level.bedroom.1-1.intro',
  allowedActions: ['MOVE'],
  maxBlocks: 5,
  gridSize: { cols: 4, rows: 4 },
  playerStart: { col: 0, row: 3 },
  playerStartDirection: 'up',
  scene: {
    backgroundColor: 'bg-world-bedroom',
    playerSprite: '🐱',
    floorTile: '🟫',
    decorations: [
      { position: { col: 2, row: 1 }, sprite: '🧩', label: 'rompecabezas' },
      { position: { col: 3, row: 3 }, sprite: '🎈', label: 'globo' },
      { position: { col: 1, row: 2 }, sprite: '🖍️', label: 'crayón' },
    ],
    entities: [
      {
        id: 'bear-target',
        type: 'target',
        position: { col: 0, row: 0 },
        sprite: '🧸',
        initialState: 'waiting',
      },
    ],
  },
  goal: {
    type: 'reach_target',
    targetPosition: { col: 0, row: 0 },
    audioKey: 'level.bedroom.1-1.goal',
  },
  solutions: [
    { steps: ['MOVE', 'MOVE', 'MOVE'], isOptimal: true },
  ],
  hints: [
    {
      audioKey: 'level.bedroom.1-1.hint1',
      highlightBlockIndex: 0,
      debugMessage: 'El gatito necesita avanzar 3 veces hacia arriba',
    },
  ],
  obstacles: [],
  requiredAssets: [
    'audio/es/levels/bedroom-1-1-intro.mp3',
    'sprites/bedroom/floor.png',
  ],
  parentInstructions: {
    concept: 'Secuencias: poner instrucciones en orden para que el personaje llegue a su destino.',
    howToGuide: 'Pide a tu hijo/a que toque el bloque de "Avanzar" (flecha verde ⬆️) tres veces para que el gatito camine hacia el osito. Luego presiona el botón grande de Play (▶️) para ver al gatito moverse.',
    availableBlocks: 'Avanzar (⬆️): mueve al gatito un paso hacia donde mira.',
    tip: 'Es el primer nivel. Deja que explore tocando los bloques libremente. Si se equivoca, el gatito simplemente no llega y puede volver a intentarlo sin problema.',
  },
};

// ════════════════════════════════════════════════════════════
// Nivel 1-2: "Un poco más lejos"
// Grid 5x5 — Gatito en (0,4) mirando ↑, Osito en (0,0)
// Solución: MOVE × 4
// ════════════════════════════════════════════════════════════
const level_1_2: LevelDefinition = {
  id: 'bedroom-1-2',
  worldId: 'bedroom',
  order: 2,
  icon: '🐾',
  introAudioKey: 'level.bedroom.1-2.intro',
  allowedActions: ['MOVE'],
  maxBlocks: 6,
  gridSize: { cols: 5, rows: 5 },
  playerStart: { col: 0, row: 4 },
  playerStartDirection: 'up',
  scene: {
    backgroundColor: 'bg-world-bedroom',
    playerSprite: '🐱',
    floorTile: '🟫',
    decorations: [
      { position: { col: 3, row: 2 }, sprite: '🚂', label: 'trenecito' },
      { position: { col: 4, row: 4 }, sprite: '🎨', label: 'paleta' },
      { position: { col: 2, row: 3 }, sprite: '📚', label: 'libros' },
    ],
    entities: [
      {
        id: 'bear-target',
        type: 'target',
        position: { col: 0, row: 0 },
        sprite: '🧸',
        initialState: 'waiting',
      },
    ],
  },
  goal: {
    type: 'reach_target',
    targetPosition: { col: 0, row: 0 },
    audioKey: 'level.bedroom.1-2.goal',
  },
  solutions: [
    { steps: ['MOVE', 'MOVE', 'MOVE', 'MOVE'], isOptimal: true },
  ],
  hints: [
    {
      audioKey: 'level.bedroom.1-2.hint1',
      highlightBlockIndex: 0,
      debugMessage: 'El gatito necesita avanzar 4 veces hacia arriba',
    },
  ],
  obstacles: [],
  requiredAssets: [
    'audio/es/levels/bedroom-1-2-intro.mp3',
    'sprites/bedroom/floor.png',
  ],
  parentInstructions: {
    concept: 'Secuencias más largas: el mismo concepto, pero con más pasos para reforzar la idea de "orden".',
    howToGuide: 'El gatito necesita avanzar 4 veces (un paso más que antes). Anima a tu hijo/a a contar cuántas casillas hay hasta el osito y poner esa cantidad de bloques "Avanzar".',
    availableBlocks: 'Avanzar (⬆️): mueve al gatito un paso hacia donde mira.',
    tip: 'Si el niño/a pone más o menos bloques de los necesarios, deja que ejecute y observe qué pasa. Aprender del error es parte del proceso.',
  },
};

// ════════════════════════════════════════════════════════════
// Nivel 1-3: "¡Hay que girar!"
// Grid 4x4 — Gatito en (0,3) mirando ↑, Osito en (2,1)
// Solución: MOVE, MOVE, TURN_RIGHT, MOVE, MOVE
// ════════════════════════════════════════════════════════════
const level_1_3: LevelDefinition = {
  id: 'bedroom-1-3',
  worldId: 'bedroom',
  order: 3,
  icon: '🔀',
  introAudioKey: 'level.bedroom.1-3.intro',
  allowedActions: ['MOVE', 'TURN_RIGHT'],
  maxBlocks: 7,
  gridSize: { cols: 4, rows: 4 },
  playerStart: { col: 0, row: 3 },
  playerStartDirection: 'up',
  scene: {
    backgroundColor: 'bg-world-bedroom',
    playerSprite: '🐱',
    floorTile: '🟫',
    decorations: [
      { position: { col: 3, row: 0 }, sprite: '🛏️', label: 'cama' },
      { position: { col: 0, row: 0 }, sprite: '🪑', label: 'silla' },
      { position: { col: 3, row: 3 }, sprite: '🧩', label: 'rompecabezas' },
    ],
    entities: [
      {
        id: 'bear-target',
        type: 'target',
        position: { col: 2, row: 1 },
        sprite: '🧸',
        initialState: 'waiting',
      },
    ],
  },
  goal: {
    type: 'reach_target',
    targetPosition: { col: 2, row: 1 },
    audioKey: 'level.bedroom.1-3.goal',
  },
  solutions: [
    {
      steps: ['MOVE', 'MOVE', 'TURN_RIGHT', 'MOVE', 'MOVE'],
      isOptimal: true,
    },
  ],
  hints: [
    {
      audioKey: 'level.bedroom.1-3.hint1',
      highlightBlockIndex: 2,
      debugMessage: 'Necesita girar a la derecha después de avanzar 2',
    },
    {
      audioKey: 'level.bedroom.1-3.hint2',
      debugMessage: 'Avanza, avanza, gira, avanza, avanza',
    },
  ],
  obstacles: [],
  requiredAssets: [
    'audio/es/levels/bedroom-1-3-intro.mp3',
    'sprites/bedroom/floor.png',
  ],
  parentInstructions: {
    concept: 'Giros: introduce el concepto de cambiar de dirección dentro de una secuencia.',
    howToGuide: 'El osito ya no está en línea recta. El niño/a debe avanzar 2 veces, luego usar "Girar derecha" (↪️) para cambiar de dirección, y avanzar 2 veces más. Puedes señalar en la pantalla hacia dónde necesita ir el gatito.',
    availableBlocks: 'Avanzar (⬆️): un paso adelante. Girar derecha (↪️): el gatito mira hacia la derecha (no se mueve de casilla, solo cambia de dirección).',
    tip: 'Si no entiende el giro, muéstrale con la mano: "primero sube, luego mira para allá, y después camina". Los giros son el concepto más nuevo aquí.',
  },
};

// ════════════════════════════════════════════════════════════
// Nivel 1-4: "Camino con curvas"
// Grid 5x5 — Gatito en (0,4) mirando ↑, Osito en (3,0)
// Obstáculo en (0,1) bloquea el camino directo
// Solución: MOVE, MOVE, TURN_RIGHT, MOVE, MOVE, MOVE, TURN_LEFT, MOVE, MOVE
//
//  . . . 🧸 .       row 0
//  🪨 . . .  .       row 1
//  . . . .  .       row 2
//  . . . .  .       row 3
//  🐱 . . .  .       row 4
// ════════════════════════════════════════════════════════════
const level_1_4: LevelDefinition = {
  id: 'bedroom-1-4',
  worldId: 'bedroom',
  order: 4,
  icon: '🏆',
  introAudioKey: 'level.bedroom.1-4.intro',
  allowedActions: ['MOVE', 'TURN_LEFT', 'TURN_RIGHT'],
  maxBlocks: 10,
  gridSize: { cols: 5, rows: 5 },
  playerStart: { col: 0, row: 4 },
  playerStartDirection: 'up',
  scene: {
    backgroundColor: 'bg-world-bedroom',
    playerSprite: '🐱',
    floorTile: '🟫',
    decorations: [
      { position: { col: 4, row: 0 }, sprite: '🛏️', label: 'cama' },
      { position: { col: 4, row: 4 }, sprite: '🪀', label: 'yoyo' },
      { position: { col: 2, row: 3 }, sprite: '🎈', label: 'globo' },
    ],
    entities: [
      {
        id: 'bear-target',
        type: 'target',
        position: { col: 3, row: 0 },
        sprite: '🧸',
        initialState: 'waiting',
      },
    ],
  },
  goal: {
    type: 'reach_target',
    targetPosition: { col: 3, row: 0 },
    audioKey: 'level.bedroom.1-4.goal',
  },
  solutions: [
    {
      // Sube 2, gira derecha, avanza 3, gira izquierda, sube 2
      steps: [
        'MOVE', 'MOVE',
        'TURN_RIGHT',
        'MOVE', 'MOVE', 'MOVE',
        'TURN_LEFT',
        'MOVE', 'MOVE',
      ],
      isOptimal: true,
    },
    {
      // Ruta alternativa: gira primero, avanza, sube
      steps: [
        'TURN_RIGHT',
        'MOVE', 'MOVE', 'MOVE',
        'TURN_LEFT',
        'MOVE', 'MOVE', 'MOVE', 'MOVE',
      ],
      isOptimal: false,
    },
  ],
  hints: [
    {
      audioKey: 'level.bedroom.1-4.hint1',
      highlightBlockIndex: 0,
      debugMessage: 'Hay una roca bloqueando. Rodéala.',
    },
    {
      audioKey: 'level.bedroom.1-4.hint2',
      debugMessage: 'Avanza, gira, avanza más, gira otra vez, avanza',
    },
  ],
  obstacles: [{ col: 0, row: 1 }],
  requiredAssets: [
    'audio/es/levels/bedroom-1-4-intro.mp3',
    'sprites/bedroom/floor.png',
    'sprites/bedroom/rock.png',
  ],
  parentInstructions: {
    concept: 'Obstáculos y planificación: el camino directo está bloqueado, hay que pensar una ruta alternativa.',
    howToGuide: 'Hay una roca que impide ir en línea recta. El niño/a debe combinar avanzar con girar a la derecha e izquierda para rodear el obstáculo. Puedes ayudarle preguntando: "¿por dónde puede pasar el gatito?".',
    availableBlocks: 'Avanzar (⬆️): un paso adelante. Girar derecha (↪️): cambia a mirar a la derecha. Girar izquierda (↩️): cambia a mirar a la izquierda.',
    tip: 'Este es el nivel más retador del mundo Habitación. Si se frustra, recuérdale que puede borrar bloques y probar otro camino. Hay más de una solución posible.',
  },
};

/**
 * Todos los niveles del mundo "Habitación" (Camino al Osito).
 */
export const bedroomLevels: LevelDefinition[] = [
  level_1_1,
  level_1_2,
  level_1_3,
  level_1_4,
];
