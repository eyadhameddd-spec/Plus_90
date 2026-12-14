import { useEffect, type CSSProperties, type Dispatch } from 'react';
import { LuHouse, LuRotateCcw, LuTrophy, LuUndo2, LuZap } from 'react-icons/lu';
import type { MatchState, Settings, TeamsData } from '../types/game.ts';
import type { Action } from '../state/matchReducer.ts';
import { totals, winner } from '../utils/scoring.ts';
import { play } from '../utils/sound.ts';
import Scoreboard from './Scoreboard.tsx';

const WIN = [
  'جووووون! الكاس رايح معاكم، ومحدش يكلمكم النهارده.',
  'أداء عالمي! المعلقين لسه صوتهم رايح من اللي عملتوه.',
  'كسبتوا بالتلاتة: علم وسرعة وصوت عالي.',
  'من النهارده رأيكم في الكورة بقى قانون… لحد الماتش الجاي.',
];
const LOSE = [
  'معلش، قولوا التحكيم كان ضدكم.',
  'خسارة مشرفة… بنسبة صغيرة جداً.',
  'النتيجة مش بتعبر عن الأداء. الأداء كان أوحش.',
  'محتاجين معسكر مقفول وشوية ماتشات ودية.',
];

interface Props {
  match: MatchState;
  teams: TeamsData;
  settings: Settings;
  dispatch: Dispatch<Action>;
  onAgain: () => void;
  onHome: () => void;
}

export default function MatchResults({ match, teams, settings, dispatch, onAgain, onHome }: Props) {
  const win = winner(match.history);
  const scores = totals(match.history);
  useEffect(() => play(win === null ? 'whistle' : 'cheer'), [win]);
  const pick = (list: string[]) => list[Math.abs(Math.floor(match.startedAt / 1000)) % list.length];

  return (
    <main className="screen results">
      {win !== null && (
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 36 }, (_, i) => (
            <i key={i} style={{ '--x': (i * 37) % 100, '--d': (i % 9) / 4, '--c': ['#FFC928', '#F7F2E7', '#FF6B35', '#42C8B5'][i % 4] } as CSSProperties} />
          ))}
        </div>
      )}
      <p className="center kicker">صفارة النهاية</p>
      {win === null ? (
        <>
          <h1 className="winner">تعادل!</h1>
          <p className="center">ولا حد كسب ولا حد هيسكت. محتاجين ضربة ترجيح.</p>
        </>
      ) : (
        <>
          <LuTrophy className="trophy" />
          <h1 className="winner">{teams.teams[win].badge} {teams.teams[win].name}</h1>
          <p className="message win">{pick(WIN)}</p>
          <p className="message"><b>{teams.teams[win === 0 ? 1 : 0].name}:</b> {pick(LOSE)}</p>
        </>
      )}
      <Scoreboard teams={teams} scores={scores} middle="FT" />
      {win === null && (
        <button className="btn primary wide big" onClick={() => dispatch({ type: 'tiebreak', settings })}><LuZap /> سؤال فاصل</button>
      )}
      <div className="row">
        <button className="btn cream" onClick={onAgain}><LuRotateCcw /> العب تاني</button>
        <button className="btn ghost" onClick={onHome}><LuHouse /> الرئيسية</button>
      </div>
      {match.history.length > 0 && (
        <button className="link center-link" onClick={() => dispatch({ type: 'undo' })}><LuUndo2 /> فيه غلطة؟ رجّع آخر نقطة</button>
      )}
    </main>
  );
}
