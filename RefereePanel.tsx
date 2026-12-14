import { useRef, useState, type Dispatch } from 'react';
import { LuCircleStop, LuFlag, LuList, LuPause, LuPlay, LuRotateCcw, LuSkipForward, LuUndo2, LuArrowLeft } from 'react-icons/lu';
import type { Card, MatchState, Settings, TeamsData, TeamIndex } from '../types/game.ts';
import { cardKey, currentGame, type Action } from '../state/matchReducer.ts';
import { guessPoints, hasKey } from '../utils/scoring.ts';
import { ar } from '../utils/format.ts';
import { play } from '../utils/sound.ts';
import type { Ask } from './Confirm.tsx';

interface Props {
  match: MatchState;
  card: Card;
  teams: TeamsData;
  settings: Settings;
  dispatch: Dispatch<Action>;
  confirm: (ask: Ask) => void;
}

export default function RefereePanel({ match, card, teams, settings, dispatch, confirm }: Props) {
  const [more, setMore] = useState(false);
  const lastTap = useRef<Record<string, number>>({});
  const game = currentGame(match);
  const { timer, history } = match;
  const running = timer.endsAt !== null;
  const scored = history.some((e) => e.key?.startsWith(`${match.card.playId}:`));
  const both = [0, 1] as const;

  /** يمنع الضغطة المزدوجة بالغلط على نفس الزرار (التراجع مش بيعدي منه) */
  const once = (id: string, fn: () => void) => {
    const t = Date.now();
    if (t - (lastTap.current[id] ?? 0) < 500) return;
    lastTap.current[id] = t;
    fn();
  };

  const manual = (team: TeamIndex, delta: number) => {
    play(delta > 0 ? 'point' : 'wrong');
    dispatch({ type: 'manual', team, delta });
  };

  let award;
  if (game === 'guess') {
    const now = guessPoints(match.card.hintsShown);
    const solved = hasKey(history, cardKey(match, 'guess'));
    award = (
      <div className="award">
        {both.map((t) => (
          <div key={t} className="award-team" style={{ borderColor: teams.teams[t].color }}>
            <span>{teams.teams[t].name}{match.card.wrong[t] && ' · خلصت محاولته'}</span>
            <div className="row">
              <button className="btn good" disabled={!now || solved || match.card.wrong[t]} onClick={() => once(`g${t}`, () => { play('point'); dispatch({ type: 'scoreGuess', team: t, correct: true }); })}>
                صح{now ? ` +${ar(now)}` : ''}
              </button>
              <button className="btn bad" disabled={!now || solved || match.card.wrong[t]} onClick={() => once(`b${t}`, () => { play('wrong'); dispatch({ type: 'scoreGuess', team: t, correct: false }); })}>غلط</button>
            </div>
          </div>
        ))}
      </div>
    );
  } else if (game === 'five') {
    const done = hasKey(history, cardKey(match, 'five'));
    const per = card.points ?? settings.points.five;
    const total = Math.max(0, match.card.checks.filter(Boolean).length * per + match.card.adjust);
    award = (
      <button className="btn primary wide" disabled={done || total === 0} onClick={() => once('five', () => { play('point'); dispatch({ type: 'scoreFive', pointsPer: per }); })}>
        {done ? 'النقط اتسجلت ✔' : `سجّل ${ar(total)} لـ ${teams.teams[match.turn].name}`}
      </button>
    );
  } else if (game === 'name') {
    const per = card.points ?? settings.points.name;
    award = (
      <div className="row">
        {both.map((t) => (
          <button key={t} className="btn team-btn" style={{ background: teams.teams[t].color }}
            disabled={hasKey(history, cardKey(match, match.tiebreak ? 'tie' : `name-${t}`))}
            onClick={() => once(`n${t}`, () => { play('point'); dispatch({ type: 'scoreName', team: t, points: per }); })}>
            +{ar(per)} {teams.teams[t].name}
          </button>
        ))}
      </div>
    );
  } else {
    // النقط بتتسجل مع كشف الإجابة؛ الزرار ده بيرجعها بعد التراجع
    const per = card.points ?? settings.points.truth;
    const pending = match.card.revealed && both.some((t) => match.card.picks[t] === card.truth && !hasKey(history, cardKey(match, `truth-${t}`)));
    award = pending
      ? <button className="btn primary wide" onClick={() => once('truth', () => { play('point'); dispatch({ type: 'scoreTruth', points: per }); })}>سجّل نقط الإجابة</button>
      : <p className="dock-note">{match.card.revealed ? 'النقط اتحسبت على حسب الاختيارات.' : 'النقط بتتسجل لوحدها لما تكشف.'}</p>;
  }

  const last = history[history.length - 1];

  return (
    <section className="dock" aria-label="لوحة الحكم">
      {award}
      <div className="tools">
        <button className="tool" disabled={!running && timer.remainingMs <= 0} onClick={() => dispatch({ type: running ? 'timerPause' : 'timerStart', now: Date.now() })}>
          {running ? <LuPause /> : <LuPlay />}<span>{running ? 'وقّف' : 'العداد'}{game !== 'five' && ` ${ar(Math.ceil(timerLeft(match) / 1000))}`}</span>
        </button>
        <button className="tool" onClick={() => dispatch({ type: 'timerReset' })}><LuRotateCcw /><span>صفّر العداد</span></button>
        <button className="tool" disabled={!last} onClick={() => dispatch({ type: 'undo' })}><LuUndo2 /><span>تراجع</span></button>
        <button className="tool" disabled={scored} onClick={() => once('skip', () => dispatch({ type: 'skip', settings }))}><LuSkipForward /><span>عدّي الكارت</span></button>
        <button className="tool" aria-expanded={more} onClick={() => setMore(!more)}><LuList /><span>المزيد</span></button>
      </div>
      {more && (
        <div className="more">
          {both.map((t) => (
            <div key={t} className="manual">
              <span>{teams.teams[t].name}</span>
              <button className="icon-btn" aria-label={`نقص نقطة من ${teams.teams[t].name}`} onClick={() => manual(t, -1)}>−١</button>
              <button className="icon-btn" aria-label={`زود نقطة لـ ${teams.teams[t].name}`} onClick={() => manual(t, 1)}>+١</button>
            </div>
          ))}
          <div className="row">
            <button className="btn ghost" onClick={() => dispatch({ type: 'overview', now: Date.now() })}><LuList /> ملخص الماتش</button>
            {!match.tiebreak && (
              <button className="btn ghost" onClick={() => confirm({ title: 'تنهي اللعبة دي؟', body: 'هتعدي باقي الجولات وتروح للي بعدها. النقط محفوظة.', yes: 'أنهيها', onYes: () => dispatch({ type: 'endGame', settings, now: Date.now() }) })}>
                <LuCircleStop /> أنهِ اللعبة
              </button>
            )}
          </div>
          <button className="btn danger" onClick={() => confirm({ title: 'صفارة النهاية؟', body: 'الماتش هيخلص والنتيجة هتتعلن.', yes: 'أنهي الماتش', onYes: () => { play('whistle'); dispatch({ type: 'finish' }); } })}>
            <LuFlag /> أنهِ الماتش
          </button>
        </div>
      )}
      <button className="btn cream next" onClick={() => once('end', () => dispatch({ type: 'endRound', settings, now: Date.now() }))}>
        أنهِ الجولة <LuArrowLeft />
      </button>
    </section>
  );
}

function timerLeft(match: MatchState): number {
  const { timer } = match;
  return timer.endsAt === null ? timer.remainingMs : Math.max(0, timer.endsAt - Date.now());
}
