import React from 'react';

interface BarChartProps {
  data: { label: string; value: number; color?: 'green' | 'wheat' }[];
  height?: number;
  className?: string;
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  height = 160,
  className = '',
}) => {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  const getColor = (color?: 'green' | 'wheat') => {
    return color === 'wheat' ? 'var(--w)' : 'var(--g)';
  };

  return (
    <div
      className={`flex items-end gap-2 ${className}`}
      style={{
        height: `${height}px`,
      }}
    >
      {data.map((item, index) => (
        <div
          key={index}
          className="flex-1 flex flex-col items-center"
          style={{
            minHeight: '40px',
          }}
        >
          <p
            className="text-xs font-bold mb-1"
            style={{
              color: 'var(--tx)',
              fontFamily: 'var(--font)',
            }}
          >
            {item.value}
          </p>
          <div
            className="bar-grow w-full"
            style={{
              background: getColor(item.color),
              borderRadius: '4px 4px 0 0',
              height: `${(item.value / maxValue) * 100}%`,
              minHeight: '8px',
            }}
          />
          <p
            className="text-xs mt-2"
            style={{
              color: 'var(--mut)',
              fontFamily: 'var(--font)',
            }}
          >
            {item.label}
          </p>
        </div>
      ))}
    </div>
  );
};
