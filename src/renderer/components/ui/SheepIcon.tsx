import React from 'react';

export const SheepIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="9" cy="8" r="2" />
      <path d="M15 11c1.5 0 3-1 3-3a3 3 0 0 0-6 0c0 .5.1 1 .3 1.4" />
      <path d="M19 14a3 3 0 0 0 1-5.8 4 4 0 0 0-7.8-1 3.5 3.5 0 0 0-6.4 1.8 3 3 0 0 0 .2 5.8 4 4 0 0 0 4 3.2h5a4 4 0 0 0 4-4Z" />
      <path d="M9 18v3" />
      <path d="M15 18v3" />
    </svg>
  );
};
