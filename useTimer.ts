import { useEffect, useRef, useState } from 'react';
import type { TimerState } from '../types/game.ts';
import { play } from '../utils/sound.ts';

/**
 * العداد محسوب من وقت النهاية المحفوظ في حالة الماتش،
 * فمش بيتأثر بإعادة الرسم ولا بالـ refresh.
 */
export function useTimer(timer: TimerState, onExpire: () => void): number {
  const [now, setNow] = useState(() => Date.now());
  const expire = useRef(onExpire);
  expire.current = onExpire;
  const lastSecond = useRef(0);

  useEffect(() => {
    if (timer.endsAt === null) return;
    const check = () => {
      const t = Date.now();
      setNow(t);
      const left = timer.endsAt! - t;
      const second = Math.ceil(left / 1000);
      if (left > 0 && second <= 3 && second !== lastSecond.current) play('tick');
      lastSecond.current = second;
      if (left <= 0) {
        clearInterval(id);
        play('whistle');
        expire.current();
      }
    };
    const id = setInterval(check, 100);
    check();
    return () => clearInterval(id);
  }, [timer.endsAt]);

  return timer.endsAt === null
    ? timer.remainingMs
    : Math.max(0, Math.min(timer.remainingMs, timer.endsAt - now));
}
