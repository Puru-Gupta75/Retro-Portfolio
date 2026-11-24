import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isModalOpen, shouldIgnoreGameKey } from '../lib/games/input.ts';

/** Minimal Document stand-in: `matches` decides which selectors find an element. */
function fakeDoc(matches: (selector: string) => boolean, throwOnModal = false): Document {
  return {
    querySelector(selector: string) {
      if (throwOnModal && selector.includes(':modal')) throw new SyntaxError('unsupported selector');
      return matches(selector) ? ({} as Element) : null;
    },
  } as unknown as Document;
}

function key(over: Partial<KeyboardEvent> & { closestHit?: boolean; doc?: Document } = {}): KeyboardEvent {
  const doc = over.doc ?? fakeDoc(() => false);
  const target = { closest: () => (over.closestHit ? ({} as Element) : null), ownerDocument: doc };
  return { defaultPrevented: false, metaKey: false, ctrlKey: false, altKey: false, target, ...over } as unknown as KeyboardEvent;
}

test('isModalOpen uses dialog:modal, falling back to dialog[open] when :modal is unsupported', () => {
  assert.equal(isModalOpen(fakeDoc((s) => s === 'dialog:modal')), true);
  assert.equal(isModalOpen(fakeDoc(() => false)), false);
  // :modal throws → fallback selector is used.
  assert.equal(isModalOpen(fakeDoc((s) => s === 'dialog[open]', true)), true);
  assert.equal(isModalOpen(fakeDoc(() => false, true)), false);
});

test('shouldIgnoreGameKey: plain keys reach the game', () => {
  assert.equal(shouldIgnoreGameKey(key()), false);
});

test('shouldIgnoreGameKey: modifiers, handled events, fields and open modals are ignored', () => {
  assert.equal(shouldIgnoreGameKey(key({ ctrlKey: true })), true);
  assert.equal(shouldIgnoreGameKey(key({ metaKey: true })), true);
  assert.equal(shouldIgnoreGameKey(key({ altKey: true })), true);
  assert.equal(shouldIgnoreGameKey(key({ defaultPrevented: true })), true);
  assert.equal(shouldIgnoreGameKey(key({ closestHit: true })), true); // typing in an input / dialog
  assert.equal(shouldIgnoreGameKey(key({ doc: fakeDoc((s) => s === 'dialog:modal') })), true);
});
