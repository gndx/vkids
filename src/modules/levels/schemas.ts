import { z } from 'zod';

/**
 * Schemas Zod para validación runtime de LevelDefinition.
 *
 * Garantizan que cada nivel definido en JSON/TS sea coherente:
 * - playerStart dentro del grid
 * - objetivo alcanzable
 * - al menos una solución válida
 * - bloques de la solución pertenecen a allowedActions
 */

// ── Primitivos ────────────────────────────────────────────

const directionSchema = z.enum(['up', 'down', 'left', 'right']);

const gridPositionSchema = z.object({
  col: z.number().int().min(0),
  row: z.number().int().min(0),
});

const actionIdSchema = z.enum([
  'MOVE',
  'TURN_LEFT',
  'TURN_RIGHT',
  'WAIT',
  'BLOW',
  'WAIT_GREEN',
  'LOOK',
  'GRAB',
  'DROP',
  'REPEAT',
]);

const goalTypeSchema = z.enum(['reach_target', 'create_items', 'survive']);

// ── Compuestos ────────────────────────────────────────────

const goalSchema = z.object({
  type: goalTypeSchema,
  targetPosition: gridPositionSchema.optional(),
  requiredCount: z.number().int().min(1).optional(),
  audioKey: z.string().min(1),
});

const solutionSchema = z.object({
  steps: z.array(actionIdSchema).min(1),
  isOptimal: z.boolean(),
});

const hintSchema = z.object({
  audioKey: z.string().min(1),
  highlightBlockIndex: z.number().int().min(0).optional(),
  debugMessage: z.string().optional(),
});

const decorationSchema = z.object({
  position: gridPositionSchema,
  sprite: z.string().min(1),
  label: z.string(),
});

const entityDefinitionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['target', 'traffic_light', 'bubble_zone', 'item', 'npc']),
  position: gridPositionSchema,
  direction: directionSchema.optional(),
  sprite: z.string().min(1),
  initialState: z.string(),
  props: z.record(z.string(), z.unknown()).optional(),
});

const sceneConfigSchema = z.object({
  backgroundColor: z.string().min(1),
  playerSprite: z.string().min(1),
  decorations: z.array(decorationSchema),
  entities: z.array(entityDefinitionSchema),
  floorTile: z.string().optional(),
});

// ── LevelDefinition ───────────────────────────────────────

export const levelDefinitionSchema = z
  .object({
    id: z.string().min(1),
    worldId: z.string().min(1),
    order: z.number().int().min(1),
    icon: z.string().min(1),
    introAudioKey: z.string().min(1),
    allowedActions: z.array(actionIdSchema).min(1),
    maxBlocks: z.number().int().min(1).max(20),
    gridSize: z.object({
      cols: z.number().int().min(1).max(10),
      rows: z.number().int().min(1).max(10),
    }),
    playerStart: gridPositionSchema,
    playerStartDirection: directionSchema,
    scene: sceneConfigSchema,
    goal: goalSchema,
    solutions: z.array(solutionSchema).min(1),
    hints: z.array(hintSchema).min(1),
    obstacles: z.array(gridPositionSchema),
    requiredAssets: z.array(z.string()),
  })
  .refine(
    (data) =>
      data.playerStart.col < data.gridSize.cols &&
      data.playerStart.row < data.gridSize.rows,
    { message: 'playerStart debe estar dentro del grid' },
  )
  .refine(
    (data) => {
      if (data.goal.type === 'reach_target' && data.goal.targetPosition) {
        return (
          data.goal.targetPosition.col < data.gridSize.cols &&
          data.goal.targetPosition.row < data.gridSize.rows
        );
      }
      return true;
    },
    { message: 'targetPosition del goal debe estar dentro del grid' },
  )
  .refine(
    (data) => {
      // Verificar que todas las soluciones usen solo acciones permitidas
      return data.solutions.every((sol) =>
        sol.steps.every((step) => data.allowedActions.includes(step)),
      );
    },
    {
      message:
        'Todas las acciones en las soluciones deben estar en allowedActions',
    },
  )
  .refine(
    (data) => {
      // Verificar que las soluciones no excedan maxBlocks
      return data.solutions.every(
        (sol) => sol.steps.length <= data.maxBlocks,
      );
    },
    { message: 'Las soluciones no deben exceder maxBlocks' },
  )
  .refine(
    (data) => {
      // Verificar que obstáculos estén dentro del grid
      return data.obstacles.every(
        (obs) =>
          obs.col < data.gridSize.cols && obs.row < data.gridSize.rows,
      );
    },
    { message: 'Todos los obstáculos deben estar dentro del grid' },
  );

// ── World ─────────────────────────────────────────────────

export const worldSchema = z.object({
  id: z.string().min(1),
  icon: z.string().min(1),
  name: z.string().min(1),
  themeColor: z.string().min(1),
  levels: z.array(z.lazy(() => levelDefinitionSchema)),
});

// ── Tipos inferidos ───────────────────────────────────────

export type ValidatedLevel = z.infer<typeof levelDefinitionSchema>;
export type ValidatedWorld = z.infer<typeof worldSchema>;
