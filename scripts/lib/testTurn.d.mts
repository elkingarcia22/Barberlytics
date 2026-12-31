export const TURN_PORT: number;
export const SMALL_RUN_FILES: number;
export function needsTurn(run: { files: number; watch: boolean }): boolean;
export function takeTurn(options: {
  label: string;
  port?: number;
  retryMs?: number;
  maxWaitMs?: number;
  log?: (message: string) => void;
}): Promise<() => Promise<void>>;
