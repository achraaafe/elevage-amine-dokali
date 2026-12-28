import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  className = '',
  value,
  ...props
}) => {
  const hasValue = value !== undefined && value !== ''

  return (
    <div className="mb-4 relative">
      <input
        className={`w-full px-4 py-3 rounded-input border border-[var(--gb)] bg-[var(--glass)] text-[var(--tx)] font-bold focus:outline-none transition-all ${
          error ? 'border-[var(--d)]' : ''
        } ${className}`}
        style={{
          boxShadow: `0 0 0 4px ${error ? 'var(--d)' : 'var(--a)'}22`,
        }}
        value={value}
        {...props}
      />
      {label && (
        <label
          className={`absolute top-3 right-4 text-sm transition-all pointer-events-none ${
            hasValue || props.placeholder
              ? 'text-xs -translate-y-6 opacity-70'
              : 'opacity-70'
          }`}
          style={{ color: 'var(--mut)' }}
        >
          {label}
        </label>
      )}
      {error && (
        <p className="text-sm mt-1" style={{ color: 'var(--d)' }}>{error}</p>
      )}
    </div>
  )
}
