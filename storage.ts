import type { MatchState, Settings, TeamsData, MatchConfig } from '../types/game.ts';
import { ALL_GAMES } from '../data/games.ts';
import { findCard } from '../data/deck.ts';

export const KEYS = {
  teams: 'plus90:teams',
  settings: 'plus90:settings',
  config: 'plus90:config',
  match: 'plus90:match',
  seen: 'plus90:seen',
} as const;

export const DEFAULT_TEAMS: TeamsData = {
  teams: [
    { name: 'الفريق الأول', color: '#FFC928', badge: '🦅', players: [] },
    { name: 'الفريق الثاني', color: '#42C8B5', badge: '🦁', players: [] },
  ],
  referee: '',
};

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  animations: true,
  fiveSeconds: 10,
  discussSeconds: 30,
  points: { five: 1, truth: 1, name: 1 },
  backdrop: 'stadium',
};

export const DEFAULT_CONFIG: MatchConfig = {
  games: [...ALL_GAMES],
  randomOrder: false,
  rounds: 4,
  targetScore: 0,
  matchMinutes: 0,
};

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const value = JSON.parse(raw);
    return Array.isArray(fallback) || fallback === null ? value : { ...fallback, ...value };
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* وضع التصفح الخفي: اللعبة تشتغل من غير حفظ */
  }
}

/** يتجاهل أي ماتش محفوظ بايظ أو كروته اتشالت */
export function loadMatch(): MatchState | null {
  const m = load<MatchState | null>(KEYS.match, null);
  return m && m.version === 1 && Array.isArray(m.history) && m.card && findCard(m.card.cardId) ? m : null;
}
