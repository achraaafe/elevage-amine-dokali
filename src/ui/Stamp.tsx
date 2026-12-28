import React from 'react';

interface StampProps {
  text: string;
  className?: string;
}

export const Stamp: React.FC<StampProps> = ({ text, className = '' }) => {
  return (
    <div
      className={`stamp-thump inline-block ${className}`}
      style={{
        border: '3px solid var(--terra)',
        borderRadius: '8px',
        padding: '8px 16px',
        fontFamily: 'var(--font-title)',
        fontWeight: '700',
        color: 'var(--terra)',
        transform: 'rotate(-12deg)',
        display: 'inline-block',
      }}
    >
      {text}
    </div>
  );
};
