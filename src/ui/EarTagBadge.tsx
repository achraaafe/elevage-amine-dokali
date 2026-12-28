import React from 'react';

interface EarTagBadgeProps {
  tagNumber: string;
  className?: string;
}

export const EarTagBadge: React.FC<EarTagBadgeProps> = ({
  tagNumber,
  className = '',
}) => {
  return (
    <span
      className={`inline-block px-3 py-1 text-sm font-bold ${className}`}
      style={{
        background: 'var(--wl)',
        color: 'var(--wheat-tint-text)',
        borderRadius: '8px',
        fontFamily: 'var(--font)',
      }}
    >
      {tagNumber}
    </span>
  );
};
