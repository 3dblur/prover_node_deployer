import { Check, ExternalLink } from 'lucide-react'
import { Button } from '../common/Button'

interface ConfirmationScreenProps {
  type: 'local' | 'cloud'
  onStartOver: () => void
  onContinue?: () => void
}

export function ConfirmationScreen({ type, onStartOver, onContinue }: ConfirmationScreenProps) {
  const isLocal = type === 'local'
  
  return (
    <div className="max-w-2xl mx-auto px-8 py-12">
      {/* Success Header */}
      <div className="text-center mb-12">
        <div className="w-20 h-20 bg-status-success rounded-full flex items-center justify-center mx-auto mb-8">
          <Check className="w-10 h-10 text-white" />
        </div>
        
        <h1 className="font-oracle text-4xl font-bold text-text-primary mb-4">
          {isLocal ? 'Local Prover Setup Complete!' : 'Cloud Prover Setup Complete!'}
        </h1>
        
        <p className="font-viafont text-lg text-text-secondary max-w-md mx-auto">
          {isLocal 
            ? 'Your prover is now running locally and ready to generate proofs.'
            : 'Your cloud prover instance has been successfully deployed and configured.'
          }
        </p>
      </div>

      {/* Status Cards */}
      <div className="grid gap-6 mb-12">
        <div className="border border-border-default bg-bg-default p-6 hover:bg-bg-subtle transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-3 h-3 bg-status-success rounded-full"></div>
              <div>
                <h3 className="font-oracle text-lg font-medium text-text-primary">
                  {isLocal ? 'Local Environment' : 'Cloud Instance'}
                </h3>
                <p className="font-viafont text-sm text-text-secondary">
                  {isLocal ? 'Running on your machine' : 'Active on VastAI'}
                </p>
              </div>
            </div>
            <span className="font-viafont text-xs font-medium uppercase tracking-wide text-status-success">
              ACTIVE
            </span>
          </div>
        </div>

        <div className="border border-border-default bg-bg-default p-6 hover:bg-bg-subtle transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-3 h-3 bg-status-success rounded-full"></div>
              <div>
                <h3 className="font-oracle text-lg font-medium text-text-primary">
                  Prover Configuration
                </h3>
                <p className="font-viafont text-sm text-text-secondary">
                  All requirements verified
                </p>
              </div>
            </div>
            <span className="font-viafont text-xs font-medium uppercase tracking-wide text-status-success">
              VERIFIED
            </span>
          </div>
        </div>

        <div className="border border-border-default bg-bg-default p-6 hover:bg-bg-subtle transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-3 h-3 bg-status-success rounded-full"></div>
              <div>
                <h3 className="font-oracle text-lg font-medium text-text-primary">
                  {isLocal ? 'Local Network Connection' : 'Cloud Network Connection'}
                </h3>
                <p className="font-viafont text-sm text-text-secondary">
                  Connected to Succinct network
                </p>
              </div>
            </div>
            <span className="font-viafont text-xs font-medium uppercase tracking-wide text-status-success">
              CONNECTED
            </span>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="border border-border-default bg-bg-default p-8 mb-8">
        <h3 className="font-oracle text-xl font-bold text-text-primary mb-6">
          What's Next?
        </h3>
        
        <div className="space-y-6">
          <div className="flex items-start space-x-4">
            <div className="w-8 h-8 bg-succinct-pink text-white rounded-full flex items-center justify-center text-sm font-bold mt-1">
              1
            </div>
            <div>
              <h4 className="font-oracle text-lg font-medium text-text-primary">
                Monitor Your Prover
              </h4>
              <p className="font-viafont text-sm text-text-secondary mt-1">
                {isLocal 
                  ? 'Keep your terminal open and monitor the prover output for any issues.'
                  : 'Check your VastAI dashboard to monitor instance performance and costs.'
                }
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="w-8 h-8 bg-succinct-pink text-white rounded-full flex items-center justify-center text-sm font-bold mt-1">
              2
            </div>
            <div>
              <h4 className="font-oracle text-lg font-medium text-text-primary">
                Start Earning Rewards
              </h4>
              <p className="font-viafont text-sm text-text-secondary mt-1">
                Your prover will automatically start generating proofs and earning rewards based on network demand.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="w-8 h-8 bg-succinct-pink text-white rounded-full flex items-center justify-center text-sm font-bold mt-1">
              3
            </div>
            <div>
              <h4 className="font-oracle text-lg font-medium text-text-primary">
                Track Performance
              </h4>
              <p className="font-viafont text-sm text-text-secondary mt-1">
                Visit the main dashboard to view your prover statistics, earnings, and performance metrics.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-center space-x-4">
        <Button
          variant="secondary"
          onClick={onStartOver}
          className="px-8 py-3"
        >
          Setup Another Prover
        </Button>
        
        {onContinue && (
          <Button
            onClick={onContinue}
            className="px-8 py-3 bg-succinct-pink text-white hover:bg-opacity-80"
            rightIcon={<ExternalLink className="w-4 h-4" />}
          >
            Go to Dashboard
          </Button>
        )}
      </div>

      {/* Footer */}
      <div className="text-center mt-12 pt-8 border-t border-border-subtle">
        <p className="font-viafont text-sm text-text-subtle">
          Need help? Visit our{' '}
          <a href="#" className="text-succinct-pink hover:underline">
            documentation
          </a>{' '}
          or{' '}
          <a href="#" className="text-succinct-pink hover:underline">
            contact support
          </a>
        </p>
      </div>
    </div>
  )
} 