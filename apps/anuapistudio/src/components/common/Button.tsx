import React from 'react';
import { clsx } from 'clsx';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'surface' | 'danger';
  size?: 'sm' | 'md' | 'icon';
  loading?: boolean;
  children: React.ReactNode;
}

export default function Button({
  variant = 'surface',
  size = 'md',
  loading = false,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const variantClass = {
    primary: 'btn-primary',
    ghost: 'btn-ghost',
    surface: 'btn-surface',
    danger: 'btn-danger',
  }[variant];

  const sizeClass = {
    sm: 'text-[11px] px-2.5 py-1',
    md: '',
    icon: 'btn-icon',
  }[size];

  return (
    <button
      className={clsx('btn', variantClass, sizeClass, className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="spin" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      )}
      {children}
    </button>
  );
}
