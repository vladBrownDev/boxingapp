/** Settings for the plain round timer (Timer tab): no combos, just rounds and rest. */
export interface RoundTimerConfig {
  roundSeconds: number;
  restSeconds: number;
  rounds: number;
}

/** Standard pro boxing: 3-minute rounds, 1-minute rest. */
export const DEFAULT_ROUND_TIMER: RoundTimerConfig = {
  roundSeconds: 180,
  restSeconds: 60,
  rounds: 6,
};

export const ROUND_TIMER_LIMITS = {
  roundSeconds: { min: 30, max: 600, step: 30 },
  /** 0 = no rest; rounds run back to back. */
  restSeconds: { min: 0, max: 300, step: 15 },
  rounds: { min: 1, max: 30, step: 1 },
} as const;

/** Rest only sits between rounds, never after the last one. */
export function getRoundTimerTotalSeconds({ roundSeconds, restSeconds, rounds }: RoundTimerConfig): number {
  return rounds * roundSeconds + (rounds - 1) * restSeconds;
}

export function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
