'use client';

import { forwardRef, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'subtle' | 'champagne';
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'icon';
  loading?: boolean;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading = false,
      icon,
      iconPosition = 'left',
      fullWidth = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      inline-flex items-center justify-center font-semibold rounded-xl
      transition-all duration-200 ease-out
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
      disabled:opacity-50 disabled:cursor-not-allowed
      whitespace-nowrap
      min-h-[44px]
    `;

    const variants = {
      // Forest green primary — dark bg, light text
      primary: `
        bg-forest text-primary-foreground
        shadow-sm hover:shadow-md hover:bg-forest-light hover:-translate-y-0.5
        active:bg-forest-dark active:shadow-xs active:translate-y-0
        focus-visible:ring-forest/50 focus-visible:ring-offset-ivory
      `,
      // Champagne gold — CHAMPAGNE bg, DEEP FOREST text (V11: never white on champagne)
      secondary: `
        bg-champagne text-deep-forest
        shadow-sm hover:shadow-md hover:bg-champagne-light hover:-translate-y-0.5
        active:bg-champagne-dark active:shadow-xs active:translate-y-0
        focus-visible:ring-champagne/50 focus-visible:ring-offset-ivory
      `,
      // Explicit champagne variant alias
      champagne: `
        bg-champagne text-deep-forest
        shadow-sm hover:bg-transparent hover:border-2 hover:border-champagne hover:text-champagne
        transition-all duration-300 ease-out
        focus-visible:ring-champagne/50 focus-visible:ring-offset-ivory
      `,
      // Outline — forest border, forest text, transparent bg
      outline: `
        border-2 border-forest text-forest bg-transparent
        hover:bg-forest hover:text-forest-foreground hover:shadow-sm hover:-translate-y-0.5
        active:bg-forest-dark active:shadow-none active:translate-y-0
        focus-visible:ring-forest/50 focus-visible:ring-offset-ivory
      `,
      // Ghost — forest text, transparent bg
      ghost: `
        text-forest bg-transparent
        hover:bg-forest/8 hover:-translate-y-0.5
        active:bg-forest/15 active:translate-y-0
        focus-visible:ring-forest/50 focus-visible:ring-offset-ivory
      `,
      // Subtle — surface bg, border, text
      subtle: `
        bg-surface text-text border border-border
        hover:bg-surface-muted hover:border-border-strong hover:shadow-xs hover:-translate-y-0.5
        active:bg-surface-muted active:border-border-strong active:shadow-none active:translate-y-0
        focus-visible:ring-forest/50 focus-visible:ring-offset-ivory
      `,
      // Danger — red bg, light text
      danger: `
        bg-danger text-danger-foreground
        shadow-sm hover:shadow-md hover:bg-danger/90 hover:-translate-y-0.5
        active:bg-danger/80 active:shadow-xs active:translate-y-0
        focus-visible:ring-danger/50 focus-visible:ring-offset-ivory
      `,
    };

    const sizes = {
      sm: 'px-3 py-2 text-sm gap-1.5 min-h-[40px]',
      md: 'px-5 py-2.5 text-base gap-2 min-h-[44px]',
      lg: 'px-7 py-3.5 text-lg gap-2.5 min-h-[52px]',
      xl: 'px-10 py-4 text-xl gap-3 min-h-[60px]',
      icon: 'w-10 h-10 sm:w-12 sm:h-12',
    };

    const width = fullWidth ? 'w-full' : '';

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], width, className)}
        disabled={disabled || loading}
        aria-busy={loading}
        {...props}
      >
        {loading ? (
          <>
            <svg
              className="animate-spin h-4 w-4 sm:h-5 sm:w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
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
            <span>Yükleniyor...</span>
          </>
        ) : (
          <>
            {icon && iconPosition === 'left' && <span aria-hidden="true">{icon}</span>}
            {children}
            {icon && iconPosition === 'right' && <span aria-hidden="true">{icon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';