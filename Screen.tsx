import type { ReactNode } from 'react';
import { LuHouse } from 'react-icons/lu';

export default function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="screen">
      <header className="screen-head">
        <a className="icon-btn" href="#home" aria-label="الرئيسية"><LuHouse /></a>
        <h1>{title}</h1>
      </header>
      {children}
    </main>
  );
}
