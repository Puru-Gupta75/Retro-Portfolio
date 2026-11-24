'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { createFixedStepClock } from '@/lib/games/fixedStep';
import { isModalOpen } from '@/lib/games/input';

/**
 * Runs `step` at a fixed 60 Hz (lib/games/fixedStep.ts) from mount until it
 * returns anything other than `true` (game over) or the component unmounts.
 *
 * The latest `step` is read from a ref, so re-renders (a score change, a new
 * callback prop) never restart the loop or reset its clock. Nothing advances
 * while the tab is hidden or a modal dialog (e.g. the command palette) is
 * open, and the clock restarts on return, so play never jumps ahead.
 */
export function useFixedStepLoop(step: () => boolean | void): void {
  const stepRef = useRef(step);
  // Layout effect: updated before the next paint, so no frame runs a stale step.
  useLayoutEffect(() => {
    stepRef.current = step;
  }, [step]);

  useEffect(() => {
    const clock = createFixedStepClock();
    let raf = 0;
    let stopped = false;
    const onVisibility = () => clock.reset();
    document.addEventListener('visibilitychange', onVisibility);

    const frame = (now: number) => {
      if (stopped) return;
      if (document.hidden || isModalOpen()) {
        clock.reset();
        raf = requestAnimationFrame(frame);
        return;
      }
      const steps = clock.steps(now);
      for (let i = 0; i < steps; i++) {
        if (stepRef.current() !== true) {
          stopped = true;
          return;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
}
