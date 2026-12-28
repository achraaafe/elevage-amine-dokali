import React from 'react';

interface EarTagProps {
  tagNumber: string;
  className?: string;
}

export const EarTag: React.FC<EarTagProps> = ({ tagNumber, className = '' }) => {
  return (
    <div
      className={`ear-tag-swing inline-block ${className}`}
      style={{
        position: 'relative',
        display: 'inline-block',
      }}
    >
      {/* String */}
      <div
        style={{
          width: '2px',
          height: '20px',
          background: 'var(--ink)',
          margin: '0 auto',
        }}
      />
      {/* Tag */}
      <div
        style={{
          background: 'var(--saf)',
          border: '2.5px solid var(--ink)',
          borderRadius: '12px 12px 12px 4px',
          padding: '8px 16px',
          fontFamily: 'var(--font-title)',
          fontWeight: '700',
          color: 'var(--ink)',
          fontSize: '1.1rem',
          position: 'relative',
        }}
      >
        {/* Hole */}
        <div
          style={{
            position: 'absolute',
            top: '8px',
            left: '8px',
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: 'var(--ink)',
          }}
        />
        {tagNumber}
      </div>
    </div>
  );
};
