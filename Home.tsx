import { LuBookOpen, LuGamepad2, LuPlay, LuSettings } from 'react-icons/lu';
import Logo from './Logo.tsx';

export default function Home({ canResume, onStart }: { canResume: boolean; onStart: () => void }) {
  return (
    <main className="screen home">
      <Logo />
      <h1>الكورة مش هزار… بس اللعبة هزار!</h1>
      <p className="lead">فريقين، وحكم واحد ماسك الموبايل، وأربع ألعاب هتعرف مين فيكم بيفهم في الكورة ومين بيزعّق بس.</p>
      <div className="home-actions">
        {canResume && <a className="btn primary big wide" href="#match"><LuPlay /> كمّل الماتش</a>}
        <button className={`btn big wide ${canResume ? 'cream' : 'primary'}`} onClick={onStart}><LuPlay /> ابدأ الماتش</button>
        <a className="btn ghost wide" href="#rules"><LuBookOpen /> شرح اللعبة</a>
        <div className="row">
          <a className="btn ghost" href="#games"><LuGamepad2 /> الألعاب</a>
          <a className="btn ghost" href="#options"><LuSettings /> الإعدادات</a>
        </div>
      </div>
    </main>
  );
}
