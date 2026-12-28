import React from 'react';

interface ChipProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}

export const Chip: React.FC<ChipProps> = ({ label, active = false, onClick, className = '' }) => {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 font-bold transition-all ${active ? 'button-press' : ''} ${className}`}
      style={{
        background: active ? 'var(--saf)' : 'var(--paper)',
        color: 'var(--ink)',
        border: '2.5px solid var(--ink)',
        borderRadius: 'var(--radius-pill)',
        fontFamily: 'var(--font-title)',
        cursor: onClick ? 'pointer' : 'default',
        boxShadow: active ? 'var(--shadow-hard)' : 'none',
        transform: active ? 'translateY(-2px)' : 'translateY(0)',
      }}
    >
      {label}
    </button>
  );
};
