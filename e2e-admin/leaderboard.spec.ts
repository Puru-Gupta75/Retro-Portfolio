import { test, expect } from '@playwright/test';

// Public leaderboard API against the emulator: validation, top-10 trimming and
// the per-IP submission limit.
test.describe.configure({ mode: 'serial' });

test('rejects invalid games, non-integer and implausible scores', async ({ request }) => {
  const post = (data: unknown) => request.post('/api/leaderboard', { data, headers: { 'x-forwarded-for': '203.0.113.10' } });
  expect((await post({ game: 'tetris', name: 'TEST', score: 10 })).status()).toBe(400);
  expect((await post({ game: 'snake', name: 'TEST', score: 10.5 })).status()).toBe(400);
  expect((await post({ game: 'snake', name: 'TEST', score: 4010 })).status()).toBe(400);
  expect((await post({ game: 'memory', name: 'TEST', score: -1 })).status()).toBe(400);
  expect((await post({ game: 'snake', name: 42, score: 10 })).status()).toBe(400);
});

test('keeps only the top 10 and rate-limits per IP', async ({ request }) => {
  // Two IPs so the 10-per-window limit doesn't stop the setup.
  const post = (ip: string, score: number) =>
    request.post('/api/leaderboard', { data: { game: 'runner', name: 'TEST', score }, headers: { 'x-forwarded-for': ip } });
  for (let i = 1; i <= 6; i++) expect((await post('203.0.113.20', i * 10)).status()).toBe(200);
  for (let i = 7; i <= 11; i++) expect((await post('203.0.113.21', i * 10)).status()).toBe(200);

  const board = await (await request.get('/api/leaderboard?game=runner')).json();
  expect(board.scores).toHaveLength(10);
  expect(board.scores.map((s: { score: number }) => s.score)).not.toContain(10);

  const low = await (await post('203.0.113.21', 5)).json();
  expect(low.isHighScore).toBe(false);

  // 203.0.113.21 has used 6 of 10; four more succeed, the next is refused.
  for (let i = 0; i < 4; i++) expect((await post('203.0.113.21', 1)).status()).toBe(200);
  const limited = await post('203.0.113.21', 1);
  expect(limited.status()).toBe(429);
  expect(Number(limited.headers()['retry-after'])).toBeGreaterThan(0);
});
