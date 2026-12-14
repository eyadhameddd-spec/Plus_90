import { LuCheck, LuEye, LuMinus, LuPlus } from 'react-icons/lu';
import GameCard from '../components/GameCard.tsx';
import Timer from '../components/Timer.tsx';
import { cardKey } from '../state/matchReducer.ts';
import { hasKey } from '../utils/scoring.ts';
import { ar } from '../utils/format.ts';
import type { GameProps } from './types.ts';

export default function FiveInTen({ match, card, dispatch, settings, teams, left }: GameProps & { left: number }) {
  const { checks, adjust, revealed } = match.card;
  const pointsPer = card.points ?? settings.points.five;
  const correct = checks.filter(Boolean).length;
  const total = Math.max(0, correct * pointsPer + adjust);
  const done = hasKey(match.history, cardKey(match, 'five'));
  const team = teams.teams[match.turn];
  const player = team.players.length ? team.players[Math.floor((match.card.playId + match.round) / 2) % team.players.length] : '';

  return (
    <GameCard card={card} points={`${ar(pointsPer)} لكل إجابة`}>
      <div className="turn-pick" role="group" aria-label="الدور على">
        <span>الدور على{player && `: ${player}`}</span>
        {([0, 1] as const).map((i) => (
          <button key={i} className={`pill ${match.turn === i ? 'on' : ''}`} disabled={done} onClick={() => dispatch({ type: 'setTurn', team: i })}>
            {teams.teams[i].name}
          </button>
        ))}
      </div>
      <Timer left={left} duration={match.timer.durationMs} running={match.timer.endsAt !== null} />
      <div className="slots">
        {checks.map((on, i) => (
          <button key={i} className={`slot ${on ? 'on' : ''}`} aria-pressed={on} disabled={done} onClick={() => dispatch({ type: 'check', index: i })}>
            {on ? <LuCheck /> : ar(i + 1)}
          </button>
        ))}
      </div>
      <div className="tally">
        <button className="icon-btn dark" aria-label="قلل نقطة" disabled={done || total === 0} onClick={() => dispatch({ type: 'adjustFive', by: -1, pointsPer })}><LuMinus /></button>
        <p>{ar(correct)} من ٥ صح، يعني <b>{ar(total)}</b> نقطة</p>
        <button className="icon-btn dark" aria-label="زود نقطة" disabled={done} onClick={() => dispatch({ type: 'adjustFive', by: 1, pointsPer })}><LuPlus /></button>
      </div>
      {card.answer && (revealed
        ? <div className="answer flip"><small>أمثلة مقبولة (والحكم صاحب القرار)</small><strong className="answer-long">{card.answer}</strong></div>
        : <button className="btn ghost-dark" onClick={() => dispatch({ type: 'revealAnswer', settings })}><LuEye /> أمثلة للحكم</button>)}
    </GameCard>
  );
}
