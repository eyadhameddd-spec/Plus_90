import { LuBookOpen, LuEye } from 'react-icons/lu';
import GameCard from '../components/GameCard.tsx';
import { ar } from '../utils/format.ts';
import type { GameProps } from './types.ts';

export default function TrueOrFalse({ match, card, dispatch, settings, teams }: GameProps) {
  const { picks, revealed, explanationShown } = match.card;
  const points = card.points ?? settings.points.truth;
  return (
    <GameCard card={card} points={`الصح بـ ${ar(points)}`}>
      <div className="picks">
        {([0, 1] as const).map((t) => (
          <fieldset key={t}>
            <legend>{teams.teams[t].badge} {teams.teams[t].name}</legend>
            <div className="row">
              {[true, false].map((value) => (
                <button
                  key={String(value)}
                  className={`choice ${value ? 'yes' : 'no'} ${picks[t] === value ? 'on' : ''} ${revealed && picks[t] === value ? (card.truth === value ? 'won' : 'lost') : ''}`}
                  aria-pressed={picks[t] === value}
                  disabled={revealed}
                  onClick={() => dispatch({ type: 'pick', team: t, value })}
                >
                  {value ? 'حقيقة' : 'غلط'}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      {revealed ? (
        <div className={`answer flip ${card.truth ? 'is-true' : 'is-false'}`}>
          <small>الإجابة</small><strong>{card.truth ? 'حقيقة ✔' : 'ولا؟! ✘'}</strong>
          {explanationShown && <p>{card.explanation}</p>}
        </div>
      ) : (
        <>
          {(picks[0] === null || picks[1] === null) && <p className="note">سجّلوا اختيار الفريقين الأول، وبعدها اكشف.</p>}
          <button className="btn primary" onClick={() => dispatch({ type: 'revealAnswer', settings })}>
            <LuEye /> اكشف وسجّل النقط
          </button>
        </>
      )}
      {revealed && card.explanation && !explanationShown && (
        <button className="btn ghost-dark" onClick={() => dispatch({ type: 'showExplanation' })}><LuBookOpen /> اشرح ليه</button>
      )}
    </GameCard>
  );
}
