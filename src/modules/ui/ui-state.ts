/**
 * Estados posibles de la interfaz del juego.
 * Controlan qué inputs están habilitados y qué se muestra al niño.
 */
export enum GameUIState {
  /** Pantalla de idle / esperando que el niño interactúe */
  IDLE = 'IDLE',
  /** El niño está editando su programa (arrastrando/agregando bloques) */
  EDITING = 'EDITING',
  /** El runner está ejecutando el programa (inputs bloqueados) */
  RUNNING = 'RUNNING',
  /** El reto fue completado con éxito 🎉 */
  SUCCESS = 'SUCCESS',
  /** El intento falló — se muestra pista visual */
  FAIL = 'FAIL',
}
