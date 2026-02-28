import React from 'react';
import { cn } from '../../lib/utils';

export function Badge({ children, variant = 'default', className }: { children: React.ReactNode, variant?: 'default' | 'success' | 'warning' | 'danger' | 'neutral' | 'info', className?: string }) {
  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
      {
        'bg-[var(--color-spa-sand)] text-[var(--color-spa-olive)]': variant === 'default',
        'bg-green-100 text-green-800': variant === 'success',
        'bg-yellow-100 text-yellow-800': variant === 'warning',
        'bg-red-100 text-red-800': variant === 'danger',
        'bg-gray-100 text-gray-800': variant === 'neutral',
        'bg-blue-100 text-blue-800': variant === 'info',
      },
      className
    )}>
      {children}
    </span>
  );
}
