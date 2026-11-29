import React from 'react';

export const HeroScene: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 460 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style={{ stopColor: 'var(--sky1)' }} />
        <stop offset="1" style={{ stopColor: 'var(--sky2)' }} />
      </linearGradient>
      <pattern id="pk" width="26" height="34" patternUnits="userSpaceOnUse">
        <rect x="9" y="0" width="7" height="34" rx="3" style={{ fill: 'var(--wool)' }} />
      </pattern>
    </defs>
    <rect width="460" height="240" fill="url(#sk)" />
    <g className="sun">
      <circle cx="372" cy="62" r="46" fill="#FFE7A0" opacity="0.35" />
      <circle cx="372" cy="62" r="27" fill="#FFD879" />
    </g>
    <g className="cl c1" style={{ fill: 'var(--wool)' }} opacity="0.9">
      <ellipse cx="90" cy="52" rx="36" ry="12" />
      <ellipse cx="114" cy="43" rx="24" ry="13" />
      <ellipse cx="68" cy="45" rx="18" ry="10" />
    </g>
    <g className="cl c2" style={{ fill: 'var(--wool)' }} opacity="0.7">
      <ellipse cx="250" cy="90" rx="30" ry="10" />
      <ellipse cx="270" cy="82" rx="20" ry="11" />
    </g>
    <path className="bird" d="M300 36q5-6 10 0q5-6 10 0" fill="none" style={{ stroke: 'var(--mut)', strokeWidth: 1.8, strokeLinecap: 'round' }} />
    <path d="M0 155C80 115 170 125 250 150S400 125 460 145V240H0Z" style={{ fill: 'var(--h1)' }} />
    <g>
      <rect x="64" y="118" width="56" height="46" style={{ fill: 'var(--barn)' }} />
      <polygon points="56,120 92,90 128,120" fill="#C9776F" />
      <rect x="82" y="136" width="20" height="28" rx="2" fill="#fff" opacity="0.6" />
      <path d="M82 136l20 28M102 136l-20 28" stroke="#C9776F" strokeWidth="1.5" />
    </g>
    <path d="M0 184C90 154 190 166 270 182S410 166 460 178V240H0Z" style={{ fill: 'var(--h2)' }} />
    <g className="sh s3">
      <use href="#sheep" x="326" y="134" width="64" height="64" />
    </g>
    <rect x="236" y="168" width="224" height="34" fill="url(#pk)" />
    <rect x="236" y="176" width="224" height="5" rx="2" style={{ fill: 'var(--wool)' }} />
    <rect x="236" y="188" width="224" height="5" rx="2" style={{ fill: 'var(--wool)' }} />
    <g className="sh s1">
      <use href="#ram" x="120" y="150" width="82" height="82" />
    </g>
    <g className="sh s2">
      <use href="#sheep" x="196" y="170" width="62" height="62" />
    </g>
    <g className="tw">
      <circle cx="40" cy="206" r="3.5" fill="#F5A3BC" />
      <circle cx="286" cy="218" r="3.5" fill="#FFD879" />
      <circle cx="420" cy="214" r="3.5" fill="#F5A3BC" />
      <circle cx="96" cy="222" r="3" fill="#FFD879" />
    </g>
  </svg>
);
