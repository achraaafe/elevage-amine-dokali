import React from 'react';

interface ReminderItemProps {
  title: string;
  date: string;
  variant?: 'green' | 'wheat' | 'red';
}

export const ReminderItem: React.FC<ReminderItemProps> = ({
  title,
  date,
  variant = 'green',
}) => {
  const dotColor = {
    green: 'var(--g)',
    wheat: 'var(--w)',
    red: 'var(--red)',
  };

  return (
    <div
      className="flex items-center gap-3 py-2"
      style={{
        borderBottom: '1px solid var(--line)',
      }}
    >
      <div
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: dotColor[variant],
          flexShrink: 0,
        }}
      />
      <div className="flex-1">
        <p
          className="font-bold text-sm"
          style={{
            color: 'var(--tx)',
            fontFamily: 'var(--font)',
          }}
        >
          {title}
        </p>
        <p
          className="text-sm"
          style={{
            color: 'var(--mut)',
            fontFamily: 'var(--font)',
          }}
        >
          {date}
        </p>
      </div>
    </div>
  );
};
