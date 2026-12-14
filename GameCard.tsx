import type { ReactNode } from 'react';
import type { Card } from '../types/game.ts';
import { GAMES } from '../data/games.ts';
import { isSample } from '../data/deck.ts';

export default function GameCard({ card, points, children }: { card: Card; points: string; children?: ReactNode }) {
  return (
    <article className={`card card-${card.game}`}>
      <div className="card-top">
        <span className="chip chip-game">{GAMES[card.game].name}</span>
        <span className="chip">{card.category}</span>
        <span className="chip">{card.difficulty}</span>
        <span className="chip chip-points">{points}</span>
        {isSample(card.game) && <span className="chip chip-sample">محتوى تجريبي</span>}
      </div>
      {card.image && <img className="card-image" src={card.image} alt="" />}
      <h2 className="card-question">{card.question}</h2>
      {children}
    </article>
  );
}
