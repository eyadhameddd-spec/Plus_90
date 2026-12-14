import type { ScoreEvent, TeamIndex } from '../types/game.ts';

export function totals(history: ScoreEvent[]): [number, number] {
  const t: [number, number] = [0, 0];
  for (const e of history) t[e.team] += e.delta;
  return t;
}

/** null = تعادل */
export function winner(history: ScoreEvent[]): TeamIndex | null {
  const [a, b] = totals(history);
  return a === b ? null : a > b ? 0 : 1;
}

export function guessPoints(hintsShown: number): number {
  return hintsShown >= 1 && hintsShown <= 3 ? 4 - hintsShown : 0;
}

export function hasKey(history: ScoreEvent[], key: string): boolean {
  return history.some((e) => e.key === key);
}

export function undoLast(history: ScoreEvent[]): ScoreEvent[] {
  const last = history[history.length - 1];
  return last ? history.filter((e) => e.action !== last.action) : history;
}
