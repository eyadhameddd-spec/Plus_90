import type { Dispatch } from 'react';
import type { Card, MatchState, Settings, TeamsData } from '../types/game.ts';
import type { Action } from '../state/matchReducer.ts';

export interface GameProps {
  match: MatchState;
  card: Card;
  teams: TeamsData;
  settings: Settings;
  dispatch: Dispatch<Action>;
}
