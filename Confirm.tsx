import { useEffect, useRef } from 'react';

export interface Ask {
  title: string;
  body: string;
  yes: string;
  onYes: () => void;
}

export default function Confirm({ ask, onClose }: { ask: Ask; onClose: () => void }) {
  const cancel = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    cancel.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="dialog" role="alertdialog" aria-modal="true" aria-label={ask.title} onClick={(e) => e.stopPropagation()}>
        <div className="red-card" aria-hidden="true" />
        <h2>{ask.title}</h2>
        <p>{ask.body}</p>
        <div className="row">
          <button ref={cancel} className="btn ghost-dark" onClick={onClose}>لأ، ارجع</button>
          <button className="btn danger" onClick={() => { ask.onYes(); onClose(); }}>{ask.yes}</button>
        </div>
      </div>
    </div>
  );
}
