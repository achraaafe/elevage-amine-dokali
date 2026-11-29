import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'male' | 'female';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ 
  children, 
  variant = 'default', 
  className = '' 
}) => {
  const variantStyles = {
    default: { background: 'var(--s2)', color: 'var(--mut)' },
    success: { background: 'var(--acs)', color: 'var(--ac)' },
    warning: { background: 'rgba(192, 86, 43, 0.13)', color: 'var(--clay)' },
    danger: { background: 'rgba(239, 68, 68, 0.13)', color: '#EF4444' },
    info: { background: 'var(--acs)', color: 'var(--ac)' },
    male: { background: 'rgba(108, 155, 239, 0.18)', color: 'var(--pm)' },
    female: { background: 'rgba(229, 138, 166, 0.2)', color: 'var(--pf)' },
  };
  
  return (
    <span 
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${className}`}
      style={variantStyles[variant]}
    >
      {children}
    </span>
  );
};
