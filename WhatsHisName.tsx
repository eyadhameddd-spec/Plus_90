import { LuEye, LuLightbulb } from 'react-icons/lu';
import GameCard from '../components/GameCard.tsx';
import { ar } from '../utils/format.ts';
import type { GameProps } from './types.ts';

export default function WhatsHisName({ match, card, dispatch, settings }: GameProps) {
  const { revealed, hintShown, explanationShown } = match.card;
  const points = card.points ?? settings.points.name;
  return (
    <GameCard card={card} points={`الصح بـ ${ar(points)}`}>
      {hintShown && card.hint && <p className="hint-box"><LuLightbulb /> {card.hint}</p>}
      <div className={revealed ? 'answer flip' : 'answer hidden-answer'}>
        <small>{revealed ? 'الإجابة' : 'الإجابة مستخبية'}</small>
        <strong>{revealed ? card.answer : '؟ ؟ ؟'}</strong>
        {revealed && explanationShown && <p>{card.explanation}</p>}
      </div>
      <div className="row">
        {card.hint && (
          <button className="btn ghost-dark" disabled={hintShown || revealed} onClick={() => dispatch({ type: 'showNameHint' })}><LuLightbulb /> تلميح</button>
        )}
        <button className="btn primary" disabled={revealed} onClick={() => dispatch({ type: 'revealAnswer', settings })}>
          <LuEye /> اكشف الإجابة
        </button>
      </div>
      {revealed && card.explanation && !explanationShown && (
        <button className="btn ghost-dark" onClick={() => dispatch({ type: 'showExplanation' })}>اشرح</button>
      )}
    </GameCard>
  );
}
