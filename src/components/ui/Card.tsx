'use client';

import { HTMLAttributes, forwardRef, ReactNode, ElementType } from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'outlined' | 'subtle' | 'interactive';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
  as?: ElementType;
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLDivElement | HTMLAnchorElement | HTMLButtonElement>) => void;
}

export const Card = forwardRef<HTMLDivElement | HTMLAnchorElement | HTMLButtonElement, CardProps>(
  ({ className, variant = 'default', padding = 'md', hover = false, as, href, onClick, children, ...props }, ref) => {
    const variants = {
      // Default: subtle surface with hairline border
      default: 'bg-surface border border-border-subtle shadow-xs',
      // Elevated: clean white surface with refined shadow
      elevated: 'bg-surface-elevated border-none shadow-md',
      // Outlined: transparent with visible border
      outlined: 'bg-transparent border-2 border-border',
      // Subtle: minimal visual weight for content grouping
      subtle: 'bg-surface-muted border-none',
      // Interactive: for clickable cards with clear affordance
      interactive: 'bg-surface border border-border-subtle shadow-xs hover:shadow-md hover:border-primary/30 hover:-translate-y-0.5 transition-all duration-200',
    };

    const paddings = {
      none: '',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    };

    const isInteractive = !!href || !!onClick;
    const variantStyle = variants[variant];

    // Interactive variant already has hover styles built in
    const hoverStyles = hover && !isInteractive && variant !== 'interactive'
      ? 'transition-all duration-200 hover:shadow-md hover:border-border-strong'
      : isInteractive && variant !== 'interactive'
        ? 'transition-all duration-200 hover:shadow-md hover:border-primary/30 hover:-translate-y-0.5 cursor-pointer'
        : 'transition-all duration-200';

    const focusStyles = isInteractive
      ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background'
      : '';

    const Component = as || (href ? 'a' : onClick ? 'button' : 'div');

    const componentProps = {
      ref,
      className: cn(
        'rounded-xl',
        variantStyle,
        paddings[padding],
        hoverStyles,
        focusStyles,
        className
      ),
      ...(href ? { href } : onClick ? { onClick, type: 'button' } : {}),
      ...props,
    };

    return (
      <Component {...componentProps}>
        {children}
      </Component>
    );
  }
);

Card.displayName = 'Card';

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('mb-4', className)}
      {...props}
    />
  )
);

CardHeader.displayName = 'CardHeader';

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {}

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn('text-h4 font-semibold text-text', className)}
      {...props}
    />
  )
);

CardTitle.displayName = 'CardTitle';

export interface CardDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {}

export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn('mt-1 text-sm text-text-muted', className)}
      {...props}
    />
  )
);

CardDescription.displayName = 'CardDescription';

export interface CardContentProps extends HTMLAttributes<HTMLDivElement> {}

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('', className)}
      {...props}
    />
  )
);

CardContent.displayName = 'CardContent';

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('mt-4 pt-4 border-t border-border-hairline flex items-center gap-2', className)}
      {...props}
    />
  )
);

CardFooter.displayName = 'CardFooter';