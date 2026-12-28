import React from 'react';

interface AnimalDot {
  id: string;
  name: string;
  sex: 'M' | 'F';
}

interface PenProps {
  title: string;
  animals: AnimalDot[];
  capacity?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const Pen: React.FC<PenProps> = ({ title, animals, capacity, className = '', style = {} }) => {
  const filled = capacity ? (animals.length / capacity) * 100 : 0;

  return (
    <div
      className={`card-enter ${className}`}
      style={{
        background: 'var(--field)',
        border: '2.5px dashed var(--ink)',
        borderRadius: 'var(--radius-card)',
        padding: '16px',
        minHeight: '200px',
        position: 'relative',
        ...style,
      }}
    >
      <h3
        className="text-lg font-bold mb-4"
        style={{
          color: 'var(--ink)',
          fontFamily: 'var(--font-title)',
        }}
      >
        {title}
      </h3>
      
      {/* Animal dots */}
      <div
        className="flex flex-wrap gap-2"
        style={{ minHeight: '80px' }}
      >
        {animals.map((animal) => (
          <div
            key={animal.id}
            className="relative group"
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              background: animal.sex === 'M' ? 'var(--saf)' : 'var(--paper)',
              border: '2px solid var(--ink)',
              cursor: 'pointer',
            }}
            title={animal.name}
          />
        ))}
      </div>

      {/* Capacity fence meter */}
      {capacity && (
        <div
          className="mt-4"
          style={{
            height: '8px',
            background: 'var(--paper)',
            border: '2px solid var(--ink)',
            borderRadius: '4px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${filled}%`,
              background: filled > 80 ? 'var(--terra)' : 'var(--olive)',
              transition: 'width 0.3s',
            }}
          />
        </div>
      )}
      
      {capacity && (
        <p
          className="text-sm mt-2"
          style={{
            color: 'var(--ink)',
            fontFamily: 'var(--font-body)',
          }}
        >
          {animals.length} / {capacity}
        </p>
      )}
    </div>
  );
};
