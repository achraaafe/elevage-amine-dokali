import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div 
      className={`transition-all duration-200 ${className}`}
      style={{
        background: 'var(--s1)',
        border: '1px solid var(--line)',
        borderRadius: '1.125rem',
        padding: '1.25rem',
        boxShadow: 'var(--sh)',
        backdropFilter: 'blur(10px) saturate(150%)',
      }}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={className} style={{ marginBottom: '0.875rem' }}>
      {children}
    </div>
  );
};

export const CardContent: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={className}>
      {children}
    </div>
  );
};

export const CardFooter: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={className} style={{ marginTop: '0.875rem', paddingTop: '0.875rem', borderTop: '1px solid var(--line)' }}>
      {children}
    </div>
  );
};
