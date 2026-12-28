import React from 'react'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      {icon && (
        <div className="mb-4 opacity-50" style={{ color: 'var(--mut)' }}>
          {icon}
        </div>
      )}
      <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--tx)' }}>{title}</h3>
      {description && (
        <p className="text-sm opacity-60" style={{ color: 'var(--mut)' }}>{description}</p>
      )}
    </div>
  )
}
