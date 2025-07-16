import { useState } from 'react'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { ChecklistItem } from './ChecklistItem'
import { cn } from '../../lib/utils'

// Tutorial iframe constants
const TUTORIALS = {
  CREATE_PROVER: `<iframe src="https://app.supademo.com/embed/cmd3swy3846uoc4kj30qlfbyr?embed_v=2" loading="lazy" title="How to create a Prover" allow="clipboard-write" frameborder="0" webkitallowfullscreen="true" mozallowfullscreen="true" allowfullscreen style="width: 100%; height: 100%; aspect-ratio: 1.75;"></iframe>`,
  STAKE_TOKENS: `<iframe src="https://app.supademo.com/embed/cmd3tmmsg46znc4kjuj4zf1o8?embed_v=2" loading="lazy" title="Stake your Prove" allow="clipboard-write" frameborder="0" webkitallowfullscreen="true" mozallowfullscreen="true" allowfullscreen style="width: 100%; height: 100%; aspect-ratio: 1.75;"></iframe>`,
  DELEGATE_WALLET: `<iframe src="https://app.supademo.com/embed/cmd3ulkrs47fnc4kj2p6ivetf?embed_v=2" loading="lazy" title="Delegate Prover Signer" allow="clipboard-write" frameborder="0" webkitallowfullscreen="true" mozallowfullscreen="true" allowfullscreen style="width: 100%; height: 100%; aspect-ratio: 1.75;"></iframe>`
}

const EXTERNAL_LINKS = {
  STAKING_PORTAL: 'https://staking.sepolia.succinct.xyz'
}

export interface SuccinctSetupData {
  proverAddress: string
  privateKey: string
  completedChecklist: {
    createProver: boolean
    stakeTokens: boolean
    delegateWallet: boolean
  }
}

export interface StepSuccinctSetupProps {
  mode: 'local' | 'cloud' | 'one-click'
  data: SuccinctSetupData
  onDataChange: (data: Partial<SuccinctSetupData>) => void
  onComplete: () => void
  errors?: {
    proverAddress?: string
    privateKey?: string
  }
  canContinue?: boolean
  className?: string
}

