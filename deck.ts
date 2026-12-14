import type { Card, GameId } from '../types/game.ts';
import { REAL_CARDS } from './realDeck.ts';
import { SAMPLE_CARDS } from './sampleCards.ts';

export const isSample = (game: GameId): boolean => !REAL_CARDS.some((c) => c.game === game);

export const cardsFor = (game: GameId): Card[] =>
  (isSample(game) ? SAMPLE_CARDS : REAL_CARDS).filter((c) => c.game === game);

export const findCard = (id: string): Card | undefined =>
  REAL_CARDS.find((c) => c.id === id) ?? SAMPLE_CARDS.find((c) => c.id === id);
