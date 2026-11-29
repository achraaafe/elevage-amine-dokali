import React from 'react';

export const IllustrationSprites: React.FC = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <defs>
      <g id="wl">
        <circle cx="13" cy="26" r="8" />
        <circle cx="35" cy="26" r="8" />
        <circle cx="18" cy="15" r="8" />
        <circle cx="30" cy="15" r="8" />
        <circle cx="24" cy="21" r="10" />
        <circle cx="17" cy="33" r="7" />
        <circle cx="31" cy="33" r="7" />
      </g>
      <symbol id="sheep" viewBox="0 0 48 48">
        <g style={{ fill: '#3E4458' }}>
          <rect x="16" y="38" width="4" height="8" rx="2" />
          <rect x="28" y="38" width="4" height="8" rx="2" />
        </g>
        <use href="#wl" style={{ fill: '#BCCBE6', stroke: '#BCCBE6', strokeWidth: 2.4 }} />
        <use href="#wl" style={{ fill: 'var(--wool)' }} />
        <g style={{ fill: '#3E4458' }}>
          <ellipse cx="14.5" cy="31" rx="4.6" ry="2.6" transform="rotate(25 14.5 31)" />
          <ellipse cx="33.5" cy="31" rx="4.6" ry="2.6" transform="rotate(-25 33.5 31)" />
          <ellipse cx="24" cy="32" rx="8.5" ry="9.5" />
        </g>
        <circle cx="24" cy="24" r="6.5" style={{ fill: 'var(--wool)', stroke: '#BCCBE6', strokeWidth: 1.2 }} />
        <circle cx="21" cy="30" r="1.5" fill="#fff" />
        <circle cx="27" cy="30" r="1.5" fill="#fff" />
        <ellipse cx="24" cy="37" rx="2.4" ry="1.6" fill="#E9A9B8" />
      </symbol>
      <symbol id="ram" viewBox="0 0 48 48">
        <g fill="none" stroke="#D8B27A" strokeWidth="3" strokeLinecap="round">
          <path d="M16 26c-8-3-11 7-5 9c3 1 5-1 4-3" />
          <path d="M32 26c8-3 11 7 5 9c-3 1-5-1-4-3" />
        </g>
        <use href="#sheep" />
      </symbol>
    </defs>
  </svg>
);
