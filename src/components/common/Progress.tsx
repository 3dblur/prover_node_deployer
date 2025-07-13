import { type HTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number
  max?: number
  variant?: 'default' | 'success' | 'warning' | 'error'
  size?: 'sm' | 'md' | 'lg'
  showPercentage?: boolean
}

export function Progress({
  value,
  max = 100,
  variant = 'default',
  size = 'md',
  showPercentage = false,
  className,
  ...props
}: ProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)
  
  const baseClasses = 'w-full overflow-hidden rounded-full bg-gray-200'
  
  const sizes = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  }
  
  const variants = {
    default: 'bg-primary-600',
    success: 'bg-green-500',
    warning: 'bg-yellow-500',
    error: 'bg-red-500',
  }
  
  return (
    <div className="w-full">
      <div
        className={cn(baseClasses, sizes[size], className)}
        {...props}
      >
        <div
          className={cn(
            'h-full transition-all duration-300 ease-out',
            variants[variant]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showPercentage && (
        <div className="mt-1 text-xs text-gray-600 text-right">
          {Math.round(percentage)}%
        </div>
      )}
    </div>
  )
}

export interface StepIndicatorProps {
  steps: string[]
  currentStep: number
  variant?: 'default' | 'minimal'
}

export function StepIndicator({
  steps,
  currentStep,
  variant = 'default'
}: StepIndicatorProps) {
  if (variant === 'minimal') {
    return (
      <div className="flex items-center space-x-2">
        {steps.map((_, index) => (
          <div
            key={index}
            className={cn(
              'h-2 flex-1 rounded-full transition-colors',
              index <= currentStep
                ? 'bg-primary-600'
                : 'bg-gray-200'
            )}
          />
        ))}
      </div>
    )
  }
  
  return (
    <div className="flex justify-between">
      {steps.map((step, index) => (
        <div key={index} className="flex flex-col items-center max-w-24">
          <div className={cn(
            'flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-medium transition-colors',
            index < currentStep
              ? 'border-green-500 bg-green-500 text-white'
              : index === currentStep
              ? 'border-primary-600 bg-primary-600 text-white'
              : 'border-gray-300 bg-white text-gray-500'
          )}>
            {index < currentStep ? (
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            ) : (
              index + 1
            )}
          </div>
          <span className="mt-1 text-center text-xs text-gray-600 leading-tight">
            {step}
          </span>
        </div>
      ))}
    </div>
  )
} 