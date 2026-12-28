import React from 'react';

interface StatCardProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  className?: string;
  variant?: 'green' | 'wheat' | 'red';
}

export const StatCard: React.FC<StatCardProps> = ({
  icon,
  value,
  label,
  className = '',
  variant = 'green',
}) => {
  const iconStyle = {
    background: variant === 'green' ? 'var(--gl)' : variant === 'red' ? 'var(--rd)' : 'var(--wl)',
    color: variant === 'green' ? 'var(--g)' : variant === 'red' ? 'var(--red)' : 'var(--w)',
    borderRadius: '14px',
    width: '46px',
    height: '46px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  return (
    <div
      className={`fade-in-up ${className}`}
      style={{
        background: 'var(--card)',
        border: '1px solid var(--line)',
        borderRadius: 'var(--radius-card)',
        padding: '20px',
        boxShadow: 'var(--sh)',
      }}
    >
      <div style={iconStyle}>{icon}</div>
      <p
        className="mt-3 text-3xl font-bold"
        style={{
          color: 'var(--tx)',
          fontFamily: 'var(--font)',
        }}
      >
        {value}
      </p>
      <p
        className="text-sm mt-1"
        style={{
          color: 'var(--mut)',
          fontFamily: 'var(--font)',
        }}
      >
        {label}
      </p>
    </div>
  );
};
