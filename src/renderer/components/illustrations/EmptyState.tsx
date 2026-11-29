import React from 'react';

export const EmptyStateIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 120 120">
    <circle cx="60" cy="62" r="50" style={{ fill: 'var(--acs)' }} />
    <g className="fl">
      <use href="#sheep" x="26" y="26" width="68" height="68" />
    </g>
    <circle cx="94" cy="88" r="14" style={{ fill: 'var(--ac)' }} />
    <path d="M87 88l5 5 9-10" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path className="tw" d="M22 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" style={{ fill: 'var(--gold)' }} />
    <path className="tw t2" d="M98 24l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" style={{ fill: 'var(--ac)' }} />
  </svg>
);
