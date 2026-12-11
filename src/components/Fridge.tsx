/** A little rounded, pastel retro fridge whose door swings open now and then. */
export function Fridge({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 240" className={className} role="img" aria-label="A pastel retro fridge">
      <defs>
        <linearGradient id="body" x1="0" x2="1">
          <stop offset="0" stopColor="#d6f2e5" />
          <stop offset=".55" stopColor="#bfe8d6" />
          <stop offset="1" stopColor="#9fd6bf" />
        </linearGradient>
        <linearGradient id="chrome" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".5" stopColor="#d9d9e3" />
          <stop offset="1" stopColor="#f4f4f8" />
        </linearGradient>
        <radialGradient id="light" cx=".5" cy=".3" r=".8">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset="1" stopColor="#fff3c4" />
        </radialGradient>
      </defs>

      {/* feet + shadow */}
      <ellipse cx="80" cy="232" rx="62" ry="6" fill="#d97a98" opacity=".25" />
      <rect x="30" y="218" width="12" height="12" rx="3" fill="url(#chrome)" />
      <rect x="118" y="218" width="12" height="12" rx="3" fill="url(#chrome)" />

      {/* body */}
      <rect x="14" y="8" width="132" height="214" rx="34" fill="url(#body)" stroke="#fff" strokeWidth="4" />

      {/* interior, visible when the door opens */}
      <g>
        <rect x="24" y="72" width="112" height="138" rx="16" fill="url(#light)" />
        <rect className="fridge-glow" x="24" y="72" width="112" height="138" rx="16" fill="#fff" opacity="0" />
        <line x1="28" y1="116" x2="132" y2="116" stroke="#e8d8b8" strokeWidth="3" />
        <line x1="28" y1="160" x2="132" y2="160" stroke="#e8d8b8" strokeWidth="3" />
        {/* jars & treats */}
        <rect x="36" y="94" width="16" height="22" rx="4" fill="#f9c6d3" />
        <rect x="36" y="90" width="16" height="6" rx="2" fill="#e4576e" />
        <rect x="58" y="100" width="22" height="16" rx="8" fill="#fbe7a1" />
        <circle cx="96" cy="108" r="8" fill="#e4576e" />
        <circle cx="112" cy="110" r="6" fill="#f48fb1" />
        <rect x="38" y="136" width="12" height="24" rx="4" fill="#c6dff5" />
        <rect x="56" y="142" width="30" height="18" rx="5" fill="#fff" stroke="#f9c6d3" strokeWidth="2" />
        <path d="M94 160c0-14 8-20 16-20s16 6 16 20z" fill="#dccdf2" />
        <rect x="36" y="182" width="40" height="22" rx="8" fill="#bfe8d6" />
        <rect x="84" y="180" width="40" height="24" rx="8" fill="#fde4ec" />
      </g>

      {/* freezer door (top) */}
      <rect x="20" y="14" width="120" height="52" rx="26" ry="26" fill="url(#body)" stroke="#fff" strokeWidth="2" />
      <rect x="112" y="28" width="8" height="26" rx="4" fill="url(#chrome)" />

      {/* main door (swings) */}
      <g className="fridge-door">
        <rect x="20" y="70" width="120" height="146" rx="22" fill="url(#body)" stroke="#fff" strokeWidth="2" />
        <rect x="112" y="84" width="8" height="54" rx="4" fill="url(#chrome)" />
        {/* badge */}
        <rect x="46" y="88" width="56" height="16" rx="8" fill="url(#chrome)" />
        <text x="74" y="100" textAnchor="middle" fontFamily="Cherry Bomb One, sans-serif" fontSize="10" fill="#e4576e">
          S&amp;S
        </text>
        {/* magnets + polaroid */}
        <g transform="rotate(-8 56 160)">
          <rect x="38" y="136" width="36" height="42" rx="2" fill="#fff" />
          <rect x="42" y="140" width="28" height="26" fill="#f9c6d3" />
          <path d="M56 158c-6-4-9-7-9-10a4 4 0 0 1 9-1 4 4 0 0 1 9 1c0 3-3 6-9 10z" fill="#e4576e" />
        </g>
        <circle cx="56" cy="134" r="5" fill="#fbe7a1" stroke="#fff" strokeWidth="2" />
        <circle cx="92" cy="170" r="7" fill="#f48fb1" stroke="#fff" strokeWidth="2" />
        <path d="M86 186h20M86 192h14" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      </g>

      {/* highlight */}
      <path d="M30 40c0-12 8-20 18-22" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".7" />
    </svg>
  )
}
