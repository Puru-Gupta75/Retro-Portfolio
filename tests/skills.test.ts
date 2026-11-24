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

test('normaliseTech keeps short and symbol names distinct', () => {
  assert.equal(normaliseTech('C'), 'c');
  assert.equal(normaliseTech('C++'), 'c++');
  assert.equal(normaliseTech('C#'), 'c#');
  assert.equal(normaliseTech('CSS'), 'css');
  assert.equal(normaliseTech('CSS3'), 'css');
  assert.equal(normaliseTech('HTML5'), 'html');
  assert.equal(normaliseTech('JS'), 'javascript');
  assert.equal(normaliseTech('JavaScript'), 'javascript');
  assert.equal(normaliseTech('Three.js'), 'three');
  assert.equal(normaliseTech('React@18'), 'react');
  assert.equal(normaliseTech('node-20'), 'node');
  assert.equal(normaliseTech('React 18.x'), 'react');
  assert.equal(normaliseTech('SCSS'), 'scss');
  assert.equal(normaliseTech('PostCSS'), 'postcss');
  assert.equal(normaliseTech('constructor'), 'constructor', 'no prototype lookups');
});

test('stackHasSkill matches whole technologies only', () => {
  const stack = ['React 18.2.0', 'React Router', 'TailwindCSS 3.3.5'];
  assert.equal(stackHasSkill(stack, 'React'), true);
  assert.equal(stackHasSkill(stack, 'Tailwind'), true);
  assert.equal(stackHasSkill(['React Router'], 'React'), false, 'no prefix matches');
  assert.equal(stackHasSkill(['C#'], 'C++'), false, 'C# is not C++');
  assert.equal(stackHasSkill(['C++'], 'C'), false, 'C++ is not C');
  assert.equal(stackHasSkill(['HTML5', 'CSS3'], 'HTML'), true);
  assert.equal(stackHasSkill(['HTML5', 'CSS3'], 'CSS'), true);
  assert.equal(stackHasSkill(stack, 'Vue'), false);
  assert.equal(stackHasSkill(stack, ''), false);
});
