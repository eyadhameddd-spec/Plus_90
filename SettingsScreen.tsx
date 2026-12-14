import { useEffect, useState } from 'react';
import { LuDownload, LuTrash2 } from 'react-icons/lu';
import type { Settings, TeamsData } from '../types/game.ts';
import { ar } from '../utils/format.ts';
import Screen from './Screen.tsx';

interface Props {
  settings: Settings;
  onSettings: (s: Settings) => void;
  teams: TeamsData;
  onTeams: (t: TeamsData) => void;
  hasMatch: boolean;
  onReset: () => void;
}

interface InstallEvent extends Event { prompt: () => Promise<void> }

export default function SettingsScreen({ settings, onSettings, teams, onTeams, hasMatch, onReset }: Props) {
  const set = (p: Partial<Settings>) => onSettings({ ...settings, ...p });
  const [install, setInstall] = useState<InstallEvent | null>(null);
  useEffect(() => {
    const keep = (e: Event) => { e.preventDefault(); setInstall(e as InstallEvent); };
    window.addEventListener('beforeinstallprompt', keep);
    return () => window.removeEventListener('beforeinstallprompt', keep);
  }, []);

  const stepper = (label: string, value: number, min: number, max: number, step: number, apply: (v: number) => void) => (
    <div className="stepper">
      <span>{label}</span>
      <button className="icon-btn" aria-label={`قلل ${label}`} disabled={value <= min} onClick={() => apply(value - step)}>−</button>
      <b>{ar(value)}</b>
      <button className="icon-btn" aria-label={`زود ${label}`} disabled={value >= max} onClick={() => apply(value + step)}>+</button>
    </div>
  );

  return (
    <Screen title="الإعدادات">
      <section className="panel">
        <label className="toggle"><input id="sound" type="checkbox" checked={settings.sound} onChange={(e) => set({ sound: e.target.checked })} /> المؤثرات الصوتية</label>
        <label className="toggle"><input id="anim" type="checkbox" checked={settings.animations} onChange={(e) => set({ animations: e.target.checked })} /> الحركة والأنيميشن</label>
      </section>
      <section className="panel">
        <h2>العداد (بالثواني)</h2>
        {stepper('خمسة في عشرة', settings.fiveSeconds, 5, 60, 5, (v) => set({ fiveSeconds: v }))}
        {stepper('وقت التشاور', settings.discussSeconds, 10, 120, 10, (v) => set({ discussSeconds: v }))}
        <p className="note">التغيير بيبان من الكارت الجاي.</p>
      </section>
      <section className="panel">
        <h2>النقط</h2>
        {stepper('خمسة في عشرة، لكل إجابة', settings.points.five, 1, 5, 1, (v) => set({ points: { ...settings.points, five: v } }))}
        {stepper('حقيقة ولا ؟!', settings.points.truth, 1, 5, 1, (v) => set({ points: { ...settings.points, truth: v } }))}
        {stepper('اسمه إيه', settings.points.name, 1, 5, 1, (v) => set({ points: { ...settings.points, name: v } }))}
        <p className="note">خمن اللاعب ثابتة: ٣ ثم ٢ ثم ١.</p>
      </section>
      <section className="panel">
        <h2>أسماء الفريقين</h2>
        {([0, 1] as const).map((i) => (
          <label className="field" key={i}>
            <span>الفريق {i ? 'الثاني' : 'الأول'}</span>
            <input id={`s-team-${i}`} value={teams.teams[i].name} maxLength={20} onChange={(e) => {
              const next: TeamsData['teams'] = [...teams.teams];
              next[i] = { ...next[i], name: e.target.value };
              onTeams({ ...teams, teams: next });
            }} />
          </label>
        ))}
      </section>
      <section className="panel">
        <h2>شكل الملعب</h2>
        <div className="pills">
          {([['stadium', 'ملعب بالليل'], ['pitch', 'خطوط الملعب'], ['plain', 'كحلي سادة']] as const).map(([v, label]) => (
            <button key={v} className={`pill ${settings.backdrop === v ? 'on' : ''}`} aria-pressed={settings.backdrop === v} onClick={() => set({ backdrop: v })}>{label}</button>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>نزّلها على الموبايل</h2>
        {install && <button className="btn primary" onClick={() => void install.prompt()}><LuDownload /> ثبّت التطبيق</button>}
        <p><b>آيفون:</b> افتح اللينك في Safari، دوس زرار المشاركة، واختار «إضافة إلى الشاشة الرئيسية».</p>
        <p><b>أندرويد:</b> افتح اللينك في Chrome، دوس على التلات نقط، واختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>
      </section>
      <button className="btn danger wide" disabled={!hasMatch} onClick={onReset}><LuTrash2 /> امسح الماتش المحفوظ</button>
    </Screen>
  );
}
