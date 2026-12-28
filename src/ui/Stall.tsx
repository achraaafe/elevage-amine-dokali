import React from 'react';

interface StallProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export const Stall: React.FC<StallProps> = ({ title, children, className = '' }) => {
  return (
    <div
      className={`card-enter ${className}`}
      style={{
        background: 'var(--wool)',
        border: '2.5px solid var(--ink)',
        borderRadius: 'var(--radius-card)',
        padding: '16px',
        minHeight: '400px',
      }}
    >
      {/* Awning */}
      <div
        style={{
          height: '40px',
          background: 'repeating-linear-gradient(90deg, var(--terra) 0px, var(--terra) 20px, var(--paper) 20px, var(--paper) 40px)',
          border: '2.5px solid var(--ink)',
          borderRadius: '8px 8px 0 0',
          marginBottom: '16px',
          position: 'relative',
        }}
      >
        {/* Scalloped bottom edge */}
        <div
          style={{
            position: 'absolute',
            bottom: '-10px',
            left: 0,
            right: 0,
            height: '10px',
            background: 'radial-gradient(circle at 10px 100%, var(--terra) 10px, transparent 11px)',
            backgroundSize: '20px 20px',
            backgroundRepeat: 'repeat-x',
          }}
        />
      </div>
      <h3
        className="text-lg font-bold mb-4"
        style={{
          color: 'var(--ink)',
          fontFamily: 'var(--font-title)',
        }}
      >
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </div>
  );
};
