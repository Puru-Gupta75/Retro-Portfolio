/**
 * Fixed-timestep clock for the canvas games. The games were written as
 * "one update per animation frame", so they ran twice as fast on 120 Hz
 * screens. This clock converts real elapsed time into a whole number of
 * 60 Hz updates, so game speed is the same on every display. Steps per frame
 * are capped, so returning to a background tab (where requestAnimationFrame
 * pauses) can never fast-forward the game.
 */
export const STEP_MS = 1000 / 60;
export const MAX_STEPS_PER_FRAME = 4;

export interface FixedStepClock {
  /** Number of 60 Hz updates to run for this animation frame. */
  steps(nowMs: number): number;
  reset(): void;
}

export function createFixedStepClock(): FixedStepClock {
  let last: number | null = null;
  let accumulator = 0;
  return {
    steps(nowMs: number): number {
      if (last === null) {
        last = nowMs;
        return 1; // draw immediately on start
      }
      accumulator += Math.max(0, nowMs - last);
      last = nowMs;
      // Epsilon: a frame exactly one step long can come out a hair short in floating point.
      let n = Math.floor((accumulator + 1e-6) / STEP_MS);
      accumulator = Math.max(0, accumulator - n * STEP_MS);
      if (n > MAX_STEPS_PER_FRAME) {
        n = MAX_STEPS_PER_FRAME;
        accumulator = 0; // drop the backlog instead of fast-forwarding
      }
      return n;
    },
    reset() {
      last = null;
      accumulator = 0;
    },
  };
}
