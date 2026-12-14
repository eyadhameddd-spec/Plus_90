import { ALL_GAMES, GAMES } from '../data/games.ts';
import Screen from './Screen.tsx';

export default function Rules({ onPlay }: { onPlay?: (id: (typeof ALL_GAMES)[number]) => void }) {
  return (
    <Screen title={onPlay ? 'الألعاب' : 'شرح اللعبة'}>
      {!onPlay && (
        <section className="panel">
          <h2>الماتش بيمشي إزاي؟</h2>
          <p>اتقسموا فريقين واختاروا حكم. الحكم بس هو اللي يمسك الشاشة: يقرا، ويشغل العداد، ويحكم على الإجابات، ويسجل النقط. في الآخر الفريق اللي نقطه أكتر يكسب، ولو تعادلتوا فيه سؤال فاصل.</p>
          <p>لو غلط في التسجيل، زرار «تراجع» بيرجّع آخر نقطة.</p>
        </section>
      )}
      {ALL_GAMES.map((id) => (
        <section key={id} className={`panel game-panel game-${id}`} style={{ borderTopColor: GAMES[id].color }}>
          <h2 style={{ color: GAMES[id].color }}>{GAMES[id].name}</h2>
          <p><b>{GAMES[id].tagline}</b></p>
          <ul>{GAMES[id].rules.map((r) => <li key={r}>{r}</li>)}</ul>
          {onPlay && <button className="btn cream" onClick={() => onPlay(id)}>العبها لوحدها</button>}
        </section>
      ))}
    </Screen>
  );
}
