import { LuArrowLeft, LuPlus, LuX } from 'react-icons/lu';
import { useState, type CSSProperties } from 'react';
import type { Team, TeamsData } from '../types/game.ts';
import Screen from './Screen.tsx';

const COLORS = ['#FFC928', '#42C8B5', '#FF6B35', '#DCE6F5', '#F2667A', '#9BD65A'];
const BADGES = ['🦅', '🦁', '🐺', '🐊', '⚽', '👑', '🔥', '🚀'];

function TeamForm({ index, team, onChange }: { index: number; team: Team; onChange: (t: Team) => void }) {
  const [player, setPlayer] = useState('');
  const add = () => {
    const name = player.trim();
    if (name) onChange({ ...team, players: [...team.players, name] });
    setPlayer('');
  };
  const label = index === 0 ? 'الفريق الأول' : 'الفريق الثاني';
  return (
    <section className="panel" style={{ '--team': team.color } as CSSProperties}>
      <label className="field">
        <span>{team.badge} اسم {label}</span>
        <input id={`team-${index}`} value={team.name} maxLength={20} onChange={(e) => onChange({ ...team, name: e.target.value })}
          onBlur={() => !team.name.trim() && onChange({ ...team, name: label })} />
      </label>
      <div className="swatches" role="group" aria-label="لون الفريق">
        {COLORS.map((c) => (
          <button key={c} className={`swatch ${team.color === c ? 'on' : ''}`} style={{ background: c }} aria-label={`لون ${c}`} aria-pressed={team.color === c} onClick={() => onChange({ ...team, color: c })} />
        ))}
      </div>
      <div className="swatches" role="group" aria-label="شارة الفريق">
        {BADGES.map((b) => (
          <button key={b} className={`badge ${team.badge === b ? 'on' : ''}`} aria-pressed={team.badge === b} onClick={() => onChange({ ...team, badge: b })}>{b}</button>
        ))}
      </div>
      <form className="add" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <input id={`player-${index}`} value={player} placeholder="اسم لاعب (اختياري)" aria-label="اسم لاعب" maxLength={20} onChange={(e) => setPlayer(e.target.value)} />
        <button className="icon-btn" type="submit" aria-label="ضيف اللاعب"><LuPlus /></button>
      </form>
      <div className="chips">
        {team.players.map((p, i) => (
          <button key={i} className="chip removable" aria-label={`امسح ${p}`} onClick={() => onChange({ ...team, players: team.players.filter((_, j) => j !== i) })}>{p} <LuX /></button>
        ))}
      </div>
    </section>
  );
}

export default function TeamSetup({ data, onChange }: { data: TeamsData; onChange: (d: TeamsData) => void }) {
  return (
    <Screen title="تشكيل الفريقين">
      <div className="two">
        {([0, 1] as const).map((i) => (
          <TeamForm key={i} index={i} team={data.teams[i]} onChange={(team) => {
            const teams: TeamsData['teams'] = [...data.teams];
            teams[i] = team;
            onChange({ ...data, teams });
          }} />
        ))}
      </div>
      <label className="field">
        <span>اسم الحكم</span>
        <input id="referee" value={data.referee} placeholder="مين هيمسك الصفارة؟" maxLength={20} onChange={(e) => onChange({ ...data, referee: e.target.value })} />
      </label>
      <a className="btn primary big wide" href="#plan">إعداد الماتش <LuArrowLeft /></a>
    </Screen>
  );
}
