/**
 * Estados posibles del Runner durante la ejecución de un programa.
 */
export enum RunnerStatus {
  /** Listo para ejecutar */
  READY = 'READY',
  /** Ejecutando la secuencia de bloques */
  RUNNING = 'RUNNING',
  /** Pausado por el usuario o por evento */
  PAUSED = 'PAUSED',
  /** Ejecución completada (éxito o fallo) */
  DONE = 'DONE',
  /** Error inesperado */
  ERROR = 'ERROR',
}

/**
 * Estado completo del Runner en un momento dado.
 */
export interface RunnerState {
  status: RunnerStatus;
  /** Índice del bloque actualmente en ejecución */
  currentStep: number;
  /** Total de bloques en el programa */
  totalSteps: number;
  /** ¿El nivel fue completado con éxito? */
  success: boolean;
  /** Mensaje de error si aplica */
  errorMessage?: string;
}

/**
 * Estado inicial por defecto del Runner.
 */
export const initialRunnerState: RunnerState = {
  status: RunnerStatus.READY,
  currentStep: 0,
  totalSteps: 0,
  success: false,
};
