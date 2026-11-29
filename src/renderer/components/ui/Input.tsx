import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className = '', ...props }) => {
  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-xs font-semibold uppercase" style={{ color: 'var(--mut)' }}>
          {label}
        </label>
      )}
      <input
        className={`w-full text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] focus-visible:ring-offset-2 transition-all ${
          error ? '' : ''
        } ${className}`}
        style={{
          background: 'var(--s1)',
          border: '1px solid var(--line)',
          borderRadius: '0.75rem',
          padding: '0.5625rem 0.8125rem',
          color: 'var(--ink)',
        }}
        {...props}
      />
      {error && <p className="text-xs" style={{ color: 'var(--clay)' }}>{error}</p>}
    </div>
  );
};

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }> = ({ 
  label, 
  error, 
  className = '', 
  ...props 
}) => {
  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-xs font-semibold uppercase" style={{ color: 'var(--mut)' }}>
          {label}
        </label>
      )}
      <textarea
        className={`w-full text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] focus-visible:ring-offset-2 transition-all resize-none ${
          error ? '' : ''
        } ${className}`}
        style={{
          background: 'var(--s1)',
          border: '1px solid var(--line)',
          borderRadius: '0.75rem',
          padding: '0.5625rem 0.8125rem',
          color: 'var(--ink)',
        }}
        {...props}
      />
      {error && <p className="text-xs" style={{ color: 'var(--clay)' }}>{error}</p>}
    </div>
  );
};
