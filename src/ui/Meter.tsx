import React from 'react';

interface MeterProps {
  value: number;
  max: number;
  label?: string;
  className?: string;
  lowThreshold?: number;
}

export const Meter: React.FC<MeterProps> = ({
  value,
  max,
  label,
  className = '',
  lowThreshold = 30,
}) => {
  const percentage = Math.min((value / max) * 100, 100);
  const isLow = percentage < lowThreshold;

  return (
    <div className={className}>
      {label && (
        <p
          className="text-sm mb-2"
          style={{
            color: 'var(--mut)',
            fontFamily: 'var(--font)',
          }}
        >
          {label}
        </p>
      )}
      <div
        style={{
          background: 'var(--gl)',
          borderRadius: '999px',
          height: '12px',
          overflow: 'hidden',
        }}
      >
        <div
          className="bar-grow"
          style={{
            background: isLow ? 'var(--red)' : 'var(--g)',
            height: '100%',
            width: `${percentage}%`,
            borderRadius: '999px',
          }}
        />
      </div>
      <p
        className="text-sm mt-1"
        style={{
          color: 'var(--tx)',
          fontFamily: 'var(--font)',
        }}
      >
        {value} / {max}
      </p>
    </div>
  );
};
