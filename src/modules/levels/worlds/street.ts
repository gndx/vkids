import type { LevelDefinition } from '@/types/level';

/**
 * 🚦 Mundo "Calle" — Reto 2: Semáforo de la Calle
 *
 * Enseña: EVENTOS / CONDICIONES (esperar, observar, luego actuar)
 *
 * Contexto: Cruce peatonal con semáforo (rojo/verde),
 * personaje es un niño con casco 👦.
 * Objetivo: "Cruza cuando esté en verde."
 *
 * Mecánicas clave:
 * - Bloque WAIT_GREEN = condición encapsulada (el niño no ve un "if")
 * - Si cruza en rojo → "¡uh-oh!" y vuelve al inicio sin castigo
 *
 * Progresión:
 *  2-1: Solo esperar y cruzar (2 pasos)
 *  2-2: Mirar primero, luego esperar y cruzar
 *  2-3: Cruce más largo (más MOVE)
 *  2-4: Doble cruce (dos semáforos)
 */

// ════════════════════════════════════════════════════════════
// Nivel 2-1: "Espera el verde"
// Grid 5x3 (horizontal) — Niño en (0,1), meta en (4,1)
// Semáforo en (2,0)
// Solución: WAIT_GREEN, MOVE, MOVE, MOVE, MOVE
// ════════════════════════════════════════════════════════════
const level_2_1: LevelDefinition = {
  id: 'street-2-1',
  worldId: 'street',
  order: 1,
  icon: '🚶',
  introAudioKey: 'level.street.2-1.intro',
  allowedActions: ['MOVE', 'WAIT_GREEN'],
  maxBlocks: 6,
  gridSize: { cols: 5, rows: 3 },
  playerStart: { col: 0, row: 1 },
  playerStartDirection: 'right',
  scene: {
    backgroundColor: 'bg-world-street',
    playerSprite: '👦',
    floorTile: '⬜',
    decorations: [
      { position: { col: 0, row: 0 }, sprite: '🏠', label: 'casa' },
      { position: { col: 4, row: 0 }, sprite: '🏪', label: 'tienda' },
      { position: { col: 0, row: 2 }, sprite: '🌳', label: 'árbol' },
      { position: { col: 4, row: 2 }, sprite: '🌳', label: 'árbol' },
    ],
    entities: [
      {
        id: 'traffic-light-1',
        type: 'traffic_light',
        position: { col: 2, row: 0 },
        sprite: '🚦',
        initialState: 'red',
        props: { cycleMs: 3000 },
      },
      {
        id: 'goal-flag',
        type: 'target',
        position: { col: 4, row: 1 },
        sprite: '🏁',
        initialState: 'waiting',
      },
    ],
  },
  goal: {
    type: 'reach_target',
    targetPosition: { col: 4, row: 1 },
    audioKey: 'level.street.2-1.goal',
  },
  solutions: [
    {
      steps: ['WAIT_GREEN', 'MOVE', 'MOVE', 'MOVE', 'MOVE'],
      isOptimal: true,
    },
  ],
  hints: [
    {
      audioKey: 'level.street.2-1.hint1',
      highlightBlockIndex: 0,
      debugMessage: 'Primero espera el verde, luego avanza',
    },
  ],
  obstacles: [],
  requiredAssets: [
    'audio/es/levels/street-2-1-intro.mp3',
    'sprites/street/crosswalk.png',
    'sprites/street/traffic-light.png',
  ],
  parentInstructions: {
    concept: 'Condiciones: esperar a que algo pase (el semáforo cambie) antes de actuar.',
    howToGuide: 'El niño/a debe poner primero el bloque "Esperar verde" (🚦) y luego varios bloques de "Avanzar" (⬆️) para cruzar la calle. Si cruza sin esperar el verde, el personaje vuelve al inicio sin castigo.',
    availableBlocks: 'Avanzar (⬆️): un paso adelante. Esperar verde (🚦): el personaje espera hasta que el semáforo cambie a verde.',
    tip: 'Aprovecha para hablar de seguridad vial real: "¿Qué hacemos nosotros antes de cruzar la calle?". Relacionar el juego con la vida real refuerza el aprendizaje.',
  },
};

