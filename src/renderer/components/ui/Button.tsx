import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variantStyles = {
    primary: 'text-[var(--btx)] border-0 shadow-md',
    secondary: 'text-[var(--ink)]',
    outline: 'border text-[var(--ink)]',
    ghost: 'text-[var(--ink)]',
    destructive: 'text-white',
  };
  
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs rounded-[0.6875rem]',
    md: 'px-4 py-2 text-sm rounded-[0.6875rem]',
    lg: 'px-6 py-3 text-base rounded-[0.6875rem]',
  };
  
  const variantBackgrounds = {
    primary: 'background: linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000)); box-shadow: 0 6px 18px -6px var(--ac);',
    secondary: 'background: var(--s1); border: 1px solid var(--line);',
    outline: 'background: var(--s1); border: 1px solid var(--line);',
    ghost: 'background: transparent;',
    destructive: 'background: var(--clay);',
  };

  const hoverStyles = {
    primary: 'hover:translate-y-[-1px]',
    secondary: 'hover:bg-[var(--s2)] hover:translate-y-[-1px]',
    outline: 'hover:bg-[var(--s2)] hover:translate-y-[-1px]',
    ghost: 'hover:bg-[var(--s2)]',
    destructive: 'hover:translate-y-[-1px]',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${hoverStyles[variant]} ${className}`}
      style={{
        ...variantBackgrounds[variant] as any,
      }}
      {...props}
    >
      {children}
    </button>
  );
};
