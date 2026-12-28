import React from 'react';

interface LoadingSkeletonProps {
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ className = '' }) => {
  return (
    <div
      className={`animate-pulse ${className}`}
      style={{
        background: 'var(--line)',
        borderRadius: 'var(--radius-card)',
      }}
    />
  );
};
