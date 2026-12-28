import React from 'react';

interface InputProps {
  label?: string;
  type?: string;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  step?: string;
  error?: string;
  inputMode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search';
  style?: React.CSSProperties;
}

export const Input: React.FC<InputProps> = ({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  className = '',
  step,
  error,
  inputMode,
  style,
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
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        step={step}
        inputMode={inputMode}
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
          ...style,
        }}
      />
      {error && (
        <p className="mt-1 text-sm" style={{ color: 'var(--red)' }}>
          {error}
        </p>
      )}
    </div>
  );
};
