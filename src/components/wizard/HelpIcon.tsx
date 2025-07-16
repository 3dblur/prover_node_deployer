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
        'inline-flex items-center justify-center w-8 h-8 bg-white border-2 border-succinct-pink hover:bg-succinct-pink transition-all duration-200 group rounded-none self-center',
        className
      )}
      aria-label={ariaLabel}
    >
      <span className="font-inter text-base font-semibold text-succinct-pink group-hover:text-white transition-colors duration-200">
        ?
      </span>
    </button>
  )
} 