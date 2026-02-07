'use client';

import type { LevelDefinition } from '@/types/level';
import type { GridPosition, Direction } from '@/types/grid';
import { GameUIState } from '@/modules/ui/ui-state';

interface SceneViewportProps {
  level: LevelDefinition;
  /** Posición actual del personaje (animada durante ejecución) */
  playerPosition: GridPosition;
  /** Dirección actual del personaje */
  playerDirection: Direction;
  /** Estado de la UI para mostrar efectos */
  uiState: GameUIState;
  /** Ítems creados (burbujas, etc.) */
  createdItems?: number;
}

/**
 * Escenario animado del reto — grid visual con personaje, objetivo y decoraciones.
 *
 * Principios:
 * - Solo íconos grandes, sin texto.
 * - Animaciones suaves para el personaje.
 * - Fondo temático según el mundo.
 */
export function SceneViewport({
  level,
  playerPosition,
  playerDirection,
  uiState,
  createdItems = 0,
}: SceneViewportProps) {
  const { gridSize, scene, goal } = level;

  /* Mapa rápido de posiciones decorativas y entidades */
  const decorationMap = new Map<string, string>();
  for (const dec of scene.decorations) {
    decorationMap.set(`${dec.position.col},${dec.position.row}`, dec.sprite);
  }

  const entityMap = new Map<string, (typeof scene.entities)[number]>();
  for (const ent of scene.entities) {
    entityMap.set(`${ent.position.col},${ent.position.row}`, ent);
  }

  const obstacleSet = new Set<string>();
  for (const obs of level.obstacles) {
    obstacleSet.add(`${obs.col},${obs.row}`);
  }

  /* Dirección a rotación del sprite del jugador */
  const directionRotation: Record<Direction, string> = {
    up: 'rotate-0',
    right: 'rotate-90',
    down: 'rotate-180',
    left: '-rotate-90',
  };

  /* Calcular tamaño de celda basado en el grid */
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
              playerPosition.col === col && playerPosition.row === row;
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
                  <span
                    className={`
                      text-xl md:text-3xl
                      ${entity.type === 'target' ? 'animate-pulse' : ''}
                      ${entity.type === 'npc' && createdItems >= (Number(entity.props?.happyAt) || 999) ? 'animate-bounce' : ''}
                    `}
                    role="img"
                    aria-hidden="true"
                  >
                    {entity.type === 'npc' &&
                    createdItems >= (Number(entity.props?.happyAt) || 999)
                      ? '🐶✨'
                      : entity.sprite}
                  </span>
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
                      transition-all duration-500 ease-in-out
                      ${directionRotation[playerDirection]}
                      ${uiState === GameUIState.SUCCESS ? 'animate-bounce' : ''}
                      ${uiState === GameUIState.FAIL ? 'animate-shake' : ''}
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

      {/* Overlay de estado */}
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
