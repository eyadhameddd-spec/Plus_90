export default function Logo({ small = false }: { small?: boolean }) {
  return (
    <div className={small ? 'logo logo-small' : 'logo'} aria-label="بلس ٩٠ — PLUS 90" role="img">
      <svg viewBox="0 0 64 48" aria-hidden="true" className="logo-whistle">
        <path d="M6 16h34v8h18v-8h-8v-4h12v16H44a17 17 0 1 1-30-11H6z" fill="#F7F2E7" stroke="#111318" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="27" cy="29" r="7" fill="#FFC928" stroke="#111318" strokeWidth="3" />
      </svg>
      <div className="logo-word">
        <span>بلس</span> <b>٩٠</b>
      </div>
      <div className="logo-en" dir="ltr">PLUS <b>90</b></div>
    </div>
  );
}
