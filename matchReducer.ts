import type {
  CardState, GameId, MatchConfig, MatchState, ScoreEvent, Settings, TeamIndex, TimerState,
} from '../types/game.ts';
import { ALL_GAMES } from '../data/games.ts';
import { cardsFor, findCard } from '../data/deck.ts';
import { shuffle } from '../utils/random.ts';
import { guessPoints, hasKey, totals, undoLast, winner } from '../utils/scoring.ts';

export type Action =
  | { type: 'start'; config: MatchConfig; settings: Settings; seen: string[]; now: number }
  | { type: 'load'; state: MatchState | null }
  | { type: 'revealHint' }
  | { type: 'revealAnswer'; settings: Settings }
  | { type: 'showExplanation' }
  | { type: 'showNameHint' }
  | { type: 'pick'; team: TeamIndex; value: boolean }
  | { type: 'check'; index: number }
  | { type: 'adjustFive'; by: number; pointsPer: number }
  | { type: 'scoreFive'; pointsPer: number }
  | { type: 'scoreGuess'; team: TeamIndex; correct: boolean }
  | { type: 'scoreName'; team: TeamIndex; points: number }
  | { type: 'scoreTruth'; points: number }
  | { type: 'manual'; team: TeamIndex; delta: number }
  | { type: 'undo' }
  | { type: 'setTurn'; team: TeamIndex }
  | { type: 'timerStart'; now: number }
  | { type: 'timerPause'; now: number }
  | { type: 'timerReset' }
  | { type: 'timerExpire' }
  | { type: 'skip'; settings: Settings }
  | { type: 'endRound'; settings: Settings; now: number }
  | { type: 'endGame'; settings: Settings; now: number }
  | { type: 'overview'; now: number }
  | { type: 'resume' }
  | { type: 'finish' }
  | { type: 'tiebreak'; settings: Settings };

export const currentGame = (s: MatchState): GameId => (s.tiebreak ? 'name' : s.queue[s.gameIndex]);

/** مفتاح الكارت الحالي لمنع التسجيل المكرر */
export const cardKey = (s: MatchState, slot: string): string => `${s.card.playId}:${slot}`;

export const targetReached = (s: MatchState): boolean =>
  s.config.targetScore > 0 && Math.max(...totals(s.history)) >= s.config.targetScore;

export const timeUp = (s: MatchState, now: number): boolean =>
  s.config.matchMinutes > 0 && now >= s.startedAt + s.config.matchMinutes * 60_000;

function timerFor(game: GameId, cardId: string, settings: Settings): TimerState {
  const seconds =
    findCard(cardId)?.timer ?? (game === 'five' ? settings.fiveSeconds : settings.discussSeconds);
  return { durationMs: seconds * 1000, remainingMs: seconds * 1000, endsAt: null };
}

const freshCard = (cardId: string, playId: number): CardState => ({
  cardId, playId, hintsShown: 0, revealed: false, explanationShown: false, hintShown: false,
  picks: [null, null], checks: [false, false, false, false, false], adjust: 0, wrong: [false, false],
});

/** يسحب كارت جديد، ويلف على الكروت من الأول لو خلصت */
function deal(s: MatchState, settings: Settings): MatchState {
  const game = currentGame(s);
  let deck = s.decks[game];
  let seen = s.seen;
  if (deck.length === 0) {
    const ids = cardsFor(game).map((c) => c.id);
    deck = shuffle(ids.filter((id) => id !== s.card.cardId));
    if (deck.length === 0) deck = ids;
    seen = seen.filter((id) => !ids.includes(id));
  }
  const [cardId, ...rest] = deck;
  const seq = s.seq + 1;
  return {
    ...s,
    seq,
    decks: { ...s.decks, [game]: rest },
    seen: [...seen, cardId],
    card: freshCard(cardId, seq),
    timer: timerFor(game, cardId, settings),
  };
}

type NewEvent = Omit<ScoreEvent, 'id' | 'action' | 'game'>;