export function StepSuccinctSetup({
  mode,
  data,
  onDataChange,
  onComplete,
  errors = {},
  canContinue = true,
  className
}: StepSuccinctSetupProps) {
  const [showPrivateKey, setShowPrivateKey] = useState(false)

  const updateChecklist = (updates: Partial<SuccinctSetupData['completedChecklist']>) => {
    onDataChange({
      completedChecklist: {
        ...data.completedChecklist,
        ...updates
      }
    })
  }

  const updateField = (field: 'proverAddress' | 'privateKey', value: string) => {
    onDataChange({ [field]: value })
  }

  const getModeSpecificTitle = () => {
    switch (mode) {
      case 'local':
        return 'Succinct Network Setup'
      case 'cloud':
        return 'Succinct Network Setup'
      case 'one-click':
      default:
        return 'Succinct Setup & Configuration'
    }
  }

  const getModeSpecificDescription = () => {
    switch (mode) {
      case 'local':
        return 'Complete these tasks on the Succinct platform to set up your prover for local deployment.'
      case 'cloud':
        return 'Complete these tasks on the Succinct platform to set up your prover for cloud deployment.'
      case 'one-click':
      default:
        return 'Complete the required tasks on the Succinct platform, then paste the credentials below. Your progress will be saved automatically in this browser.'
    }
  }

  return (
    <div className={cn('max-w-4xl mx-auto', className)}>
      <div className="p-6 rounded-none border border-border-default bg-bg-default">
        <h3 className="font-oracle text-lg font-medium text-text-primary mb-4">
          {getModeSpecificTitle()}
        </h3>
        <p className="font-viafont text-sm text-text-secondary mb-8">
          {getModeSpecificDescription()}
        </p>

        {/* Checklist Items */}
        <div className="space-y-4 mb-8">
          <ChecklistItem
            title="Create your prover"
            description="Set up your prover on Succinct network"
            isCompleted={data.completedChecklist.createProver}
            onToggle={() => updateChecklist({ createProver: !data.completedChecklist.createProver })}
            externalLink={EXTERNAL_LINKS.STAKING_PORTAL}
            externalLinkText="→ Open Succinct Staking Platform"
            tutorialTitle="How to create a Prover"
            tutorialIframe={TUTORIALS.CREATE_PROVER}
          />

          <ChecklistItem
            title="Stake 1000 testPROVE tokens"
            description="Stake tokens to activate your prover"
            isCompleted={data.completedChecklist.stakeTokens}
            onToggle={() => updateChecklist({ stakeTokens: !data.completedChecklist.stakeTokens })}
            externalLink={EXTERNAL_LINKS.STAKING_PORTAL}
            externalLinkText="→ Open Succinct Staking Platform"
            tutorialTitle="Stake your Prove"
            tutorialIframe={TUTORIALS.STAKE_TOKENS}
          />

          <ChecklistItem
            title="Delegate to a fresh wallet"
            description="Create and delegate to new wallet"
            isCompleted={data.completedChecklist.delegateWallet}
            onToggle={() => updateChecklist({ delegateWallet: !data.completedChecklist.delegateWallet })}
            externalLink={EXTERNAL_LINKS.STAKING_PORTAL}
            externalLinkText="→ Open Succinct Staking Platform"
            tutorialTitle="Delegate Prover Signer"
            tutorialIframe={TUTORIALS.DELEGATE_WALLET}
          />
        </div>

        {/* Input Fields */}
        {mode === 'one-click' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block font-viafont text-sm font-medium text-text-primary mb-2">
              Prover Address
            </label>
            <input
              type="text"
              value={data.proverAddress}
              onChange={(e) => updateField('proverAddress', e.target.value)}
              placeholder="0x..."
              className="w-full h-10 px-4 border border-border-default bg-bg-default font-viafont text-sm placeholder:text-text-subtle focus:outline-none focus:border-succinct-pink transition-colors duration-200 rounded-none"
            />
            <p className="font-viafont text-xs text-text-secondary mt-1">
              From Step 1 - prover creation
            </p>
            {errors.proverAddress && (
              <p className="font-viafont text-xs text-status-danger mt-1">{errors.proverAddress}</p>
            )}
          </div>

          <div>
            <label className="block font-viafont text-sm font-medium text-text-primary mb-2">
              Delegated Wallet Private Key
            </label>
            <div className="relative">
              <input
                type={showPrivateKey ? "text" : "password"}
                value={data.privateKey}
                onChange={(e) => updateField('privateKey', e.target.value)}
                placeholder="Private key from delegation step"
                className="w-full h-10 px-4 pr-10 border border-border-default bg-bg-default font-viafont text-sm placeholder:text-text-subtle focus:outline-none focus:border-succinct-pink transition-colors duration-200 rounded-none"
              />
              <button
                type="button"
                onClick={() => setShowPrivateKey(!showPrivateKey)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text-subtle hover:text-text-primary transition-colors duration-200"
              >
                {showPrivateKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="font-viafont text-xs text-text-secondary mt-1">
              The private key of the new wallet you are delegating to
            </p>
            {errors.privateKey && (
              <p className="font-viafont text-xs text-status-danger mt-1">{errors.privateKey}</p>
            )}
          </div>
        </div>
        )}

        {/* Continue Button */}
        <div className="flex justify-end">
          <button
            onClick={onComplete}
            disabled={!canContinue}
            className="inline-flex items-center justify-center h-10 px-6 py-2 rounded-none bg-succinct-pink text-white text-sm font-medium font-viafont transition-all duration-200 hover:bg-opacity-80 disabled:pointer-events-none disabled:opacity-50"
          >
            <span>Continue to Next Step</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </button>
        </div>
      </div>
    </div>
  )
} 