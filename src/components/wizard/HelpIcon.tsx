// Removed unused import
import { cn } from '../../lib/utils'

export interface HelpIconProps {
  onClick: () => void
  className?: string
  'aria-label'?: string
}

export function HelpIcon({ 
  onClick, 
  className,
  'aria-label': ariaLabel = 'Show tutorial'
}: HelpIconProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center w-7 h-7 bg-white border border-light-gray hover:border-primary-pink transition-colors duration-hover group',
        className
      )}
      aria-label={ariaLabel}
    >
      <span className="font-inter text-caption font-medium text-dark-gray group-hover:text-primary-pink transition-colors duration-hover">
        ?
      </span>
    </button>
  )
} 