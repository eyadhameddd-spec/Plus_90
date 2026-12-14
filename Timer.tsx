import type { CSSProperties } from 'react';
import { clock, ar } from '../utils/format.ts';

export default function Timer({ left, duration, running }: { left: number; duration: number; running: boolean }) {
  const seconds = Math.ceil(left / 1000);
  const ratio = duration ? left / duration : 0;
  const state = left === 0 ? 'done' : seconds <= 3 ? 'hot' : '';
  return (
    <div className={`timer ${state} ${running ? 'running' : ''}`} style={{ '--p': ratio } as CSSProperties} role="timer" aria-label={`${seconds} ثانية`}>
      <span>{left === 0 ? 'صفّر!' : seconds >= 60 ? clock(left) : ar(seconds)}</span>
    </div>
  );
}
