/** Decorative marks used in the public guide and the sign-in screens. */
export function Sunrise() {
  return (
    <svg viewBox="0 0 52 33" fill="none" strokeLinecap="round" strokeWidth="2.3" width="42" aria-hidden="true">
      <path stroke="#df681e" d="M26 2v5M12 6l3 4M4 15l5 2M39 6l-3 4M48 15l-5 2" />
      <path fill="#ffb42f" d="M13 23a13 13 0 0126 0" />
      <path stroke="currentColor" d="M2 24q6-3 12 0t12 0t12 0t12 0M9 30q5-2 10 0t10 0t10 0" />
    </svg>
  );
}

export function Tide() {
  return (
    <svg viewBox="0 0 74 18" width="62" fill="none" strokeWidth="3.5" strokeLinecap="round" stroke="currentColor" aria-hidden="true">
      <path d="M3 10Q11 0 20 9T37 9T54 9T71 9" />
    </svg>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <div className="section-title"><Tide />{children}<Tide /></div>;
}

export function PageIntro({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="page-intro"><div className="kicker"><Sunrise />{label}</div>{children}</div>;
}
