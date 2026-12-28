import React from 'react';

interface ChipProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
  className?: string;
  variant?: 'default' | 'green' | 'wheat' | 'red';
}

export const Chip: React.FC<ChipProps> = ({
  label,
  active = false,
  onClick,
  className = '',
  variant = 'default',
}) => {
  const variantStyles = {
    default: {
      background: active ? 'var(--g)' : 'var(--card)',
      color: active ? '#ffffff' : 'var(--tx)',
      border: active ? '1px solid var(--g)' : '1px solid var(--line)',
    },
    green: {
      background: active ? 'var(--g)' : 'var(--gl)',
      color: active ? '#ffffff' : 'var(--tx)',
      border: active ? '1px solid var(--g)' : '1px solid var(--gl)',
    },
    wheat: {
      background: active ? 'var(--w)' : 'var(--wl)',
      color: active ? '#ffffff' : 'var(--wheat-tint-text)',
      border: active ? '1px solid var(--w)' : '1px solid var(--wl)',
    },
    red: {
      background: active ? 'var(--red)' : 'var(--error-bg)',
      color: active ? '#ffffff' : 'var(--red)',
      border: active ? '1px solid var(--red)' : '1px solid var(--error-bg)',
    },
  };

  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 font-bold whitespace-nowrap ${className}`}
      style={{
        ...variantStyles[variant],
        borderRadius: 'var(--radius-chip)',
        fontFamily: 'var(--font)',
        fontSize: '14px',
        minHeight: '36px',
        transition: 'all 0.2s',
      }}
    >
      {label}
    </button>
  );
};
