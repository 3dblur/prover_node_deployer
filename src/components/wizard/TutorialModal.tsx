import { useEffect } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface TutorialModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  iframeHtml: string
  className?: string
}

export function TutorialModal({
  isOpen,
  onClose,
  title,
  iframeHtml,
  className
}: TutorialModalProps) {
  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-md">
        <div className={cn(
          'bg-white shadow-card max-w-4xl w-full max-h-[95vh] md:max-h-[90vh] overflow-hidden',
          className
        )}>
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-light-gray">
            
            <h3 className="font-inter text-heading-sub text-black pr-md">
              {title}
            </h3>
            <button
              onClick={onClose}
              className="p-xs hover:bg-bg-subtle transition-colors duration-hover flex-shrink-0"
              aria-label="Close tutorial"
            >
              <X className="w-5 h-5 text-dark-gray" />
            </button>
          </div>

          {/* Iframe Content */}
          <div className="p-8 overflow-auto max-h-[calc(95vh-80px)] md:max-h-[calc(90vh-80px)]">
            <div 
              className="w-full"
              style={{ 
                position: 'relative', 
                boxSizing: 'content-box', 
                maxHeight: '80vh', 
                aspectRatio: '1.7520278099652375',
                padding: '0'
              }}
              dangerouslySetInnerHTML={{ __html: iframeHtml }}
            />
          </div>
        </div>
      </div>
    </>
  )
} 