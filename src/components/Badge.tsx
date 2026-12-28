import React from 'react'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger'
  className?: string
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className = '' }) => {
  const variantStyles = {
    default: 'border border-[var(--gb)]',
    success: 'border border-[var(--c)] text-[var(--c)]',
    warning: 'border border-[var(--a)] text-[var(--a)]',
    danger: 'border border-[var(--d)] text-[var(--d)]',
  }

  return (
    <span className={`px-3 py-1 rounded-pill text-sm font-medium ${variantStyles[variant]} ${className}`}>
      {children}
    </span>
  )
}
