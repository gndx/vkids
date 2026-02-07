'use client';

import type { LevelDefinition } from '@/types/level';
import type { Direction } from '@/types/grid';
import type { WorldSnapshot, RuntimeEntity, PlayerAnimation } from '@/modules/runner';
import { GameUIState } from '@/modules/ui/ui-state';

interface SceneViewportProps {
  level: LevelDefinition;
  /** Snapshot del mundo desde el RunnerEngine (null = estado inicial) */
  worldSnapshot: WorldSnapshot | null;
  /** Estado de la UI para mostrar efectos globales */
  uiState: GameUIState;
}

/**
 * Escenario animado del reto — grid visual con personaje, objetivo y decoraciones.
 *
 * Fase 3: Ahora consume WorldSnapshots del RunnerEngine para:
 * - Posición y dirección del personaje con animaciones contextuales.
 * - Entidades reactivas (semáforo con ciclo, burbujas, NPC feliz).
 * - Animaciones de estado (walking, turning, blowing, waiting, etc.).
 *
 * Principios:
 * - Solo íconos grandes, sin texto.
 * - Animaciones suaves y deterministas.
 * - Fondo temático según el mundo.
 */
export function SceneViewport({
  level,
  worldSnapshot,
  uiState,
}: SceneViewportProps) {
  const { gridSize, scene, goal, obstacles } = level;

  /* ── Datos del snapshot o valores iniciales ── */
  const playerPos = worldSnapshot?.player.position ?? level.playerStart;
  const playerDir = worldSnapshot?.player.direction ?? level.playerStartDirection;
  const playerAnim = worldSnapshot?.player.animation ?? 'idle';
  const entities = worldSnapshot?.entities ?? [];
  const createdItems = worldSnapshot?.createdItems ?? 0;

  /* ── Mapas para lookup rápido ────────────── */
  const decorationMap = new Map<string, string>();
  for (const dec of scene.decorations) {
    decorationMap.set(`${dec.position.col},${dec.position.row}`, dec.sprite);
  }

  const entityMap = new Map<string, RuntimeEntity>();
  for (const ent of entities) {
    entityMap.set(`${ent.position.col},${ent.position.row}`, ent);
  }

  // Fallback: usar definiciones del nivel si no hay snapshot
  if (entities.length === 0) {
    for (const ent of scene.entities) {
      entityMap.set(`${ent.position.col},${ent.position.row}`, {
        id: ent.id,
        type: ent.type,
        position: { ...ent.position },
        direction: ent.direction ?? 'up',
        sprite: ent.sprite,
        state: ent.initialState,
        props: { ...ent.props },
      });
    }
  }

  const obstacleSet = new Set<string>();
  for (const obs of obstacles) {
    obstacleSet.add(`${obs.col},${obs.row}`);
  }

  /* ── Helpers de animación ────────────────── */
  const directionRotation: Record<Direction, string> = {
    up: 'rotate-0',
    right: 'rotate-90',
    down: 'rotate-180',
    left: '-rotate-90',
  };

  const playerAnimClass = getPlayerAnimationClass(playerAnim, uiState);
  const playerTransition = getPlayerTransitionClass(playerAnim);

  const maxCols = gridSize.cols;
  const maxRows = gridSize.rows;

  return (
    <div
      className={`
        relative w-full rounded-(--radius-card) overflow-hidden
        ${scene.backgroundColor}
        border-4 border-white/30
        shadow-inner
      `}
      style={{
        aspectRatio: `${maxCols} / ${maxRows}`,
        maxHeight: '45dvh',
      }}
      role="img"
      aria-label="Escenario del reto"
    >
      {/* Grid de celdas */}
      <div
        className="grid h-full w-full p-1 gap-0.5"
        style={{
          gridTemplateColumns: `repeat(${maxCols}, 1fr)`,
          gridTemplateRows: `repeat(${maxRows}, 1fr)`,
        }}
      >
        {Array.from({ length: maxRows }).map((_, row) =>
          Array.from({ length: maxCols }).map((_, col) => {
            const key = `${col},${row}`;
            const isPlayer =
              playerPos.col === col && playerPos.row === row;
            const decoration = decorationMap.get(key);
            const entity = entityMap.get(key);
            const isObstacle = obstacleSet.has(key);
            const isTarget =
              goal.targetPosition?.col === col &&
              goal.targetPosition?.row === row;

            return (
              <div
                key={key}
                className={`
                  relative flex items-center justify-center
                  rounded-lg
                  transition-all duration-300
                  ${isObstacle ? 'bg-stone-400/40' : 'bg-white/20'}
                `}
              >
                {/* Piso */}
                {scene.floorTile && !isObstacle && (
                  <span className="absolute inset-0 flex items-center justify-center text-sm opacity-20">
                    {scene.floorTile}
                  </span>
                )}

                {/* Obstáculo */}
                {isObstacle && (
                  <span className="text-xl md:text-2xl" role="img" aria-hidden="true">
                    🪨
                  </span>
                )}

                {/* Decoración */}
                {decoration && !isPlayer && !isObstacle && (
                  <span
                    className="text-lg md:text-2xl opacity-70"
                    role="img"
                    aria-hidden="true"
                  >
                    {decoration}
                  </span>
                )}

                {/* Entidad interactiva */}
                {entity && !isPlayer && (
                  <EntityRenderer
                    entity={entity}
                    createdItems={createdItems}
                  />
                )}

                {/* Burbujas creadas en la zona */}
                {entity?.type === 'bubble_zone' && createdItems > 0 && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex gap-0.5 flex-wrap justify-center">
                      {Array.from({ length: createdItems }).map((_, i) => (
                        <span
                          key={i}
                          className="text-sm md:text-lg animate-float"
                          style={{
                            animationDelay: `${i * 200}ms`,
                          }}
                        >
                          🫧
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Jugador */}
                {isPlayer && (
                  <span
                    className={`
                      text-2xl md:text-4xl z-10
                      ${playerTransition}
                      ${directionRotation[playerDir]}
                      ${playerAnimClass}
                    `}
                    role="img"
                    aria-label="Personaje"
                  >
                    {scene.playerSprite}
                  </span>
                )}

                {/* Overlay de éxito en la celda target */}
                {isTarget && uiState === GameUIState.SUCCESS && (
                  <div className="absolute inset-0 flex items-center justify-center z-20">
                    <span className="text-3xl animate-ping">⭐</span>
                  </div>
                )}
              </div>
            );
          }),
        )}
      </div>

      {/* Overlay de estado global */}
      {uiState === GameUIState.SUCCESS && (
        <div className="absolute inset-0 bg-accent-success/20 rounded-(--radius-card) pointer-events-none flex items-center justify-center">
          <span className="text-6xl animate-bounce">🎉</span>
        </div>
      )}

      {uiState === GameUIState.FAIL && (
        <div className="absolute inset-0 bg-accent-danger/10 rounded-(--radius-card) pointer-events-none" />
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 *  EntityRenderer — renderiza cada entidad según su tipo y estado
 * ══════════════════════════════════════════════════════════════ */

interface EntityRendererProps {
  entity: RuntimeEntity;
  createdItems: number;
}

function EntityRenderer({ entity, createdItems }: EntityRendererProps) {
  switch (entity.type) {
    case 'traffic_light':
      return <TrafficLightEntity entity={entity} />;

    case 'target':
      return (
        <span
          className={`
            text-xl md:text-3xl
            ${entity.state === 'reached' ? 'animate-bounce' : 'animate-pulse'}
          `}
          role="img"
          aria-hidden="true"
        >
          {entity.sprite}
        </span>
      );

    case 'npc':
      return <NpcEntity entity={entity} createdItems={createdItems} />;

    case 'bubble_zone':
      return (
        <span
          className={`
            text-xl md:text-3xl opacity-50
            ${entity.state === 'full' ? 'animate-bounce' : ''}
          `}
          role="img"
          aria-hidden="true"
        >
          {entity.sprite}
        </span>
      );

    default:
      return (
        <span className="text-xl md:text-3xl" role="img" aria-hidden="true">
          {entity.sprite}
        </span>
      );
  }
}

/* ── Semáforo con indicador visual de estado ── */

function TrafficLightEntity({ entity }: { entity: RuntimeEntity }) {
  const isGreen = entity.state === 'green';

  return (
    <div className="relative flex items-center justify-center">
      <span
        className={`
          text-xl md:text-3xl
          transition-all duration-500
          ${isGreen ? 'scale-110' : 'scale-100'}
        `}
        role="img"
        aria-hidden="true"
      >
        {entity.sprite}
      </span>
      {/* Indicador de color debajo del semáforo */}
      <span
        className={`
          absolute -bottom-1 left-1/2 -translate-x-1/2
          w-3 h-3 rounded-full
          transition-all duration-500
          ${isGreen ? 'bg-green-400 shadow-[0_0_8px_2px_rgba(74,222,128,0.6)]' : 'bg-red-400 shadow-[0_0_8px_2px_rgba(248,113,113,0.6)]'}
        `}
        aria-hidden="true"
      />
    </div>
  );
}

/* ── NPC con estado reactivo ── */

function NpcEntity({
  entity,
  createdItems,
}: {
  entity: RuntimeEntity;
  createdItems: number;
}) {
  const happyAt = (entity.props.happyAt as number) ?? 999;
  const isHappy = entity.state === 'happy' || createdItems >= happyAt;

  return (
    <span
      className={`
        text-xl md:text-3xl
        transition-all duration-300
        ${isHappy ? 'animate-bounce' : ''}
      `}
      role="img"
      aria-hidden="true"
    >
      {isHappy ? '🐶✨' : entity.sprite}
    </span>
  );
}

/* ══════════════════════════════════════════════════════════════
 *  Helpers de animación del personaje
 * ══════════════════════════════════════════════════════════════ */

/**
 * Clase CSS de animación según el estado del personaje.
 */
function getPlayerAnimationClass(
  anim: PlayerAnimation,
  uiState: GameUIState,
): string {
  // Los estados de UI override la animación del runner
  if (uiState === GameUIState.SUCCESS) return 'animate-bounce';
  if (uiState === GameUIState.FAIL) return 'animate-shake';

  switch (anim) {
    case 'walking':
      return 'animate-subtle-pulse';
    case 'turning':
      return '';
    case 'blowing':
      return 'animate-subtle-pulse scale-110';
    case 'waiting':
      return 'animate-pulse opacity-80';
    case 'looking':
      return 'animate-pulse';
    case 'celebrating':
      return 'animate-bounce';
    case 'sad':
      return 'animate-shake';
    case 'idle':
    default:
      return '';
  }
}

/**
 * Clase de transición CSS para el movimiento del personaje.
 * Walking tiene transición más suave que turning.
 */
function getPlayerTransitionClass(anim: PlayerAnimation): string {
  switch (anim) {
    case 'walking':
      return 'transition-all duration-400 ease-in-out';
    case 'turning':
      return 'transition-all duration-300 ease-in-out';
    default:
      return 'transition-all duration-500 ease-in-out';
  }
}
