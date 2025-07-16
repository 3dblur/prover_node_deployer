import { type ReactNode } from 'react'
import { cn } from '../../utils/cn'

export interface WizardStep {
  id: string
  title: string
  description: string
  status: 'pending' | 'current' | 'completed'
}

interface WizardLayoutProps {
  children: ReactNode
  steps: WizardStep[]
  currentStepIndex: number
  className?: string
}

export function WizardLayout({
  children,
  steps,
  // currentStepIndex,
  className
}: WizardLayoutProps) {
  return (
    <div className={cn('min-h-screen bg-bg-default', className)}>
      {/* Container with proper 1400px max-width and spacing */}
      <div className="w-full px-4" style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div className="py-8">
          {/* Header Section */}
          <div className="mb-12">
            <div className="text-center mb-12">
              <h1 className="font-oracle text-3xl font-bold text-text-primary mb-6">
                Prover Deployment Setup
              </h1>
              <p className="font-viafont text-base text-text-secondary max-w-2xl mx-auto">
                Complete the required tasks on each platform, then provide your credentials for one-click deployment.
              </p>
            </div>

            {/* Desktop Step Progress Indicator */}
            <div className="hidden md:flex items-center justify-center space-x-8 mb-12">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  {/* Step Circle */}
                  <div className="flex items-center">
                    <div className={cn(
                      'flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors duration-200',
                      step.status === 'completed' 
                        ? 'bg-status-success border-status-success text-white' 
                        : step.status === 'current'
                        ? 'bg-succinct-pink border-succinct-pink text-white'
                        : 'bg-bg-default border-border-default text-text-secondary'
                    )}>
                      {step.status === 'completed' ? (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <span className="font-viafont text-sm font-medium">{index + 1}</span>
                      )}
                    </div>
                    
                    {/* Step Info */}
                    <div className="ml-4">
                      <div className={cn(
                        'font-viafont text-sm font-medium',
                        step.status === 'current' ? 'text-text-primary' : 'text-text-secondary'
                      )}>
                        {step.title}
                      </div>
                      <div className="font-viafont text-xs text-text-subtle">
                        {step.description}
                      </div>
                    </div>
                  </div>

                  {/* Connector Line */}
                  {index < steps.length - 1 && (
                    <div className="flex-1 h-px bg-border-subtle mx-6 min-w-[60px]"></div>
                  )}
                </div>
              ))}
            </div>

            {/* Mobile Step Progress */}
            <div className="md:hidden flex items-center justify-between mb-8">
              {steps.map((step, index) => (
                <div key={step.id} className="flex flex-col items-center flex-1">
                  <div className={cn(
                    'flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors duration-200 mb-2',
                    step.status === 'completed' 
                      ? 'bg-status-success border-status-success text-white' 
                      : step.status === 'current'
                      ? 'bg-succinct-pink border-succinct-pink text-white'
                      : 'bg-bg-default border-border-default text-text-secondary'
                  )}>
                    {step.status === 'completed' ? (
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <span className="font-viafont text-xs font-medium">{index + 1}</span>
                    )}
                  </div>
                  <div className="text-center">
                    <div className={cn(
                      'font-viafont text-xs',
                      step.status === 'current' ? 'text-text-primary font-medium' : 'text-text-secondary'
                    )}>
                      {step.title}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <div className="w-full">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
} 