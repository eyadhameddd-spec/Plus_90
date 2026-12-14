import { LuEye, LuLightbulb } from 'react-icons/lu';
import GameCard from '../components/GameCard.tsx';
import { guessPoints } from '../utils/scoring.ts';
import { ar } from '../utils/format.ts';
import type { GameProps } from './types.ts';

const WORTH = ['٣ نقط', 'نقطتين', 'نقطة'];

export default function GuessThePlayer({ match, card, dispatch, settings }: GameProps) {
  const { hintsShown, revealed } = match.card;
  const now = guessPoints(hintsShown);
  return (
    <GameCard card={card} points={now ? `دلوقتي بـ ${ar(now)}` : 'لحد ٣ نقط'}>
      <ol className="hints">
        {card.hints?.map((hint, i) => (
          <li key={i} className={i < hintsShown ? 'open' : 'closed'}>
            <span className="hint-worth">{WORTH[i]}</span>
            <span>{i < hintsShown ? hint : `التلميح ${ar(i + 1)} مستخبي`}</span>
          </li>
        ))}
      </ol>
      {revealed && <div className="answer flip"><small>اللاعب هو</small><strong>{card.answer}</strong></div>}
      <div className="row">
        <button className="btn primary" disabled={hintsShown >= 3 || revealed} onClick={() => dispatch({ type: 'revealHint' })}>
          <LuLightbulb /> {hintsShown === 0 ? 'اكشف أول تلميح' : 'التلميح اللي بعده'}
        </button>
        <button className="btn dark" disabled={revealed} onClick={() => dispatch({ type: 'revealAnswer', settings })}>
          <LuEye /> اكشف الإجابة
        </button>
      </div>
    </GameCard>
  );
}
