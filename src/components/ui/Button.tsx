// src/components/ui/Button.tsx
// Standardized Button component using design tokens

'use client';

import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils/cn';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      fullWidth = false,
      leftIcon,
      rightIcon,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      inline-flex items-center justify-center font-semibold
      rounded-2xl transition-all duration-200 ease-smooth
      focus:outline-none focus:ring-2 focus:ring-offset-2
      disabled:opacity-50 disabled:cursor-not-allowed
      whitespace-nowrap
    `;

    const variantStyles = {
      primary: `
        bg-gradient-to-r from-primary-600 to-primary-500 text-white
        shadow-lg shadow-primary-500/30
        hover:from-primary-700 hover:to-primary-600 hover:shadow-xl hover:shadow-primary-500/40
        focus:ring-primary-500/50
        active:from-primary-800 active:to-primary-700
      `,
      secondary: `
        bg-gradient-to-r from-slate-500 to-slate-600 text-white
        shadow-lg shadow-slate-500/30
        hover:from-slate-600 hover:to-slate-700 hover:shadow-xl
        focus:ring-slate-500/50
      `,
      outline: `
        border-2 border-primary-500 text-primary-600 bg-transparent
        hover:bg-primary-50 hover:text-primary-700 hover:shadow-md hover:shadow-primary-100/50
        focus:ring-primary-500/50
      `,
      ghost: `
        text-slate-600 bg-transparent
        hover:bg-slate-100 hover:text-slate-900
        focus:ring-slate-500/50
      `,
      danger: `
        bg-gradient-to-r from-red-600 to-red-500 text-white
        shadow-lg shadow-red-500/30
        hover:from-red-700 hover:to-red-600 hover:shadow-xl hover:shadow-red-500/40
        focus:ring-red-500/50
      `,
      success: `
        bg-gradient-to-r from-emerald-600 to-emerald-500 text-white
        shadow-lg shadow-emerald-500/30
        hover:from-emerald-700 hover:to-emerald-600 hover:shadow-xl hover:shadow-emerald-500/40
        focus:ring-emerald-500/50
      `,
    };

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-xs gap-1.5',
      md: 'px-4 py-2.5 text-sm gap-2',
      lg: 'px-6 py-3 text-base gap-2.5',
      xl: 'px-8 py-4 text-lg gap-3',
    };

    const iconSize = {
      sm: 'w-3.5 h-3.5',
      md: 'w-4 h-4',
      lg: 'w-5 h-5',
      xl: 'w-6 h-6',
    };

    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <svg
            className={`animate-spin ${iconSize[size]} text-current`}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.5}
            stroke="currentColor"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : leftIcon ? (
          <span className={`flex-shrink-0 ${iconSize[size]}`}>{leftIcon}</span>
        ) : null}
        <span className="truncate">{children}</span>
        {!loading && rightIcon && (
          <span className={`flex-shrink-0 ${iconSize[size]}`}>{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';