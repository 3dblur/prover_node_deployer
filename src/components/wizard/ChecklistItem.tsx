import { useState } from 'react'
import { ExternalLink, Check } from 'lucide-react'
import { cn } from '../../lib/utils'
import { HelpIcon } from './HelpIcon'
import { TutorialModal } from './TutorialModal'

export interface ChecklistItemProps {
  title: string
  description: string
  isCompleted: boolean
  onToggle: () => void
  externalLink?: string
  externalLinkText?: string
  tutorialTitle?: string
  tutorialIframe?: string
  className?: string
}

export function ChecklistItem({
  title,
  description,
  isCompleted,
  onToggle,
  externalLink,
  externalLinkText,
  tutorialTitle,
  tutorialIframe,
  className
}: ChecklistItemProps) {
  const [showTutorial, setShowTutorial] = useState(false)

  const handleTutorialOpen = () => {
    if (tutorialIframe) {
      setShowTutorial(true)
    }
  }

  return (
    <>
      <div className={cn(
        'border border-border-default bg-bg-default p-6',
        className
      )}>
        <div className="flex items-start space-x-4">
          {/* Checkbox */}
          <button
            onClick={onToggle}
            className={cn(
              'flex items-center justify-center w-5 h-5 border-2 mt-1 transition-colors duration-200 flex-shrink-0',
              isCompleted 
                ? 'bg-status-success border-status-success text-white'
                : 'bg-bg-default border-border-default hover:border-succinct-pink'
            )}
            aria-label={isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
          >
            {isCompleted && <Check className="w-3 h-3" />}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-6">
              <div className="flex-1 min-w-0">
                <h3 className="font-oracle text-base font-medium text-text-primary mb-2">
                  {title}
                </h3>
                <p className="font-viafont text-sm text-text-secondary mb-4">
                  {description}
                </p>
                
                {/* External Link */}
                {externalLink && (
                  <a
                    href={externalLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center font-viafont text-sm text-succinct-pink hover:text-opacity-80 transition-colors duration-200 underline break-words"
                  >
                    <span className="break-all">{externalLinkText || 'Open External Site'}</span>
                    <ExternalLink className="w-3 h-3 ml-2 flex-shrink-0" />
                  </a>
                )}
              </div>

              {/* Help Icon - Center aligned with title */}
              {tutorialIframe && (
                <div className="flex items-start pt-1">
                <HelpIcon
                  onClick={handleTutorialOpen}
                  aria-label={`Show tutorial for ${title}`}
                  className="flex-shrink-0"
                />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tutorial Modal */}
      {tutorialTitle && tutorialIframe && (
        <TutorialModal
          isOpen={showTutorial}
          onClose={() => setShowTutorial(false)}
          title={tutorialTitle}
          iframeHtml={tutorialIframe}
        />
      )}
    </>
  )
} 