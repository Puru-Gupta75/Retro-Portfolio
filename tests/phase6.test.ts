import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFixedStepClock, MAX_STEPS_PER_FRAME, STEP_MS } from '../lib/games/fixedStep.ts';
import { resolvePageAlias } from '../lib/navigation.ts';

test('fixed-step clock: one step on the first frame, then real-time 60 Hz steps', () => {
  const clock = createFixedStepClock();
  assert.equal(clock.steps(1000), 1);
  // 60 Hz display: one step per frame.
  assert.equal(clock.steps(1000 + STEP_MS), 1);
  // 120 Hz display: two frames make one step (game speed doesn't double).
  const c2 = createFixedStepClock();
  c2.steps(0);
  let total = 0;
  for (let i = 1; i <= 120; i++) total += c2.steps((i * 1000) / 120);
  assert.equal(total, 60);
});

test('fixed-step clock: a long pause never fast-forwards', () => {
  const clock = createFixedStepClock();
  clock.steps(0);
  assert.equal(clock.steps(10_000), MAX_STEPS_PER_FRAME);
  // The backlog is dropped, so the next frame is back to normal.
  assert.equal(clock.steps(10_000 + STEP_MS), 1);
});

test('fixed-step clock: time going backwards gives zero steps; reset restarts', () => {
  const clock = createFixedStepClock();
  clock.steps(500);
  assert.equal(clock.steps(400), 0);
  clock.reset();
  assert.equal(clock.steps(9_999), 1);
});

test('page aliases resolve known pages only', () => {
  assert.equal(resolvePageAlias('work'), '/work');
  assert.equal(resolvePageAlias('  HOME '), '/');
  assert.equal(resolvePageAlias('nope'), undefined);
  // Prototype keys must not resolve.
  assert.equal(resolvePageAlias('constructor'), undefined);
  assert.equal(resolvePageAlias('__proto__'), undefined);
});

import { needsKeyboardOnThisDevice, isTouchOnly } from '../lib/games/input.ts';

function fakeWindow(queries: Record<string, boolean>): Window {
  return { matchMedia: (q: string) => ({ matches: queries[q] ?? false }) } as unknown as Window;
}

test('keyboard games are refused only on touch-only devices', () => {
  const phone = fakeWindow({ '(pointer: coarse)': true, '(any-pointer: fine)': false });
  const tabletWithMouse = fakeWindow({ '(pointer: coarse)': true, '(any-pointer: fine)': true });
  const laptop = fakeWindow({ '(pointer: coarse)': false, '(any-pointer: fine)': true });
  assert.equal(isTouchOnly(phone), true);
  assert.equal(isTouchOnly(tabletWithMouse), false);
  assert.equal(needsKeyboardOnThisDevice('snake', phone), true);
  assert.equal(needsKeyboardOnThisDevice('memory', phone), false);
  assert.equal(needsKeyboardOnThisDevice('pong', laptop), false);
  assert.equal(isTouchOnly({} as Window), false);
});