// ════════════════════════════════════════════════════════════
// Nivel 2-2: "Mira primero"
// Grid 5x3 — Niño en (0,1), meta en (4,1)
// Introduce LOOK antes de WAIT_GREEN
// Solución: LOOK, WAIT_GREEN, MOVE, MOVE, MOVE, MOVE
// ════════════════════════════════════════════════════════════
const level_2_2: LevelDefinition = {
  id: 'street-2-2',
  worldId: 'street',
  order: 2,
  icon: '👀',
  introAudioKey: 'level.street.2-2.intro',
  allowedActions: ['MOVE', 'LOOK', 'WAIT_GREEN'],
  maxBlocks: 7,
  gridSize: { cols: 5, rows: 3 },
  playerStart: { col: 0, row: 1 },
  playerStartDirection: 'right',
  scene: {
    backgroundColor: 'bg-world-street',
    playerSprite: '👦',
    floorTile: '⬜',
    decorations: [
      { position: { col: 0, row: 0 }, sprite: '🏠', label: 'casa' },
      { position: { col: 4, row: 0 }, sprite: '🏫', label: 'escuela' },
      { position: { col: 1, row: 2 }, sprite: '🚗', label: 'carro' },
    ],
    entities: [
      {
        id: 'traffic-light-1',
        type: 'traffic_light',
        position: { col: 2, row: 0 },
        sprite: '🚦',
        initialState: 'red',
        props: { cycleMs: 3000 },
      },
      {
        id: 'goal-flag',
        type: 'target',
        position: { col: 4, row: 1 },
        sprite: '🏁',
        initialState: 'waiting',
      },
    ],
  },
  goal: {
    type: 'reach_target',
    targetPosition: { col: 4, row: 1 },
    audioKey: 'level.street.2-2.goal',
  },
  solutions: [
    {
      steps: ['LOOK', 'WAIT_GREEN', 'MOVE', 'MOVE', 'MOVE', 'MOVE'],
      isOptimal: true,
    },
    {
      // También válido sin LOOK (menos ideal)
      steps: ['WAIT_GREEN', 'MOVE', 'MOVE', 'MOVE', 'MOVE'],
      isOptimal: false,
    },
  ],
  hints: [
    {
      audioKey: 'level.street.2-2.hint1',
      highlightBlockIndex: 0,
      debugMessage: 'Primero mira el semáforo, luego espera el verde',
    },
    {
      audioKey: 'level.street.2-2.hint2',
      debugMessage: 'Mira → Espera verde → Camina',
    },
  ],
  obstacles: [],
  requiredAssets: [
    'audio/es/levels/street-2-2-intro.mp3',
    'sprites/street/crosswalk.png',
    'sprites/street/traffic-light.png',
  ],
  parentInstructions: {
    concept: 'Observación antes de actuar: se introduce "Mirar" como paso previo a la espera.',
    howToGuide: 'El orden ideal es: Mirar (👀) → Esperar verde (🚦) → Avanzar (⬆️) varias veces. "Mirar" representa observar el semáforo. Si el niño/a omite "Mirar", funciona igual pero no es la solución óptima.',
    availableBlocks: 'Avanzar (⬆️): un paso adelante. Mirar (👀): el personaje observa el semáforo. Esperar verde (🚦): espera hasta que esté en verde.',
    tip: 'Este nivel enseña un hábito: primero observo, luego espero, luego actúo. Es un patrón muy útil tanto en programación como en la vida real.',
  },
};

// ════════════════════════════════════════════════════════════
// Nivel 2-3: "Cruce largo"
// Grid 7x3 — Cruce de calle más ancho
// Niño en (0,1), meta en (6,1)
// Solución: LOOK, WAIT_GREEN, MOVE × 6
// ════════════════════════════════════════════════════════════
const level_2_3: LevelDefinition = {
  id: 'street-2-3',
  worldId: 'street',
  order: 3,
  icon: '🛣️',
  introAudioKey: 'level.street.2-3.intro',
  allowedActions: ['MOVE', 'LOOK', 'WAIT_GREEN'],
  maxBlocks: 9,
  gridSize: { cols: 7, rows: 3 },
  playerStart: { col: 0, row: 1 },
  playerStartDirection: 'right',
  scene: {
    backgroundColor: 'bg-world-street',
    playerSprite: '👦',
    floorTile: '⬜',
    decorations: [
      { position: { col: 0, row: 0 }, sprite: '🏠', label: 'casa' },
      { position: { col: 6, row: 0 }, sprite: '🏪', label: 'tienda' },
      { position: { col: 2, row: 2 }, sprite: '🚙', label: 'carro azul' },
      { position: { col: 5, row: 2 }, sprite: '🚕', label: 'taxi' },
    ],
    entities: [
      {
        id: 'traffic-light-1',
        type: 'traffic_light',
        position: { col: 3, row: 0 },
        sprite: '🚦',
        initialState: 'red',
        props: { cycleMs: 2500 },
      },
      {
        id: 'goal-flag',
        type: 'target',
        position: { col: 6, row: 1 },
        sprite: '🏁',
        initialState: 'waiting',
      },
    ],
  },
  goal: {
    type: 'reach_target',
    targetPosition: { col: 6, row: 1 },
    audioKey: 'level.street.2-3.goal',
  },
  solutions: [
    {
      steps: [
        'LOOK', 'WAIT_GREEN',
        'MOVE', 'MOVE', 'MOVE', 'MOVE', 'MOVE', 'MOVE',
      ],
      isOptimal: true,
    },
  ],
  hints: [
    {
      audioKey: 'level.street.2-3.hint1',
      highlightBlockIndex: 0,
      debugMessage: 'Es un cruce largo. Mira, espera y camina muchos pasos.',
    },
  ],
  obstacles: [],
  requiredAssets: [
    'audio/es/levels/street-2-3-intro.mp3',
    'sprites/street/crosswalk.png',
    'sprites/street/traffic-light.png',
  ],
  parentInstructions: {
    concept: 'Secuencias más largas con condición: la misma lógica de mirar-esperar-avanzar pero con más pasos.',
    howToGuide: 'La calle es más ancha (6 pasos). El niño/a debe: Mirar (👀) → Esperar verde (🚦) → Avanzar (⬆️) seis veces. Puede contar las casillas en la pantalla para saber cuántos bloques de avanzar necesita.',
    availableBlocks: 'Avanzar (⬆️): un paso adelante. Mirar (👀): observar el semáforo. Esperar verde (🚦): espera hasta que cambie a verde.',
    tip: 'Anima al niño/a a contar las casillas antes de poner los bloques. Contar es una habilidad que se refuerza de forma natural aquí.',
  },
};

