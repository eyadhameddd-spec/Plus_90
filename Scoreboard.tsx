import type { CSSProperties } from 'react';
import type { TeamsData } from '../types/game.ts';
import { ar } from '../utils/format.ts';

interface Props {
  teams: TeamsData;
  scores: [number, number];
  middle: string;
  turn?: 0 | 1;
}

export default function Scoreboard({ teams, scores, middle, turn }: Props) {
  const side = (i: 0 | 1) => (
    <div className={`sb-team ${turn === i ? 'is-turn' : ''}`} style={{ '--team': teams.teams[i].color } as CSSProperties}>
      <span className="sb-name">
        <span aria-hidden="true">{teams.teams[i].badge}</span> {teams.teams[i].name}
      </span>
      <strong key={scores[i]} className="sb-score">{ar(scores[i])}</strong>
    </div>
  );
  return (
    <div className="scoreboard">
      {side(0)}
      <div className="sb-middle">{middle}</div>
      {side(1)}
    </div>
  );
}
