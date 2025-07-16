import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle, Cloud } from 'lucide-react'
import { WizardLayout } from '../components/wizard/WizardLayout'
import { StepSuccinctSetup, type SuccinctSetupData } from '../components/wizard/StepSuccinctSetup'
import { StepVastaiSetup, type VastaiSetupData } from '../components/wizard/StepVastaiSetup'
import { ChecklistItem } from '../components/wizard/ChecklistItem'
import { TerminalWindow } from '../components/terminal'
import { getCommandsForStep } from '../data/commands'

interface CloudSetupState {
  currentStep: number
  requirementsCompleted: {
    walletCheck: boolean
    sshCheck: boolean
    billingPrep: boolean
  }
  succinctData: SuccinctSetupData
  vastaiData: VastaiSetupData
  deploymentCompleted: {
    instanceSelection: boolean
    sshConnection: boolean
    proverDeployment: boolean
  }
}

const initialState: CloudSetupState = {
  currentStep: 0,
  requirementsCompleted: {
    walletCheck: false,
    sshCheck: false,
    billingPrep: false
  },
  succinctData: {
    proverAddress: '',
    privateKey: '',
    completedChecklist: {
      createProver: false,
      stakeTokens: false,
      delegateWallet: false
    }
  },
  vastaiData: {
    apiKey: '',
    completedChecklist: {
      createAccount: false,
      addBilling: false,
      generateApiKey: false
    }
  },
  deploymentCompleted: {
    instanceSelection: false,
    sshConnection: false,
    proverDeployment: false
  }
}

