import React from 'react';

interface SelectProps {
  label?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  children: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  error?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  value,
  onChange,
  children,
  required = false,
  disabled = false,
  className = '',
  error,
}) => {
  return (
    <div className={`mb-4 ${className}`}>
      {label && (
        <label
          className="block mb-2 font-bold"
          style={{
            color: 'var(--mut)',
            fontFamily: 'var(--font)',
            fontSize: '13px',
          }}
        >
          {label}
          {required && ' *'}
        </label>
      )}
      <select
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className="w-full"
        style={{
          background: 'var(--card)',
          color: 'var(--tx)',
          border: error ? '1px solid var(--red)' : '1px solid var(--line)',
          borderRadius: 'var(--radius-input)',
          padding: '11px 14px',
          fontFamily: 'var(--font)',
          fontSize: '16px',
          minHeight: '44px',
        }}
      >
        {children}
      </select>
      {error && (
        <p className="mt-1 text-sm" style={{ color: 'var(--red)' }}>
          {error}
        </p>
      )}
    </div>
  );
};
