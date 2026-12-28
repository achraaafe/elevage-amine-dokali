import React from 'react';

interface BoxProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export const Box: React.FC<BoxProps> = ({ children, className = '', onClick, style = {} }) => {
  return (
    <div
      className={`bg-paper border-card border-ink shadow-hard rounded-card ${onClick ? 'cursor-pointer button-press' : ''} ${className}`}
      onClick={onClick}
      style={{
        background: 'var(--paper)',
        borderColor: 'var(--ink)',
        borderWidth: 'var(--border-width)',
        borderStyle: 'var(--border-style)',
        boxShadow: 'var(--shadow-hard)',
        borderRadius: 'var(--radius-card)',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
