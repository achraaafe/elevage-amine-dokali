import React from 'react';

interface TextareaProps {
  label?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  rows?: number;
  error?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  className = '',
  rows = 3,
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
      <textarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        rows={rows}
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
          resize: 'vertical',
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
