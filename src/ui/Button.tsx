import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'outline' | 'danger' | 'danger-outline' | 'icon';
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  fullWidth?: boolean;
  style?: React.CSSProperties;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  onClick,
  type = 'button',
  disabled = false,
  loading = false,
  className = '',
  fullWidth = false,
  style,
}) => {
  const baseStyle = {
    padding: variant === 'icon' ? '11px' : '11px 14px',
    borderRadius: 'var(--radius-button)',
    fontWeight: '700',
    fontFamily: 'var(--font)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transition: 'transform 0.1s, box-shadow 0.1s',
    width: fullWidth ? '100%' : 'auto',
    minHeight: '44px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  };

  const variantStyles = {
    primary: {
      background: 'var(--g)',
      color: '#ffffff',
      border: '1px solid var(--g)',
      boxShadow: 'var(--sh)',
    },
    outline: {
      background: 'var(--card)',
      color: 'var(--tx)',
      border: '1px solid var(--line)',
      boxShadow: 'var(--sh)',
    },
    danger: {
      background: 'var(--red)',
      color: '#ffffff',
      border: '1px solid var(--red)',
      boxShadow: 'var(--sh)',
    },
    'danger-outline': {
      background: 'var(--card)',
      color: 'var(--red)',
      border: '1px solid var(--red)',
      boxShadow: 'var(--sh)',
    },
    icon: {
      background: 'var(--card)',
      color: 'var(--tx)',
      border: '1px solid var(--line)',
      boxShadow: 'var(--sh)',
      padding: '11px',
    },
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`button-lift ${className}`}
      style={{ ...baseStyle, ...variantStyles[variant], ...style }}
    >
      {loading ? (
        <svg className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      ) : children}
    </button>
  );
};
