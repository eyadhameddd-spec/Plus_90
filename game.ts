export type GameId = 'guess' | 'five' | 'truth' | 'name';
export type TeamIndex = 0 | 1;
export type Difficulty = 'سهل' | 'متوسط' | 'صعب';

export interface Card {
  id: string;
  game: GameId;
  category: string;
  question: string;
  hints?: [string, string, string];
  hint?: string;
  answer?: string;
  /** للعبة «حقيقة ولا ؟!» فقط */
  truth?: boolean;
  explanation?: string;
  difficulty: Difficulty;
  points?: number;
  /** ثواني */
  timer?: number;
  /** رابط أو مسار صورة داخل public */
  image?: string;
}

export interface Team {
  name: string;
  color: string;
  badge: string;
  players: string[];
}

export interface TeamsData {
  teams: [Team, Team];
  referee: string;
}

export interface Settings {
  sound: boolean;
  animations: boolean;
  fiveSeconds: number;
  discussSeconds: number;
  points: { five: number; truth: number; name: number };
  backdrop: 'stadium' | 'pitch' | 'plain';
}

export interface MatchConfig {
  games: GameId[];
  randomOrder: boolean;
  rounds: number;
  /** صفر = من غير هدف */
  targetScore: number;
  /** صفر = من غير وقت */
  matchMinutes: number;
}

export interface TimerState {
  durationMs: number;
  remainingMs: number;
  /** وقت النهاية الفعلي؛ null يعني واقف */
  endsAt: number | null;
}

export interface ScoreEvent {
  id: number;
  /** الأحداث اللي ليها نفس الرقم بتترجع مع بعض */
  action: number;
  team: TeamIndex;
  delta: number;
  game: GameId;
  /** مفتاح يمنع تسجيل نفس النقط مرتين */
  key: string | null;
  label: string;
}

export interface CardState {
  cardId: string;
  /** رقم فريد لكل مرة كارت يتفتح */
  playId: number;
  hintsShown: number;
  revealed: boolean;
  explanationShown: boolean;
  hintShown: boolean;
  picks: [boolean | null, boolean | null];
  checks: boolean[];
  adjust: number;
  wrong: [boolean, boolean];
}

export interface MatchState {
  version: 1;
  config: MatchConfig;
  queue: GameId[];
  gameIndex: number;
  round: number;
  turn: TeamIndex;
  decks: Record<GameId, string[]>;
  card: CardState;
  timer: TimerState;
  history: ScoreEvent[];
  seen: string[];
  skipped: string[];
  phase: 'playing' | 'overview' | 'finished';
  tiebreak: boolean;
  startedAt: number;
  seq: number;
}