// ════════════════════════════════════════════════════════════
// Nivel 2-4: "Dos semáforos"
// Grid 7x3 — Dos semáforos, hay que esperar dos veces
// Niño en (0,1), meta en (6,1)
// Semáforos en (2,0) y (5,0)
// Solución: LOOK, WAIT_GREEN, MOVE, MOVE, MOVE, WAIT_GREEN, MOVE, MOVE, MOVE
// ════════════════════════════════════════════════════════════
const level_2_4: LevelDefinition = {
  id: 'street-2-4',
  worldId: 'street',
  order: 4,
  icon: '🏆',
  introAudioKey: 'level.street.2-4.intro',
  allowedActions: ['MOVE', 'LOOK', 'WAIT_GREEN'],
  maxBlocks: 10,
  gridSize: { cols: 7, rows: 3 },
  playerStart: { col: 0, row: 1 },
  playerStartDirection: 'right',
  scene: {
    backgroundColor: 'bg-world-street',
    playerSprite: '👦',
    floorTile: '⬜',
    decorations: [
      { position: { col: 0, row: 0 }, sprite: '🏠', label: 'casa' },
      { position: { col: 6, row: 0 }, sprite: '🏫', label: 'escuela' },
      { position: { col: 1, row: 2 }, sprite: '🚗', label: 'carro' },
      { position: { col: 4, row: 2 }, sprite: '🚌', label: 'bus' },
    ],
    entities: [
      {
        id: 'traffic-light-1',
        type: 'traffic_light',
        position: { col: 2, row: 0 },
        sprite: '🚦',
        initialState: 'red',
        props: { cycleMs: 3000 },
      },
      {
        id: 'traffic-light-2',
        type: 'traffic_light',
        position: { col: 5, row: 0 },
        sprite: '🚦',
        initialState: 'red',
        props: { cycleMs: 2500 },
      },
      {
        id: 'goal-flag',
        type: 'target',
        position: { col: 6, row: 1 },
        sprite: '🏁',
        initialState: 'waiting',
      },
    ],
  },
  goal: {
    type: 'reach_target',
    targetPosition: { col: 6, row: 1 },
    audioKey: 'level.street.2-4.goal',
  },
  solutions: [
    {
      steps: [
        'LOOK', 'WAIT_GREEN',
        'MOVE', 'MOVE', 'MOVE',
        'WAIT_GREEN',
        'MOVE', 'MOVE', 'MOVE',
      ],
      isOptimal: true,
    },
    {
      steps: [
        'WAIT_GREEN',
        'MOVE', 'MOVE', 'MOVE',
        'LOOK', 'WAIT_GREEN',
        'MOVE', 'MOVE', 'MOVE',
      ],
      isOptimal: false,
    },
  ],
  hints: [
    {
      audioKey: 'level.street.2-4.hint1',
      highlightBlockIndex: 0,
      debugMessage: 'Hay dos semáforos. Necesitas esperar el verde dos veces.',
    },
    {
      audioKey: 'level.street.2-4.hint2',
      highlightBlockIndex: 5,
      debugMessage: 'Después del primer cruce, espera el segundo semáforo.',
    },
  ],
  obstacles: [],
  requiredAssets: [
    'audio/es/levels/street-2-4-intro.mp3',
    'sprites/street/crosswalk.png',
    'sprites/street/traffic-light.png',
  ],
  parentInstructions: {
    concept: 'Repetición de patrones: hay dos semáforos, así que hay que repetir el patrón "esperar-avanzar" dos veces.',
    howToGuide: 'Ahora hay dos semáforos en el camino. El niño/a debe: Mirar → Esperar verde → Avanzar 3 veces → Esperar verde de nuevo → Avanzar 3 veces más. Es la primera vez que un patrón se repite dentro del mismo reto.',
    availableBlocks: 'Avanzar (⬆️): un paso adelante. Mirar (👀): observar el semáforo. Esperar verde (🚦): espera el verde (se usa dos veces, una por cada semáforo).',
    tip: 'Si le cuesta, pregúntale: "¿Cuántos semáforos ves?" y luego "¿Qué haces en cada semáforo?". Dividir el problema en partes es pensamiento computacional.',
  },
};

/**
 * Todos los niveles del mundo "Calle" (Semáforo de la Calle).
 */
export const streetLevels: LevelDefinition[] = [
  level_2_1,
  level_2_2,
  level_2_3,
  level_2_4,
];
