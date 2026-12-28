import React from 'react'

interface ProgressBarProps {
  value: number
  max?: number
  className?: string
  color?: string
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ 
  value, 
  max = 100, 
  className = '',
  color = 'var(--a)'
}) => {
  const percentage = Math.min((value / max) * 100, 100)

  return (
    <div className={`h-2 rounded-full overflow-hidden bg-[var(--gb)] ${className}`}>
      <div
        className="h-full rounded-full transition-all duration-800 ease-out"
        style={{
          width: `${percentage}%`,
          background: color,
        }}
      />
    </div>
  )
}
