import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Boot log lines. These are deliberately retro theatre, not claims: no fake
 * hardware specs, project counts, encryption or "admin" access levels.
 */
export const BOOT_LOGS = [
  '[OK] AMBER_OS v1.2 — phosphor warm-up',
  '[OK] Display driver: amber monochrome',
  '[OK] Mounting /work',
  '[OK] Mounting /about',
  '[OK] Mounting /contact',
  '[OK] Lab experiments on standby',
  'ACCESS_GRANTED',
] as const;

/** Per-line delay and the pauses around it; total ≈ 2.4 s including the exit. */
export const BOOT_TIMING = {
  startDelay: 250,
  lineDelay: 170,
  finalPause: 250,
  exitDuration: 400,
} as const;

export function bootDurationMs(): number {
  return BOOT_TIMING.startDelay + BOOT_LOGS.length * BOOT_TIMING.lineDelay + BOOT_TIMING.finalPause + BOOT_TIMING.exitDuration;
}

export const useBootSequence = (onComplete: () => void) => {
  const [displayedLogs, setDisplayedLogs] = useState<string[]>([]);
  const [isSkipping, setIsSkipping] = useState(false);
  const [bootComplete, setBootComplete] = useState(false);

  const indexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finish = useCallback((exitDelay: number) => {
    if (doneRef.current) return;
    doneRef.current = true;
    setBootComplete(true);
    finishTimerRef.current = setTimeout(() => onCompleteRef.current(), exitDelay);
  }, []);

  const scheduleNext = useCallback(() => {
    if (doneRef.current) return;
    if (indexRef.current >= BOOT_LOGS.length) {
      timerRef.current = setTimeout(() => finish(BOOT_TIMING.exitDuration), BOOT_TIMING.finalPause);
      return;
    }
    timerRef.current = setTimeout(() => {
      if (doneRef.current) return;
      const line = BOOT_LOGS[indexRef.current];
      indexRef.current += 1;
      setDisplayedLogs((prev) => [...prev, line]);
      scheduleNext();
    }, BOOT_TIMING.lineDelay);
  }, [finish]);

  const skipBoot = useCallback(() => {
    if (doneRef.current) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsSkipping(true);
    setDisplayedLogs([...BOOT_LOGS]);
    finish(150);
  }, [finish]);

  useEffect(() => {
    timerRef.current = setTimeout(scheduleNext, BOOT_TIMING.startDelay);

    // Any key, click or tap skips.
    const handleInterrupt = () => skipBoot();
    window.addEventListener('keydown', handleInterrupt);
    window.addEventListener('pointerdown', handleInterrupt);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (finishTimerRef.current) clearTimeout(finishTimerRef.current);
      window.removeEventListener('keydown', handleInterrupt);
      window.removeEventListener('pointerdown', handleInterrupt);
    };
  }, [scheduleNext, skipBoot]);

  return { displayedLogs, isSkipping, bootComplete, skipBoot };
};
