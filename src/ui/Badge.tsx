import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'green' | 'wheat' | 'red';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'green',
  className = '',
}) => {
  const variantStyles = {
    green: {
      background: 'var(--gl)',
      color: 'var(--g)',
    },
    wheat: {
      background: 'var(--wl)',
      color: 'var(--wheat-tint-text)',
    },
    red: {
      background: 'var(--error-bg)',
      color: 'var(--red)',
    },
  };

  return (
    <span
      className={`inline-block px-3 py-1 text-sm font-bold ${className}`}
      style={{
        ...variantStyles[variant],
        borderRadius: 'var(--radius-badge)',
        fontFamily: 'var(--font)',
      }}
    >
      {children}
    </span>
  );
};
