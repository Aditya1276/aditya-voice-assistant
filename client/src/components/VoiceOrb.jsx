const RING_COLORS = {
  idle: { primary: '#22D3EE', secondary: '#3B82F6', accent: '#8B5CF6', core: '#22D3EE' },
  listening: { primary: '#67E8F9', secondary: '#22D3EE', accent: '#3B82F6', core: '#22D3EE' },
  processing: { primary: '#8B5CF6', secondary: '#6366F1', accent: '#3B82F6', core: '#A78BFA' },
  speaking: { primary: '#22D3EE', secondary: '#3B82F6', accent: '#8B5CF6', core: '#38BDF8' },
  error: { primary: '#F87171', secondary: '#FBBF24', accent: '#8B5CF6', core: '#F87171' },
};

export default function VoiceOrb({ status }) {
  const c = RING_COLORS[status] || RING_COLORS.idle;

  return (
    <div className="relative w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center">
      <div className="absolute inset-0 rounded-full orb-halo blur-2xl pointer-events-none" aria-hidden="true" />

      <svg
        className="w-48 h-48 sm:w-52 sm:h-52 orb-breathe relative z-10"
        viewBox="0 0 240 240"
        fill="none"
        role="img"
        aria-label={`ADITYA voice orb, state: ${status}`}
      >
        <defs>
          <radialGradient id="orbCoreGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.38" />
            <stop offset="45%" stopColor="#3B82F6" stopOpacity="0.22" />
            <stop offset="80%" stopColor="#050810" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#050810" stopOpacity="0.98" />
          </radialGradient>
          <linearGradient id="cyanBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={c.primary} />
            <stop offset="50%" stopColor={c.secondary} />
            <stop offset="100%" stopColor={c.accent} />
          </linearGradient>
        </defs>

        <circle cx="120" cy="120" r="96" stroke={c.primary} strokeWidth="1" strokeOpacity="0.35" className="orb-ripple" />

        <g className="orb-spin-slow">
          <circle cx="120" cy="120" r="98" stroke={c.primary} strokeWidth="1.25" strokeOpacity="0.45" strokeDasharray="6 4" />
          <line x1="120" y1="14" x2="120" y2="22" stroke={c.primary} strokeWidth="2" strokeLinecap="round" />
          <line x1="120" y1="218" x2="120" y2="226" stroke={c.primary} strokeWidth="2" strokeLinecap="round" />
          <line x1="14" y1="120" x2="22" y2="120" stroke={c.secondary} strokeWidth="2" strokeLinecap="round" />
          <line x1="218" y1="120" x2="226" y2="120" stroke={c.secondary} strokeWidth="2" strokeLinecap="round" />
          <line x1="45" y1="45" x2="51" y2="51" stroke={c.accent} strokeWidth="2" strokeLinecap="round" />
          <line x1="189" y1="189" x2="195" y2="195" stroke={c.accent} strokeWidth="2" strokeLinecap="round" />
          <line x1="195" y1="45" x2="189" y2="51" stroke={c.primary} strokeWidth="2" strokeLinecap="round" />
          <line x1="51" y1="189" x2="45" y2="195" stroke={c.primary} strokeWidth="2" strokeLinecap="round" />
        </g>

        <g className="orb-spin-reverse">
          <circle cx="120" cy="120" r="82" stroke="url(#cyanBlueGrad)" strokeWidth="2" strokeOpacity="0.85" strokeDasharray="48 16 18 16" />
          <circle cx="120" cy="120" r="70" stroke={c.secondary} strokeWidth="1" strokeOpacity="0.5" />
        </g>

        <circle cx="120" cy="120" r="58" fill="url(#orbCoreGrad)" stroke={c.primary} strokeWidth="1.5" strokeOpacity="0.7" />
        <circle cx="120" cy="120" r="42" stroke={c.accent} strokeWidth="1" strokeOpacity="0.55" strokeDasharray="4 4" />

        <g fill={c.core} fillOpacity="0.85">
          <rect x="103" y="112" width="3" height="16" rx="1.5" className="wave-bar" style={{ animationDelay: '0ms' }} />
          <rect x="110" y="106" width="3" height="28" rx="1.5" className="wave-bar" style={{ animationDelay: '150ms' }} />
          <rect x="118.5" y="100" width="3" height="40" rx="1.5" className="wave-bar" style={{ animationDelay: '300ms' }} />
          <rect x="127" y="106" width="3" height="28" rx="1.5" className="wave-bar" style={{ animationDelay: '150ms' }} />
          <rect x="134" y="112" width="3" height="16" rx="1.5" className="wave-bar" style={{ animationDelay: '0ms' }} />
        </g>

        <circle cx="48" cy="78" r="2" fill="#22D3EE" className="orb-particle" style={{ animationDelay: '0s' }} />
        <circle cx="192" cy="84" r="1.75" fill="#8B5CF6" className="orb-particle" style={{ animationDelay: '0.9s' }} />
        <circle cx="176" cy="176" r="2" fill="#3B82F6" className="orb-particle" style={{ animationDelay: '1.6s' }} />
        <circle cx="66" cy="170" r="1.5" fill="#22D3EE" className="orb-particle" style={{ animationDelay: '2.2s' }} />
      </svg>
    </div>
  );
}
