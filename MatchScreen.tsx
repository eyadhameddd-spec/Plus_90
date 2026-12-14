import { useEffect, useState, type Dispatch } from 'react';
import { LuList, LuPlay, LuUndo2, LuFlag, LuHouse } from 'react-icons/lu';
import type { MatchState, Settings, TeamsData } from '../types/game.ts';
import { currentGame, targetReached, timeUp, type Action } from '../state/matchReducer.ts';
import { GAMES } from '../data/games.ts';
import { findCard } from '../data/deck.ts';
import { totals } from '../utils/scoring.ts';
import { ar, clock } from '../utils/format.ts';
import { play } from '../utils/sound.ts';
import { useTimer } from '../hooks/useTimer.ts';
import Scoreboard from './Scoreboard.tsx';
import RefereePanel from './RefereePanel.tsx';
import Timer from './Timer.tsx';
import type { Ask } from './Confirm.tsx';
import GuessThePlayer from '../games/GuessThePlayer.tsx';
import FiveInTen from '../games/FiveInTen.tsx';
import TrueOrFalse from '../games/TrueOrFalse.tsx';
import WhatsHisName from '../games/WhatsHisName.tsx';

interface Props {
  match: MatchState;
  teams: TeamsData;
  settings: Settings;
  dispatch: Dispatch<Action>;
  confirm: (ask: Ask) => void;
}

export default function MatchScreen({ match, teams, settings, dispatch, confirm }: Props) {
  const left = useTimer(match.timer, () => dispatch({ type: 'timerExpire' }));
  const [now, setNow] = useState(() => Date.now());
  const timed = match.config.matchMinutes > 0;
  useEffect(() => {
    if (!timed) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [timed]);

  const card = findCard(match.card.cardId)!;
  const game = currentGame(match);
  const scores = totals(match.history);
  const overtime = timeUp(match, now);
  const middle = match.tiebreak ? 'فاصل' : timed ? (overtime ? '+٩٠' : clock(match.startedAt + match.config.matchMinutes * 60_000 - now)) : 'VS';

  if (match.phase === 'overview') {
    return (
      <main className="screen">
        <Scoreboard teams={teams} scores={scores} middle={middle} />
        <h1 className="center">ملخص الماتش</h1>
        {teams.referee && <p className="center muted">الحكم: {teams.referee}</p>}
        <ul className="fixtures">
          {match.queue.map((id, i) => (
            <li key={id} className={i === match.gameIndex ? 'now' : ''} style={{ borderInlineStartColor: GAMES[id].color }}>
              <b>{GAMES[id].name}</b>
              <span>{i < match.gameIndex ? 'خلصت' : i > match.gameIndex ? 'لسه' : `الجولة ${ar(match.round + 1)} من ${ar(match.config.rounds)}`}</span>
            </li>
          ))}
        </ul>
        <p className="center muted">كروت اتعدّت: {ar(match.skipped.length)}</p>
        {match.history.length > 0 && (
          <ul className="log">
            {match.history.slice(-6).reverse().map((e) => (
              <li key={e.id}><span>{teams.teams[e.team].name} · {e.label}</span><b dir="ltr">{e.delta > 0 ? '+' : ''}{ar(e.delta)}</b></li>
            ))}
          </ul>
        )}
        <button className="btn primary wide big" onClick={() => { play('whistle'); dispatch({ type: 'resume' }); }}>
          <LuPlay /> يلا {GAMES[game].name}
        </button>
        <div className="row">
          <button className="btn ghost" disabled={!match.history.length} onClick={() => dispatch({ type: 'undo' })}><LuUndo2 /> تراجع</button>
          <button className="btn danger" onClick={() => confirm({ title: 'صفارة النهاية؟', body: 'الماتش هيخلص والنتيجة هتتعلن.', yes: 'أنهي الماتش', onYes: () => dispatch({ type: 'finish' }) })}><LuFlag /> أنهِ الماتش</button>
        </div>
        <a className="btn ghost wide" href="#home"><LuHouse /> الرئيسية (الماتش محفوظ)</a>
      </main>
    );
  }

  const props = { match, card, teams, settings, dispatch };
  return (
    <main className="screen match">
      <div className="match-top">
        <Scoreboard teams={teams} scores={scores} middle={middle} turn={game === 'five' ? match.turn : undefined} />
        <div className="round-bar">
          <button className="link" onClick={() => dispatch({ type: 'overview', now: Date.now() })}><LuList /> الملخص</button>
          <b>{match.tiebreak ? 'السؤال الفاصل: أول إجابة صح تكسب' : `${GAMES[game].name} · جولة ${ar(match.round + 1)} من ${ar(match.config.rounds)}`}</b>
        </div>
        {(targetReached(match) || overtime) && !match.tiebreak && (
          <p className="banner">{overtime ? 'الوقت الأصلي خلص!' : 'فيه فريق وصل للهدف!'} الماتش هيخلص لما تنهي الجولة.</p>
        )}
      </div>
      <div className="match-card" key={match.card.playId}>
        {game !== 'five' && (match.timer.endsAt !== null || match.timer.remainingMs < match.timer.durationMs) && (
          <Timer left={left} duration={match.timer.durationMs} running={match.timer.endsAt !== null} />
        )}
        {game === 'guess' && <GuessThePlayer {...props} />}
        {game === 'five' && <FiveInTen {...props} left={left} />}
        {game === 'truth' && <TrueOrFalse {...props} />}
        {game === 'name' && <WhatsHisName {...props} />}
      </div>
      <RefereePanel {...props} confirm={confirm} />
    </main>
  );
}
