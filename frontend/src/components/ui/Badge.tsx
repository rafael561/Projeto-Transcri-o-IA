import React from 'react';
import { cn } from '@/lib/utils';
import { STATUS_COLORS } from '@/lib/constants';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  status?: keyof typeof STATUS_COLORS;
  children: React.ReactNode;
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = 'default', status, children, ...props }, ref) => {
    const baseClasses = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors';
    
    // Se um status for fornecido, use as cores do STATUS_COLORS
    if (status && STATUS_COLORS[status]) {
      return (
        <div
          ref={ref}
          className={cn(baseClasses, STATUS_COLORS[status], className)}
          {...props}
        >
          {children}
        </div>
      );
    }
    
    // Caso contrário, use as variantes padrão
    const variants = {
      default: 'bg-primary-100 text-primary-800',
      secondary: 'bg-secondary-100 text-secondary-800',
      success: 'bg-green-100 text-green-800',
      warning: 'bg-yellow-100 text-yellow-800',
      error: 'bg-red-100 text-red-800',
      info: 'bg-blue-100 text-blue-800',
    };

    return (
      <div
        ref={ref}
        className={cn(baseClasses, variants[variant], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Badge.displayName = 'Badge';

export { Badge };
