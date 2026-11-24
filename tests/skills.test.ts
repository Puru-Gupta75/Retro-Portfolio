import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normaliseTech, stackHasSkill } from '../lib/content/skills.ts';

test('normaliseTech strips versions, parentheticals and css/js suffixes', () => {
  assert.equal(normaliseTech('React 18.2.0'), 'react');
  assert.equal(normaliseTech('React (Vite)'), 'react');
  assert.equal(normaliseTech('TailwindCSS 3.3.5'), 'tailwind');
  assert.equal(normaliseTech('Tailwind CSS'), 'tailwind');
  assert.equal(normaliseTech('Node.js'), 'node');
  assert.equal(normaliseTech('Next.js'), 'next');
  assert.equal(normaliseTech('React Router'), 'reactrouter');
});

test('stackHasSkill matches whole technologies only', () => {
  const stack = ['React 18.2.0', 'React Router', 'TailwindCSS 3.3.5'];
  assert.equal(stackHasSkill(stack, 'React'), true);
  assert.equal(stackHasSkill(stack, 'Tailwind'), true);
  assert.equal(stackHasSkill(['React Router'], 'React'), false, 'no prefix matches');
  assert.equal(stackHasSkill(stack, 'Vue'), false);
  assert.equal(stackHasSkill(stack, ''), false);
});