function addEvents(s: MatchState, events: NewEvent[]): MatchState {
  const fresh = events.filter((e) => e.delta !== 0 && !(e.key && hasKey(s.history, e.key)));
  if (fresh.length === 0) return s;
  const seq = s.seq + 1;
  const game = currentGame(s);
  return {
    ...s,
    seq: seq + fresh.length,
    history: [...s.history, ...fresh.map((e, i) => ({ ...e, id: seq + i, action: seq, game }))],
  };
}

const patch = (s: MatchState, card: Partial<CardState>): MatchState => ({ ...s, card: { ...s.card, ...card } });

const stopTimer = (t: TimerState, now: number): TimerState =>
  t.endsAt === null ? t : { ...t, endsAt: null, remainingMs: Math.max(0, t.endsAt - now) };

function createMatch(config: MatchConfig, settings: Settings, seen: string[], now: number): MatchState {
  const decks = {} as Record<GameId, string[]>;
  for (const g of ALL_GAMES) {
    const ids = cardsFor(g).map((c) => c.id);
    // الكروت اللي ما اتلعبتش قبل كده الأول
    decks[g] = [
      ...shuffle(ids.filter((id) => !seen.includes(id))),
      ...shuffle(ids.filter((id) => seen.includes(id))),
    ];
  }
  const base: MatchState = {
    version: 1,
    config,
    queue: config.randomOrder ? shuffle(config.games) : [...config.games],
    gameIndex: 0,
    round: 0,
    turn: 0,
    decks,
    card: freshCard('', 0),
    timer: { durationMs: 0, remainingMs: 0, endsAt: null },
    history: [],
    seen,
    skipped: [],
    phase: 'playing',
    tiebreak: false,
    startedAt: now,
    seq: 0,
  };
  return deal(base, settings);
}

/** ينقل للكارت أو اللعبة اللي بعدها، أو ينهي الماتش */
function advance(s: MatchState, settings: Settings, now: number, skipRestOfGame: boolean): MatchState {
  if (s.tiebreak) {
    return winner(s.history) === null
      ? deal({ ...s, turn: s.turn === 0 ? 1 : 0 }, settings)
      : { ...s, phase: 'finished', timer: stopTimer(s.timer, now) };
  }
  if (targetReached(s) || timeUp(s, now)) {
    return { ...s, phase: 'finished', timer: stopTimer(s.timer, now) };
  }
  const turn: TeamIndex = s.turn === 0 ? 1 : 0;
  if (!skipRestOfGame && s.round + 1 < s.config.rounds) {
    return deal({ ...s, round: s.round + 1, turn }, settings);
  }
  if (s.gameIndex + 1 < s.queue.length) {
    const next = deal({ ...s, gameIndex: s.gameIndex + 1, round: 0, turn }, settings);
    return { ...next, phase: 'overview' };
  }
  return { ...s, phase: 'finished', timer: stopTimer(s.timer, now) };
}

