/**
 * Shared keyboard and pause rules for the canvas games. Games listen on
 * `window`, so without this they would also react to (and preventDefault)
 * keys typed into the command palette or any other text field, and Escape
 * would close the palette and exit the game at once.
 */

/** True while a *modal* dialog (showModal(), e.g. the command palette) is open. */
export function isModalOpen(doc: Document = document): boolean {
  try {
    return doc.querySelector('dialog:modal') !== null;
  } catch {
    return doc.querySelector('dialog[open]') !== null; // browsers without :modal
  }
}

export function shouldIgnoreGameKey(e: KeyboardEvent): boolean {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return true;
  const target = e.target as Element | null;
  if (target && typeof target.closest === 'function') {
    if (target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], dialog[open]')) return true;
  }
  return isModalOpen(target?.ownerDocument ?? document);
}

/** Games that need a physical keyboard (all of them except Memory). */
export const KEYBOARD_GAMES: ReadonlySet<string> = new Set(['snake', 'pong', 'runner']);

/** True when the primary pointer is coarse and no fine pointer exists (phones, most tablets). */
export function isTouchOnly(win: Window = window): boolean {
  if (typeof win.matchMedia !== 'function') return false;
  return win.matchMedia('(pointer: coarse)').matches && !win.matchMedia('(any-pointer: fine)').matches;
}

/** Keyboard-only games aren't offered on touch-only devices. */
export function needsKeyboardOnThisDevice(game: string, win: Window = window): boolean {
  return KEYBOARD_GAMES.has(game) && isTouchOnly(win);
}

export const KEYBOARD_GAME_REFUSAL = '> THIS GAME NEEDS A KEYBOARD. TRY "PLAY MEMORY" ON TOUCH SCREENS.';
