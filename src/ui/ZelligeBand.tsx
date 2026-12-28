import React from 'react';

export const ZelligeBand: React.FC = () => {
  return (
    <div
      className="w-full"
      style={{
        height: '34px',
        background: 'var(--paper)',
        borderTop: '2.5px solid var(--ink)',
        borderBottom: '2.5px solid var(--ink)',
        overflow: 'hidden',
      }}
    >
      <div
        className="w-full h-full"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Crect x='5' y='5' width='30' height='30' fill='none' stroke='%23223a8f' stroke-width='1.5'/%3E%3Crect x='5' y='5' width='30' height='30' fill='none' stroke='%23223a8f' stroke-width='1.5' transform='rotate(45 20 20)'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat-x',
          backgroundSize: '40px 40px',
        }}
      />
    </div>
  );
};