export function CloudSetupPage() {
  const navigate = useNavigate()
  const [state, setState] = useState<CloudSetupState>(() => {
    const saved = localStorage.getItem('cloudSetupState')
    return saved ? JSON.parse(saved) : initialState
  })
  
  const [showTerminal, setShowTerminal] = useState(false)
  const [errors] = useState<Record<string, string>>({})

  // Save state to localStorage
  useEffect(() => {
    localStorage.setItem('cloudSetupState', JSON.stringify(state))
  }, [state])

  // Cleanup localStorage on successful completion
  const clearStoredData = () => {
    localStorage.removeItem('cloudSetupState')
  }

  const wizardSteps = [
    {
      id: 'requirements',
      title: 'Cloud Prerequisites',
      description: 'Check requirements for cloud deployment',
      status: (state.currentStep > 0 ? 'completed' : state.currentStep === 0 ? 'current' : 'pending') as 'pending' | 'current' | 'completed'
    },
    {
      id: 'succinct-setup',
      title: 'Succinct Setup',
      description: 'Create prover and stake tokens',
      status: (state.currentStep > 1 ? 'completed' : state.currentStep === 1 ? 'current' : 'pending') as 'pending' | 'current' | 'completed'
    },
    {
      id: 'vastai-setup',
      title: 'Vast.ai Setup',
      description: 'Account setup and API key',
      status: (state.currentStep > 2 ? 'completed' : state.currentStep === 2 ? 'current' : 'pending') as 'pending' | 'current' | 'completed'
    },
    {
      id: 'cloud-deployment',
      title: 'Cloud Deployment',
      description: 'Deploy prover to cloud instance',
      status: (state.currentStep > 3 ? 'completed' : state.currentStep === 3 ? 'current' : 'pending') as 'pending' | 'current' | 'completed'
    }
  ]

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 0:
        return Object.values(state.requirementsCompleted).every(Boolean)
      case 1:
        return Object.values(state.succinctData.completedChecklist).every(Boolean) &&
               state.succinctData.proverAddress.length > 0 &&
               state.succinctData.privateKey.length > 0
      case 2:
        return Object.values(state.vastaiData.completedChecklist).every(Boolean) &&
               state.vastaiData.apiKey.length > 0
      case 3:
        return Object.values(state.deploymentCompleted).every(Boolean)
      default:
        return false
    }
  }

  const handleStepComplete = (step: number) => {
    if (step < wizardSteps.length - 1) {
      setState(prev => ({ ...prev, currentStep: step + 1 }))
    } else {
      // Final completion
      clearStoredData()
      navigate('/?success=cloud-setup')
    }
  }

  const updateRequirements = (updates: Partial<CloudSetupState['requirementsCompleted']>) => {
    setState(prev => ({
      ...prev,
      requirementsCompleted: { ...prev.requirementsCompleted, ...updates }
    }))
  }

  const updateSuccinctData = (updates: Partial<SuccinctSetupData>) => {
    setState(prev => ({
      ...prev,
      succinctData: { ...prev.succinctData, ...updates }
    }))
  }

  const updateVastaiData = (updates: Partial<VastaiSetupData>) => {
    setState(prev => ({
      ...prev,
      vastaiData: { ...prev.vastaiData, ...updates }
    }))
  }

  const updateDeployment = (updates: Partial<CloudSetupState['deploymentCompleted']>) => {
    setState(prev => ({
      ...prev,
      deploymentCompleted: { ...prev.deploymentCompleted, ...updates }
    }))
  }

  const canContinueFromStep = (step: number) => validateStep(step)

  return (
    <>
      <WizardLayout
        steps={wizardSteps}
        currentStepIndex={state.currentStep}
      >
        {/* Back Button */}
        <div className="flex items-center mb-8">
          <button 
            onClick={() => navigate('/')}
            className="inline-flex items-center text-text-secondary hover:text-text-primary transition-colors duration-200"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span className="font-viafont text-sm">Back to Home</span>
          </button>
        </div>

        {/* Step 1: Cloud Prerequisites */}
        {state.currentStep === 0 && (
          <div className="max-w-4xl mx-auto">
            <div className="p-6 rounded-none border border-border-default bg-bg-default">
              <h3 className="font-oracle text-lg font-medium text-text-primary mb-4">
                Cloud Prerequisites & Requirements
              </h3>
              <p className="font-viafont text-sm text-text-secondary mb-10">
                Verify you have everything needed for cloud deployment. This includes wallet setup, SSH access, and billing preparation.
              </p>

              {/* Prerequisites Checklist */}
              <div className="space-y-4 mb-8">
                <ChecklistItem
                  title="Wallet and testPROVE tokens"
                  description="MetaMask or compatible wallet with 1000+ testPROVE tokens"
                  isCompleted={state.requirementsCompleted.walletCheck}
                  onToggle={() => updateRequirements({ walletCheck: !state.requirementsCompleted.walletCheck })}
                />

                <ChecklistItem
                  title="SSH client available"
                  description="Terminal (macOS/Linux) or PuTTY (Windows) for cloud instance access"
                  isCompleted={state.requirementsCompleted.sshCheck}
                  onToggle={() => updateRequirements({ sshCheck: !state.requirementsCompleted.sshCheck })}
                />

                <ChecklistItem
                  title="Credit card for cloud billing"
                  description="Payment method ready for Vast.ai GPU instance rental"
                  isCompleted={state.requirementsCompleted.billingPrep}
                  onToggle={() => updateRequirements({ billingPrep: !state.requirementsCompleted.billingPrep })}
                />
              </div>

              {/* Cloud Info */}
              <div className="bg-bg-subtle border border-border-default p-6 mb-10">
                <div className="flex items-center space-x-2 mb-4">
                  <Cloud className="w-5 h-5 text-text-primary" />
                  <h4 className="font-oracle text-base font-medium text-text-primary">
                    Cloud Setup Benefits
                  </h4>
                </div>
                <div className="space-y-2 font-viafont text-sm text-text-secondary">
                  <div>• <strong className="text-text-primary">No local hardware required:</strong> Rent powerful GPUs on-demand</div>
                  <div>• <strong className="text-text-primary">Flexible scaling:</strong> Choose from various GPU types and configurations</div>
                  <div>• <strong className="text-text-primary">Pay-per-use:</strong> Only pay for the time your prover is running</div>
                  <div>• <strong className="text-text-primary">24/7 operation:</strong> Keep your prover running without local machine uptime</div>
                </div>
              </div>

              {/* Optional Terminal for Prerequisites */}
              {!showTerminal && (
                <div className="mb-8">
                  <button
                    onClick={() => setShowTerminal(true)}
                    className="inline-flex items-center justify-center h-10 px-4 py-2 rounded-none border border-border-default bg-bg-default text-text-primary text-sm font-medium font-viafont transition-colors duration-200 hover:bg-bg-subtle"
                  >
                    <Cloud className="w-4 h-4 mr-2" />
                    Run Prerequisites Verification
                  </button>
                </div>
              )}

              {showTerminal && (
                <div className="mb-8 border border-border-default overflow-hidden">
                  <TerminalWindow
                    stepId="cloud-requirements-check"
                    title="Cloud Prerequisites Check"
                    description="Verify prerequisites for cloud deployment"
                    commands={getCommandsForStep('cloud-requirements-check')}
                    autoExecute={false}
                    onComplete={() => setShowTerminal(false)}
                  />
                </div>
              )}

              {/* Continue Button */}
              <div className="flex justify-end">
                <button
                  onClick={() => handleStepComplete(0)}
                  disabled={!canContinueFromStep(0)}
                  className="inline-flex items-center justify-center h-10 px-6 py-2 rounded-none bg-succinct-pink text-white text-sm font-medium font-viafont transition-all duration-200 hover:bg-opacity-80 disabled:pointer-events-none disabled:opacity-50"
                >
                  <span>Continue to Succinct Setup</span>
                  <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Succinct Setup */}
        {state.currentStep === 1 && (
          <StepSuccinctSetup
            mode="cloud"
            data={state.succinctData}
            onDataChange={updateSuccinctData}
            onComplete={() => handleStepComplete(1)}
            errors={errors}
            canContinue={canContinueFromStep(1)}
          />
        )}

        {/* Step 3: Vast.ai Setup */}
        {state.currentStep === 2 && (
          <StepVastaiSetup
            mode="cloud"
            data={state.vastaiData}
            onDataChange={updateVastaiData}
            onComplete={() => handleStepComplete(2)}
            errors={errors}
            canContinue={canContinueFromStep(2)}
          />
        )}

        {/* Step 4: Cloud Deployment */}
        {state.currentStep === 3 && (
          <div className="max-w-4xl mx-auto">
            <div className="p-6 rounded-none border border-border-default bg-bg-default">
              <h3 className="font-oracle text-lg font-medium text-text-primary mb-4">
                Cloud Instance & Deployment
              </h3>
              <p className="font-viafont text-sm text-text-secondary mb-10">
                Select a GPU instance, connect via SSH, and deploy your Succinct prover to the cloud.
              </p>

              {/* Deployment Checklist */}
              <div className="space-y-4 mb-8">
                <ChecklistItem
                  title="Browse and select GPU instance"
                  description="Choose optimal RTX 4090/A100 instance on Vast.ai marketplace"
                  isCompleted={state.deploymentCompleted.instanceSelection}
                  onToggle={() => updateDeployment({ instanceSelection: !state.deploymentCompleted.instanceSelection })}
                />

                <ChecklistItem
                  title="Connect via SSH"
                  description="Establish secure connection to your cloud instance"
                  isCompleted={state.deploymentCompleted.sshConnection}
                  onToggle={() => updateDeployment({ sshConnection: !state.deploymentCompleted.sshConnection })}
                />

                <ChecklistItem
                  title="Deploy and start prover"
                  description="Install dependencies and start your Succinct prover service"
                  isCompleted={state.deploymentCompleted.proverDeployment}
                  onToggle={() => updateDeployment({ proverDeployment: !state.deploymentCompleted.proverDeployment })}
                />
              </div>

              {/* Cloud Deployment Terminal */}
              <div className="mb-8 border border-border-default overflow-hidden">
                <TerminalWindow
                  stepId="cloud-setup-prover"
                  title="Cloud Prover Deployment"
                  description="Follow these commands to deploy your prover to the cloud instance"
                  commands={getCommandsForStep('cloud-setup-prover')}
                  autoExecute={false}
                  onComplete={() => {/* Optional completion handler */}}
                />
              </div>

              {/* Instance Configuration Summary */}
              <div className="bg-bg-subtle border border-border-default p-6 mb-10">
                <h4 className="font-oracle text-base font-medium text-text-primary mb-4">
                  Deployment Configuration
                </h4>
                <div className="space-y-2 font-viafont text-sm">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Prover Address:</span>
                    <span className="text-text-primary font-mono">
                      {state.succinctData.proverAddress ? 
                        `${state.succinctData.proverAddress.slice(0, 10)}...${state.succinctData.proverAddress.slice(-8)}` :
                        'Not set'
                      }
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Network:</span>
                    <span className="text-text-primary">Sepolia Testnet</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Deployment Type:</span>
                    <span className="text-text-primary">Cloud Instance (Vast.ai)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">API Key:</span>
                    <span className="text-text-primary">
                      {state.vastaiData.apiKey ? '••••••••' : 'Not set'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Complete Button */}
              <div className="flex justify-end">
                <button
                  onClick={() => handleStepComplete(3)}
                  disabled={!canContinueFromStep(3)}
                  className="inline-flex items-center justify-center h-10 px-6 py-2 rounded-none bg-succinct-pink text-white text-sm font-medium font-viafont transition-all duration-200 hover:bg-opacity-80 disabled:pointer-events-none disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  <span>Complete Cloud Setup</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </WizardLayout>
    </>
  )
} 