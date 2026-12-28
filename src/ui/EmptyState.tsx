import React from 'react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description }) => {
  return (
    <div
      className="text-center py-12"
      style={{
        color: 'var(--mut)',
        fontFamily: 'var(--font)',
      }}
    >
      {icon && (
        <div className="mb-4" style={{ color: 'var(--mut)', opacity: 0.5 }}>
          {icon}
        </div>
      )}
      <h3
        className="text-xl font-bold mb-2"
        style={{
          color: 'var(--tx)',
          fontFamily: 'var(--font)',
        }}
      >
        {title}
      </h3>
      {description && (
        <p style={{ color: 'var(--mut)' }}>{description}</p>
      )}
    </div>
  );
};
