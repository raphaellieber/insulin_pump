const icons = {
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 16v-5m0-3v-.1"/></>,
  staff: <><circle cx="12" cy="7.5" r="4"/><path d="M4 21v-1a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v1"/></>,
  play: <><circle cx="12" cy="12" r="9.5"/><path d="m10 8.5 5.5 3.5-5.5 3.5z" fill="currentColor" strokeWidth="1"/></>,
  pause: <><circle cx="12" cy="12" r="9.5"/><path d="M10 9v6m4-6v6"/></>,
  filters: <><path d="M3 7h3m6 0h9M3 17h9m6 0h3"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/></>,
  compare: <path d="M3 8h18l-5-5M21 16H3l5 5"/>,
  left: <path d="M21 12H3m7-7-7 7 7 7"/>,
  right: <path d="M3 12h18m-7-7 7 7-7 7"/>,
  menu: <path d="M3 6h18M3 12h18M3 18h18"/>,
  close: <path d="m5 5 14 14M19 5 5 19"/>,
  link: <path d="m9 15 6-6m-5-2 2-2a5 5 0 0 1 7 7l-2 2m-3 3-2 2a5 5 0 0 1-7-7l2-2"/>,
  check: <path d="m4 12 5 5L20 6"/>,
};

export function Icon({ name, size = 21 }: { name: keyof typeof icons; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      {icons[name]}
    </svg>
  );
}