export function matchReducer(state: MatchState | null, a: Action): MatchState | null {
  if (a.type === 'start') {
    return a.config.games.length ? createMatch(a.config, a.settings, a.seen, a.now) : state;
  }
  if (a.type === 'load') return a.state;
  if (!state) return state;
  const s = state;
  const game = currentGame(s);
  const c = s.card;

  switch (a.type) {
    case 'revealHint':
      return game === 'guess' && !c.revealed && c.hintsShown < 3
        ? patch(s, { hintsShown: c.hintsShown + 1 })
        : s;
    case 'revealAnswer': {
      if (c.revealed) return s;
      const next = patch({ ...s, timer: { ...s.timer, endsAt: null } }, { revealed: true });
      if (game !== 'truth') return next;
      return matchReducer(next, { type: 'scoreTruth', points: findCard(c.cardId)?.points ?? a.settings.points.truth });
    }
    case 'showExplanation':
      return c.revealed ? patch(s, { explanationShown: true }) : s;
    case 'showNameHint':
      return patch(s, { hintShown: true });
    case 'pick': {
      if (c.revealed) return s;
      const picks: CardState['picks'] = [...c.picks];
      picks[a.team] = a.value;
      return patch(s, { picks });
    }
    case 'check':
      return hasKey(s.history, cardKey(s, 'five'))
        ? s
        : patch(s, { checks: c.checks.map((v, i) => (i === a.index ? !v : v)) });
    case 'adjustFive': {
      if (hasKey(s.history, cardKey(s, 'five'))) return s;
      const base = c.checks.filter(Boolean).length * a.pointsPer;
      return patch(s, { adjust: Math.max(-base, c.adjust + a.by) });
    }
    case 'scoreFive': {
      if (game !== 'five') return s;
      const delta = Math.max(0, c.checks.filter(Boolean).length * a.pointsPer + c.adjust);
      return addEvents(s, [{ team: s.turn, delta, key: cardKey(s, 'five'), label: 'خمسة في عشرة' }]);
    }
    case 'scoreGuess': {
      const solved = hasKey(s.history, cardKey(s, 'guess'));
      if (game !== 'guess' || c.hintsShown === 0 || c.wrong[a.team] || solved) return s;
      if (!a.correct) {
        const wrong: CardState['wrong'] = [...c.wrong];
        wrong[a.team] = true;
        return patch(s, { wrong });
      }
      return addEvents(s, [
        { team: a.team, delta: guessPoints(c.hintsShown), key: cardKey(s, 'guess'), label: 'خمن اللاعب' },
      ]);
    }
    case 'scoreName':
      return game === 'name'
        ? addEvents(s, [{
            team: a.team, delta: a.points, label: 'اسمه إيه',
            // في السؤال الفاصل فريق واحد بس ياخد النقطة
            key: cardKey(s, s.tiebreak ? 'tie' : `name-${a.team}`),
          }])
        : s;
    case 'scoreTruth': {
      const truth = findCard(c.cardId)?.truth;
      if (game !== 'truth' || !c.revealed || truth === undefined) return s;
      return addEvents(
        s,
        ([0, 1] as const)
          .filter((t) => c.picks[t] === truth)
          .map((team) => ({ team, delta: a.points, key: cardKey(s, `truth-${team}`), label: 'حقيقة ولا ؟!' })),
      );
    }
    case 'manual': {
      // النتيجة ما تنزلش تحت الصفر
      const delta = Math.max(a.delta, -totals(s.history)[a.team]);
      return addEvents(s, [{ team: a.team, delta, key: null, label: 'تعديل الحكم' }]);
    }
    case 'undo': {
      if (!s.history.length) return s;
      return {
        ...s,
        history: undoLast(s.history),
        phase: s.phase === 'finished' ? 'overview' : s.phase,
      };
    }
    case 'setTurn':
      return hasKey(s.history, cardKey(s, 'five')) ? s : { ...s, turn: a.team };
    case 'timerStart':
      return s.timer.endsAt !== null || s.timer.remainingMs <= 0
        ? s
        : { ...s, timer: { ...s.timer, endsAt: a.now + s.timer.remainingMs } };
    case 'timerPause':
      return { ...s, timer: stopTimer(s.timer, a.now) };
    case 'timerReset':
      return { ...s, timer: { ...s.timer, endsAt: null, remainingMs: s.timer.durationMs } };
    case 'timerExpire':
      return { ...s, timer: { ...s.timer, endsAt: null, remainingMs: 0 } };
    case 'skip':
      return s.history.some((e) => e.key?.startsWith(`${c.playId}:`))
        ? s
        : deal({ ...s, skipped: [...s.skipped, c.cardId] }, a.settings);
    case 'endRound':
      return s.phase === 'playing' ? advance(s, a.settings, a.now, false) : s;
    case 'endGame':
      return s.phase === 'playing' ? advance(s, a.settings, a.now, true) : s;
    case 'overview':
      return s.phase === 'playing' ? { ...s, phase: 'overview', timer: stopTimer(s.timer, a.now) } : s;
    case 'resume':
      return s.phase === 'overview' ? { ...s, phase: 'playing' } : s;
    case 'finish':
      return { ...s, phase: 'finished', timer: { ...s.timer, endsAt: null } };
    case 'tiebreak':
      return s.phase === 'finished' && winner(s.history) === null
        ? deal({ ...s, tiebreak: true, phase: 'playing' }, a.settings)
        : s;
    default:
      return s;
  }
}
