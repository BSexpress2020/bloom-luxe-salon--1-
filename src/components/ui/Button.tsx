import React from 'react';
import { cn } from '../../lib/utils';

export function Button({ className, variant = 'primary', size = 'md', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost', size?: 'sm' | 'md' | 'lg' }) {
  return (
    <button 
      className={cn(
        "inline-flex items-center justify-center rounded-full font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
        {
          'bg-[var(--color-spa-olive)] text-white hover:bg-[var(--color-spa-olive-light)] focus:ring-[var(--color-spa-olive)]': variant === 'primary',
          'bg-[var(--color-spa-sand)] text-[var(--color-spa-olive)] hover:bg-[#c9c1b3] focus:ring-[var(--color-spa-sand)]': variant === 'secondary',
          'border border-[var(--color-spa-olive)] text-[var(--color-spa-olive)] hover:bg-[var(--color-spa-olive)] hover:text-white': variant === 'outline',
          'hover:bg-black/5 text-gray-700': variant === 'ghost',
          'h-8 px-3 text-xs': size === 'sm',
          'h-10 px-4 py-2': size === 'md',
          'h-12 px-8 text-lg': size === 'lg',
        },
        className
      )}
      {...props}
    />
  );
}
