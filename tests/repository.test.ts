import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapProject } from '../lib/content/model.ts';
import { categoryKey, filterProjects, groupByMonth, timelineDate } from '../lib/content/repository.ts';

const p = (name: string, category: string, lastUpdated?: string, builtDate?: string) => mapProject({ name, category, lastUpdated, builtDate });

test('categoryKey makes URL-safe keys', () => {
  assert.equal(categoryKey('AI'), 'ai');
  assert.equal(categoryKey('Full Stack'), 'full-stack');
  assert.equal(categoryKey(' FULLSTACK '), 'fullstack');
  assert.equal(categoryKey(''), '');
});

test('filterProjects keeps order and handles all / unknown', () => {
  const list = [p('a', 'AI'), p('b', 'DATA'), p('c', 'AI')];
  assert.deepEqual(filterProjects(list, 'all').map((x) => x.name), ['a', 'b', 'c']);
  assert.deepEqual(filterProjects(list, 'ai').map((x) => x.name), ['a', 'c']);
  assert.deepEqual(filterProjects(list, 'nope'), []);
});

test('groupByMonth: newest month first, undated last', () => {
  const list = [p('old', 'AI', '2026-03-27T00:00:00Z'), p('none', 'AI'), p('new', 'AI', '2026-04-24T00:00:00Z'), p('mid', 'AI', '2026-04-08T00:00:00Z')];
  const groups = groupByMonth(list);
  assert.deepEqual(
    groups.map((g) => [g.month, g.projects.map((x) => x.name)]),
    [
      ['2026-04', ['new', 'mid']],
      ['2026-03', ['old']],
      ['undated', ['none']],
    ],
  );
});

test('timeline prefers the owner-entered build date and labels the kind', () => {
  const built = p('built', 'AI', '2026-04-24T00:00:00Z', '2024-11');
  const plain = p('plain', 'AI', '2026-03-01T00:00:00Z');
  assert.deepEqual(timelineDate(built), { date: '2024-11', kind: 'built' });
  assert.deepEqual(timelineDate(plain), { date: '2026-03-01', kind: 'updated' });
  assert.equal(timelineDate(p('none', 'AI')), undefined);
  assert.deepEqual(
    groupByMonth([built, plain]).map((g) => g.month),
    ['2026-03', '2024-11'],
    'build date, not the later push, decides the position',
  );
});
