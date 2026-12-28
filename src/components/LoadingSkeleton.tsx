import React from 'react'

interface LoadingSkeletonProps {
  className?: string
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ className = '' }) => {
  return (
    <div
      className={`animate-pulse rounded-tile ${className}`}
      style={{
        background: 'var(--gb)',
      }}
    />
  )
}
