import { LuArrowDown, LuArrowUp, LuPlay } from 'react-icons/lu';
import type { GameId, MatchConfig } from '../types/game.ts';
import { ALL_GAMES, GAMES } from '../data/games.ts';
import { cardsFor } from '../data/deck.ts';
import { ar } from '../utils/format.ts';
import Screen from './Screen.tsx';

interface Props {
  config: MatchConfig;
  onChange: (c: MatchConfig) => void;
  onKickoff: () => void;
}

export default function MatchSetup({ config, onChange, onKickoff }: Props) {
  const set = (p: Partial<MatchConfig>) => onChange({ ...config, ...p });
  const list: GameId[] = [...config.games, ...ALL_GAMES.filter((g) => !config.games.includes(g))];
  const move = (i: number, by: number) => {
    const games = [...config.games];
    [games[i], games[i + by]] = [games[i + by], games[i]];
    set({ games });
  };
  const choices = (label: string, key: 'rounds' | 'targetScore' | 'matchMinutes', values: number[], zero: string) => (
    <fieldset className="panel">
      <legend>{label}</legend>
      <div className="pills">
        {values.map((v) => (
          <button key={v} className={`pill ${config[key] === v ? 'on' : ''}`} aria-pressed={config[key] === v} onClick={() => set({ [key]: v })}>{v === 0 ? zero : ar(v)}</button>
        ))}
      </div>
    </fieldset>
  );

  return (
    <Screen title="إعداد الماتش">
      <fieldset className="panel">
        <legend>الألعاب وترتيبها</legend>
        <button className="link" onClick={() => set({ games: config.games.length === 4 ? [] : [...ALL_GAMES] })}>
          {config.games.length === 4 ? 'شيل الكل' : 'العب الأربعة'}
        </button>
        <ul className="order">
          {list.map((id) => {
            const i = config.games.indexOf(id);
            return (
              <li key={id} className={i < 0 ? 'off' : ''} style={{ borderInlineStartColor: GAMES[id].color }}>
                <label>
                  <input id={`g-${id}`} type="checkbox" checked={i >= 0} onChange={() => set({ games: i >= 0 ? config.games.filter((g) => g !== id) : [...config.games, id] })} />
                  <span>{GAMES[id].name}<small>{ar(cardsFor(id).length)} كارت</small></span>
                </label>
                {i >= 0 && !config.randomOrder && (
                  <span className="arrows">
                    <button className="icon-btn" aria-label={`قدّم ${GAMES[id].name}`} disabled={i === 0} onClick={() => move(i, -1)}><LuArrowUp /></button>
                    <button className="icon-btn" aria-label={`أخّر ${GAMES[id].name}`} disabled={i === config.games.length - 1} onClick={() => move(i, 1)}><LuArrowDown /></button>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        <label className="toggle"><input id="random" type="checkbox" checked={config.randomOrder} onChange={(e) => set({ randomOrder: e.target.checked })} /> ترتيب عشوائي</label>
      </fieldset>
      {choices('عدد الجولات في كل لعبة (الزوجي أعدل)', 'rounds', [2, 4, 6, 8, 10], '')}
      {choices('هدف النقط (اختياري)', 'targetScore', [0, 10, 15, 20, 30], 'من غير')}
      {choices('مدة الماتش بالدقايق (اختياري)', 'matchMinutes', [0, 15, 30, 45, 90], 'من غير')}
      <button className="btn primary big wide" disabled={!config.games.length} onClick={onKickoff}>
        <LuPlay /> {config.games.length ? 'صفارة البداية' : 'اختار لعبة على الأقل'}
      </button>
    </Screen>
  );
}
