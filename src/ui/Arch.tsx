import React from 'react';

interface ArchProps {
  title: string;
  count: number;
  subtitle?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const Arch: React.FC<ArchProps> = ({ title, count, subtitle, className = '', style = {} }) => {
  return (
    <div
      className={`card-enter ${className}`}
      style={{
        background: 'var(--indigo)',
        border: '2.5px solid var(--ink)',
        boxShadow: 'var(--shadow-hard)',
        borderRadius: '30px 30px 8px 8px',
        padding: '32px',
        color: 'var(--ink)',
        minHeight: '160px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        ...style,
      }}
    >
      <h3
        className="text-lg font-bold mb-2"
        style={{
          color: 'var(--ink)',
          fontFamily: 'var(--font-title)',
        }}
      >
        {title}
      </h3>
      <p
        className="text-5xl font-bold font-number mb-2"
        style={{
          color: 'var(--ink)',
          fontFamily: 'var(--font-number)',
        }}
      >
        {count}
      </p>
      {subtitle && (
        <p
          className="text-sm"
          style={{
            color: 'var(--ink)',
            opacity: 0.8,
            fontFamily: 'var(--font-body)',
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};
