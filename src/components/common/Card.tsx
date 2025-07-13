import { type ReactNode, type HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  variant?: 'default' | 'outlined' | 'elevated' | 'interactive'
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

export function Card({
  children,
  variant = 'default',
  padding = 'md',
  className,
  ...props
}: CardProps) {
  // Exact Succinct card specifications - zero border radius
  const baseClasses = 'bg-white'
  
  const variants = {
    // Standard card with light gray border
    default: 'border border-light-gray',
    
    // Emphasized border
    outlined: 'border-2 border-light-gray',
    
    // Card with shadow (exact Succinct shadow)
    elevated: 'border border-light-gray shadow-card',
    
    // Interactive card with hover effects
    interactive: 'border border-light-gray hover:shadow-card transition-shadow cursor-pointer',
  }
  
  // Exact padding specifications (1.5rem = 24px default)
  const paddings = {
    none: 'p-0',
    sm: 'p-sm', // 16px
    md: 'p-md', // 24px (1.5rem exact specification)
    lg: 'p-lg', // 32px
  }
  
  return (
    <div
      className={cn(
        baseClasses,
        variants[variant],
        paddings[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex flex-col space-y-1.5 pb-4', className)}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardTitle({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn('font-oracle text-heading-sub text-black', className)}
      {...props}
    >
      {children}
    </h3>
  )
}

export function CardDescription({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn('font-viafont text-body text-dark-gray', className)}
      {...props}
    >
      {children}
    </p>
  )
}

export function CardContent({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('', className)} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex items-center pt-4', className)}
      {...props}
    >
      {children}
    </div>
  )
} 