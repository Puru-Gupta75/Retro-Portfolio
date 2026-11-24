import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/utils/firestore';
import { FieldValue } from 'firebase-admin/firestore';
import { checkRateLimit, clientIp, getRateLimitStore, hashKey } from '@/lib/server/rateLimit';

const MAX_SCORES = 10;
const VALID_GAMES = ['snake', 'pong', 'runner', 'memory'];

/**
 * Highest score each game can plausibly produce. Snake: 20x20 grid, 10 points
 * per food. Memory: 1000 minus penalties. Pong and Runner have no natural
 * ceiling, so they get a generous one. This is a plausibility check, not
 * anti-cheat: scores are reported by the browser.
 */
const MAX_SCORE: Record<string, number> = { snake: 4000, memory: 1000, pong: 10_000, runner: 10_000 };

const SUBMITS_PER_WINDOW = 10;
const SUBMIT_WINDOW_MS = 10 * 60 * 1000;

/**
 * GET /api/leaderboard?game=snake
 * Returns top scores for a game, ordered by score descending.
 */
export async function GET(req: NextRequest) {
  const game = req.nextUrl.searchParams.get('game')?.toLowerCase();

  if (!game || !VALID_GAMES.includes(game)) {
    return NextResponse.json({ error: 'Invalid game' }, { status: 400 });
  }

  try {
    const snap = await getDb()
      .collection('leaderboards')
      .doc(game)
      .collection('scores')
      .orderBy('score', 'desc')
      .limit(MAX_SCORES)
      .get();

    const scores = snap.docs.map(doc => {
      const d = doc.data();
      return {
        name: d.name as string,
        score: d.score as number,
        timestamp: d.timestamp?.toMillis?.() ?? Date.now(),
      };
    });

    return NextResponse.json({ game, scores });
  } catch (error) {
    console.error('[api/leaderboard]', error);
    return NextResponse.json({ error: 'Failed to fetch scores' }, { status: 500 });
  }
}

/**
 * POST /api/leaderboard
 * Body: { game, name, score }
 * Rate-limited per IP. Scores that wouldn't make the top 10 aren't stored, and
 * each write trims the board back to the top 10, so the collection can't grow
 * without bound.
 */
export async function POST(req: NextRequest) {
  const limit = await checkRateLimit(getRateLimitStore(), hashKey(['leaderboard', clientIp(req.headers)]), SUBMITS_PER_WINDOW, SUBMIT_WINDOW_MS);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Too many scores, try again later' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const { game, name, score } = (body ?? {}) as { game?: unknown; name?: unknown; score?: unknown };

  if (typeof game !== 'string' || !VALID_GAMES.includes(game.toLowerCase())) {
    return NextResponse.json({ error: 'Invalid game' }, { status: 400 });
  }
  const gameKey = game.toLowerCase();
  if (typeof score !== 'number' || !Number.isInteger(score) || score < 0 || score > MAX_SCORE[gameKey]) {
    return NextResponse.json({ error: 'Invalid score' }, { status: 400 });
  }
  if (typeof name !== 'string' || name.length > 100) {
    return NextResponse.json({ error: 'Invalid name' }, { status: 400 });
  }

  // Printable ASCII only, no HTML-special characters, at most 20 characters.
  const safeName =
    name
      .replace(/[^ -~]/g, '')
      .replace(/[<>"'&]/g, '')
      .substring(0, 20)
      .trim() || 'ANON';

  try {
    const scores = getDb().collection('leaderboards').doc(gameKey).collection('scores');
    const top = await scores.orderBy('score', 'desc').limit(MAX_SCORES).get();
    const lowest = top.docs.length ? (top.docs[top.docs.length - 1].data().score as number) : 0;
    if (top.docs.length >= MAX_SCORES && score <= lowest) {
      return NextResponse.json({ success: true, isHighScore: false });
    }

    await scores.add({ name: safeName, score, timestamp: FieldValue.serverTimestamp() });

    // Trim everything below the top 10 (bounded per write).
    const extra = await scores.orderBy('score', 'desc').offset(MAX_SCORES).limit(20).get();
    if (!extra.empty) {
      const batch = getDb().batch();
      extra.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }

    return NextResponse.json({ success: true, isHighScore: true });
  } catch (error) {
    console.error('[api/leaderboard]', error);
    return NextResponse.json({ error: 'Failed to save score' }, { status: 500 });
  }
}
