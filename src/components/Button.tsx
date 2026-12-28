import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger'
  loading?: boolean
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  loading = false,
  disabled,
  className = '',
  ...props
}) => {
  const baseStyles = 'px-6 py-2 rounded-pill font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed'
  
  const variantStyles = {
    primary: 'hover:scale-105 hover:-rotate-1.5 shadow-lg',
    secondary: 'border border-[var(--gb)] hover:opacity-80',
    danger: 'hover:opacity-80',
  }

  const variantBg = {
    primary: 'linear-gradient(90deg, var(--a), var(--b), var(--d))',
    secondary: 'transparent',
    danger: 'var(--d)',
  }

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      style={{
        background: variantBg[variant],
        backgroundSize: variant === 'primary' ? '200%' : undefined,
        animation: variant === 'primary' ? 'shimmer 3s ease-in-out infinite' : undefined,
        boxShadow: variant === 'primary' ? '0 0 20px var(--b)' : undefined,
      }}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? '...' : children}
    </button>
  )
}
