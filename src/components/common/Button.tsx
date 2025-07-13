import { type ReactNode, type ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'destructive'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className,
  disabled,
  ...props
}: ButtonProps) {
  // Base classes - zero border radius, exact font family
  const baseClasses = 'inline-flex items-center justify-center font-viafont font-normal transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-pink focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50'
  
  // Exact Succinct button variants
  const variants = {
    // Primary Button: #FE11C5 background, white text, hover opacity 0.8
    primary: 'bg-primary-pink !text-white hover:opacity-80 active:opacity-75',
    
    // Secondary Button: pink background, white text, hover darkens background
    secondary: 'bg-primary-pink !text-white border border-primary-pink hover:opacity-80 active:opacity-75',
    
    // Ghost button for utility
    ghost: 'text-dark-gray hover:bg-light-gray/20 active:bg-light-gray/30',
    
    // Outline variant  
    outline: 'border border-light-gray text-dark-gray hover:bg-light-gray/10 active:bg-light-gray/20',
    
    // Destructive for errors
    destructive: 'bg-error-red text-white hover:opacity-80 active:opacity-75',
  }
  
  // Exact padding specifications
  const sizes = {
    sm: 'h-8 px-md text-caption', // Smaller size
    md: 'px-md py-3 text-body', // 0.75rem 1.5rem = 12px 24px  
    lg: 'px-xl py-4 text-body', // Larger for prominent actions
  }
  
  return (
    <button
      className={cn(
        baseClasses,
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <div className="mr-2 h-4 w-4 animate-spin border-2 border-current border-t-transparent" />
      ) : leftIcon ? (
        <span className="mr-2">{leftIcon}</span>
      ) : null}
      
      {children}
      
      {rightIcon && !isLoading && (
        <span className="ml-2">{rightIcon}</span>
      )}
    </button>
  )
} 