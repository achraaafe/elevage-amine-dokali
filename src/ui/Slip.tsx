import React from 'react';

interface SlipProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export const Slip: React.FC<SlipProps> = ({ children, className = '', onClick, style = {} }) => {
  return (
    <div
      className={`card-enter ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
      style={{
        background: 'var(--paper)',
        border: '2.5px solid var(--ink)',
        boxShadow: 'var(--shadow-hard)',
        borderRadius: 'var(--radius-card)',
        padding: '16px',
        transform: 'rotate(-1deg)',
        transition: 'transform 0.2s, box-shadow 0.2s',
        ...style,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'rotate(0deg) translateY(-4px)';
        e.currentTarget.style.boxShadow = '6px 6px 0 var(--ink)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'rotate(-1deg) translateY(0)';
        e.currentTarget.style.boxShadow = 'var(--shadow-hard)';
      }}
    >
      {children}
    </div>
  );
};
