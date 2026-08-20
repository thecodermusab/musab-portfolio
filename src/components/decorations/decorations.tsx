import type { CSSProperties } from 'react';

interface DecorationProps {
  style?: CSSProperties;
}

export function SoulLeavingBody({ style }: DecorationProps) {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" style={style} aria-hidden="true">
      <circle cx="20" cy="20" r="10" fill="none" stroke="var(--accent-blue)" strokeWidth="2" />
      <circle
        cx="20"
        cy="20"
        r="16"
        fill="none"
        stroke="var(--accent-blue-hover)"
        strokeWidth="1"
        opacity="0.4"
      />
    </svg>
  );
}

export function CyberKatana({ style }: DecorationProps) {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" style={style} aria-hidden="true">
      <line
        x1="6"
        y1="34"
        x2="34"
        y2="6"
        stroke="var(--accent-green-surface)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="6"
        y1="34"
        x2="12"
        y2="34"
        stroke="var(--text-primary)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CandlelightDark({ style }: DecorationProps) {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" style={style} aria-hidden="true">
      <rect
        x="16"
        y="18"
        width="8"
        height="18"
        rx="2"
        fill="var(--bg-surface-elevated)"
        stroke="var(--border-default)"
      />
      <path d="M20 18 C16 12, 24 12, 20 6" fill="var(--accent-amber)" />
    </svg>
  );
}

export function Shy({ style }: DecorationProps) {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" style={style} aria-hidden="true">
      <circle cx="20" cy="20" r="14" fill="none" stroke="var(--accent-discord)" strokeWidth="2" />
      <path
        d="M13 24 Q20 30 27 24"
        fill="none"
        stroke="var(--accent-discord)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BlossomBurst({ style }: DecorationProps) {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" style={style} aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={deg}
          cx="20"
          cy="12"
          rx="4"
          ry="8"
          fill="var(--accent-red)"
          opacity="0.7"
          transform={`rotate(${deg} 20 20)`}
        />
      ))}
    </svg>
  );
}
