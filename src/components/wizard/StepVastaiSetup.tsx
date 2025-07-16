import { useState } from 'react'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { ChecklistItem } from './ChecklistItem'
import { cn } from '../../lib/utils'

// Tutorial iframe constants
const TUTORIALS = {
  ADD_BILLING: `<iframe src="https://app.supademo.com/embed/cmd40u4d74a9tc4kjdejphll5?embed_v=2" loading="lazy" title="Vast Add Billing Details" allow="clipboard-write" frameborder="0" webkitallowfullscreen="true" mozallowfullscreen="true" allowfullscreen style="width: 100%; height: 100%; aspect-ratio: 1.75;"></iframe>`,
  GENERATE_API_KEY: `<iframe src="https://app.supademo.com/embed/cmd40vceg4aazc4kj7f782ol5?embed_v=2" loading="lazy" title="Vast API key" allow="clipboard-write" frameborder="0" webkitallowfullscreen="true" mozallowfullscreen="true" allowfullscreen style="width: 100%; height: 100%; aspect-ratio: 1.75;"></iframe>`
}

const EXTERNAL_LINKS = {
  VAST_AI: 'https://cloud.vast.ai'
}

export interface VastaiSetupData {
  apiKey: string
  completedChecklist: {
    createAccount: boolean
    addBilling: boolean
    generateApiKey: boolean
  }
}

export interface StepVastaiSetupProps {
  mode: 'cloud' | 'one-click'
  data: VastaiSetupData
  onDataChange: (data: Partial<VastaiSetupData>) => void
  onComplete: () => void
  errors?: {
    apiKey?: string
  }
  canContinue?: boolean
  className?: string
}

export function StepVastaiSetup({
  mode,
  data,
  onDataChange,
  onComplete,
  errors = {},
  canContinue = true,
  className
}: StepVastaiSetupProps) {
  const [showApiKey, setShowApiKey] = useState(false)

  const updateChecklist = (updates: Partial<VastaiSetupData['completedChecklist']>) => {
    onDataChange({
      completedChecklist: {
        ...data.completedChecklist,
        ...updates
      }
    })
  }

  const updateApiKey = (value: string) => {
    onDataChange({ apiKey: value })
  }

  const getModeSpecificTitle = () => {
    switch (mode) {
      case 'cloud':
        return 'Vast.ai Account & Billing Setup'
      case 'one-click':
      default:
        return 'GPU Provider Setup'
    }
  }

  const getModeSpecificDescription = () => {
    switch (mode) {
      case 'cloud':
        return 'Set up your Vast.ai account and billing to rent GPU instances for cloud prover deployment.'
      case 'one-click':
      default:
        return 'To run your prover, you need GPU resources. Get your API key from Vast.ai.'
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
            title="Go to Vast.ai and create account"
            description="Create account on cloud.vast.ai"
            isCompleted={data.completedChecklist.createAccount}
            onToggle={() => updateChecklist({ createAccount: !data.completedChecklist.createAccount })}
            externalLink={EXTERNAL_LINKS.VAST_AI}
            externalLinkText="→ cloud.vast.ai"
          />

          <ChecklistItem
            title="Add billing method"
            description="Add credit card for GPU billing"
            isCompleted={data.completedChecklist.addBilling}
            onToggle={() => updateChecklist({ addBilling: !data.completedChecklist.addBilling })}
            externalLink={EXTERNAL_LINKS.VAST_AI}
            externalLinkText="→ cloud.vast.ai"
            tutorialTitle="Vast Add Billing Details"
            tutorialIframe={TUTORIALS.ADD_BILLING}
          />

          <ChecklistItem
            title="Generate API key"
            description="Create API key for deployment"
            isCompleted={data.completedChecklist.generateApiKey}
            onToggle={() => updateChecklist({ generateApiKey: !data.completedChecklist.generateApiKey })}
            externalLink={EXTERNAL_LINKS.VAST_AI}
            externalLinkText="→ cloud.vast.ai"
            tutorialTitle="Vast API key"
            tutorialIframe={TUTORIALS.GENERATE_API_KEY}
          />
        </div>

        {/* API Key Input - Only show for one-click mode */}
        {mode !== 'cloud' && (
        <div className="max-w-md mb-8">
          <label className="block font-viafont text-sm font-medium text-text-primary mb-2">
            Vast.ai API Key
          </label>
          <div className="relative">
            <input
              type={showApiKey ? "text" : "password"}
              value={data.apiKey}
              onChange={(e) => updateApiKey(e.target.value)}
              placeholder="Enter your Vast.ai API key"
              className="w-full h-10 px-4 pr-10 border border-border-default bg-bg-default font-viafont text-sm placeholder:text-text-subtle focus:outline-none focus:border-succinct-pink transition-colors duration-200 rounded-none"
            />
            <button
              type="button"
              onClick={() => setShowApiKey(!showApiKey)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text-subtle hover:text-text-primary transition-colors duration-200"
            >
              {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <p className="font-viafont text-xs text-text-secondary mt-1">
            From Step 3 - API key generation
          </p>
          {errors.apiKey && (
            <p className="font-viafont text-xs text-status-danger mt-1">{errors.apiKey}</p>
          )}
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