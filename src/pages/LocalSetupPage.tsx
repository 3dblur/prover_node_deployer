import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle, Monitor, Cpu } from 'lucide-react'
import { WizardLayout } from '../components/wizard/WizardLayout'
import { StepSuccinctSetup, type SuccinctSetupData } from '../components/wizard/StepSuccinctSetup'
import { ChecklistItem } from '../components/wizard/ChecklistItem'
import { TerminalWindow } from '../components/terminal'
import { getCommandsForStep } from '../data/commands'

interface LocalSetupState {
  currentStep: number
  requirementsCompleted: {
    hardwareCheck: boolean
    dependenciesCheck: boolean
    networkCheck: boolean
  }
  succinctData: SuccinctSetupData
  deploymentCompleted: {
    downloadProver: boolean
    configureProver: boolean
    startProver: boolean
  }
}

const initialState: LocalSetupState = {
  currentStep: 0,
  requirementsCompleted: {
    hardwareCheck: false,
    dependenciesCheck: false,
    networkCheck: false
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
  deploymentCompleted: {
    downloadProver: false,
    configureProver: false,
    startProver: false
  }
}

export function LocalSetupPage() {
  const navigate = useNavigate()
  const [state, setState] = useState<LocalSetupState>(() => {
    const saved = localStorage.getItem('localSetupState')
    return saved ? JSON.parse(saved) : initialState
  })
  
  const [showTerminal, setShowTerminal] = useState(false)
  const [errors] = useState<Record<string, string>>({})

  // Save state to localStorage
  useEffect(() => {
    localStorage.setItem('localSetupState', JSON.stringify(state))
  }, [state])

  // Cleanup localStorage on successful completion
  const clearStoredData = () => {
    localStorage.removeItem('localSetupState')
  }

  const wizardSteps = [
    {
      id: 'requirements',
      title: 'Local Requirements',
      description: 'Check hardware and dependencies',
      status: (state.currentStep > 0 ? 'completed' : state.currentStep === 0 ? 'current' : 'pending') as 'pending' | 'current' | 'completed'
    },
    {
      id: 'succinct-setup',
      title: 'Succinct Setup',
      description: 'Create prover and stake tokens',
      status: (state.currentStep > 1 ? 'completed' : state.currentStep === 1 ? 'current' : 'pending') as 'pending' | 'current' | 'completed'
    },
    {
      id: 'local-deployment',
      title: 'Local Deployment',
      description: 'Download and run prover',
      status: (state.currentStep > 2 ? 'completed' : state.currentStep === 2 ? 'current' : 'pending') as 'pending' | 'current' | 'completed'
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
      navigate('/?success=local-setup')
    }
  }

  const updateRequirements = (updates: Partial<LocalSetupState['requirementsCompleted']>) => {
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

  const updateDeployment = (updates: Partial<LocalSetupState['deploymentCompleted']>) => {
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

        {/* Step 1: Requirements Check */}
        {state.currentStep === 0 && (
          <div className="max-w-4xl mx-auto">
            <div className="p-6 rounded-none border border-border-default bg-bg-default">
              <h3 className="font-oracle text-lg font-medium text-text-primary mb-4">
                Local Requirements & Prerequisites
              </h3>
              <p className="font-viafont text-sm text-text-secondary mb-10">
                Verify your system meets the requirements for running a Succinct prover locally. All items must be completed to proceed.
              </p>

              {/* Requirements Checklist */}
              <div className="space-y-4 mb-8">
                <ChecklistItem
                  title="Hardware requirements check"
                  description="Verify your system has sufficient CPU, RAM, and optionally GPU for proving"
                  isCompleted={state.requirementsCompleted.hardwareCheck}
                  onToggle={() => updateRequirements({ hardwareCheck: !state.requirementsCompleted.hardwareCheck })}
                />

                <ChecklistItem
                  title="Dependencies verification"
                  description="Check for required software: Rust, Git, CUDA drivers (if using GPU)"
                  isCompleted={state.requirementsCompleted.dependenciesCheck}
                  onToggle={() => updateRequirements({ dependenciesCheck: !state.requirementsCompleted.dependenciesCheck })}
                />

                <ChecklistItem
                  title="Network connectivity"
                  description="Verify connection to Succinct network and external dependencies"
                  isCompleted={state.requirementsCompleted.networkCheck}
                  onToggle={() => updateRequirements({ networkCheck: !state.requirementsCompleted.networkCheck })}
                />
              </div>

              {/* Hardware Requirements Info */}
              <div className="bg-bg-subtle border border-border-default p-6 mb-10">
                <div className="flex items-center space-x-2 mb-4">
                  <Cpu className="w-5 h-5 text-text-primary" />
                  <h4 className="font-oracle text-base font-medium text-text-primary">
                    Recommended Hardware
                  </h4>
                </div>
                <div className="space-y-2 font-viafont text-sm text-text-secondary">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <strong className="text-text-primary">CPU:</strong> 8+ cores, x86_64 with AVX2
                    </div>
                    <div>
                      <strong className="text-text-primary">RAM:</strong> 32GB+ (16GB minimum)
                    </div>
                    <div>
                      <strong className="text-text-primary">GPU:</strong> NVIDIA with 24GB+ VRAM (optional but recommended)
                    </div>
                    <div>
                      <strong className="text-text-primary">Storage:</strong> 50GB+ free space
                    </div>
                  </div>
                </div>
              </div>

              {/* Optional Terminal for Verification */}
              {!showTerminal && (
                <div className="mb-8">
                  <button
                    onClick={() => setShowTerminal(true)}
                    className="inline-flex items-center justify-center h-10 px-4 py-2 rounded-none border border-border-default bg-bg-default text-text-primary text-sm font-medium font-viafont transition-colors duration-200 hover:bg-bg-subtle"
                  >
                    <Monitor className="w-4 h-4 mr-2" />
                    Run System Verification Commands
                  </button>
                </div>
              )}

              {showTerminal && (
                <div className="mb-8 border border-border-default overflow-hidden">
                  <TerminalWindow
                    stepId="local-requirements-check"
                    title="System Verification"
                    description="Run these commands to verify your system meets the requirements"
                    commands={getCommandsForStep('local-requirements-check')}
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
            mode="local"
            data={state.succinctData}
            onDataChange={updateSuccinctData}
            onComplete={() => handleStepComplete(1)}
            errors={errors}
            canContinue={canContinueFromStep(1)}
          />
        )}

        {/* Step 3: Local Deployment */}
        {state.currentStep === 2 && (
          <div className="max-w-4xl mx-auto">
            <div className="p-6 rounded-none border border-border-default bg-bg-default">
              <h3 className="font-oracle text-lg font-medium text-text-primary mb-4">
                Local Prover Deployment
              </h3>
              <p className="font-viafont text-sm text-text-secondary mb-10">
                Download, configure, and start your Succinct prover locally using the credentials from the previous step.
              </p>

              {/* Deployment Checklist */}
              <div className="space-y-4 mb-8">
                <ChecklistItem
                  title="Download prover binary"
                  description="Download the latest Succinct prover software for your platform"
                  isCompleted={state.deploymentCompleted.downloadProver}
                  onToggle={() => updateDeployment({ downloadProver: !state.deploymentCompleted.downloadProver })}
                />

                <ChecklistItem
                  title="Configure prover settings"
                  description="Set up prover with your address and private key from Succinct setup"
                  isCompleted={state.deploymentCompleted.configureProver}
                  onToggle={() => updateDeployment({ configureProver: !state.deploymentCompleted.configureProver })}
                />

                <ChecklistItem
                  title="Start prover service"
                  description="Launch the prover and verify it connects to the Succinct network"
                  isCompleted={state.deploymentCompleted.startProver}
                  onToggle={() => updateDeployment({ startProver: !state.deploymentCompleted.startProver })}
                />
              </div>

              {/* Deployment Terminal */}
              <div className="mb-8 border border-border-default overflow-hidden">
                <TerminalWindow
                  stepId="local-setup-run-prover"
                  title="Local Prover Deployment"
                  description="Follow these commands to deploy your prover locally"
                  commands={getCommandsForStep('local-setup-run-prover')}
                  autoExecute={false}
                  onComplete={() => {/* Optional completion handler */}}
                />
              </div>

              {/* Configuration Info */}
              <div className="bg-bg-subtle border border-border-default p-6 mb-10">
                <h4 className="font-oracle text-base font-medium text-text-primary mb-4">
                  Your Configuration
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
                    <span className="text-text-primary">Local Machine</span>
                  </div>
                </div>
              </div>

              {/* Complete Button */}
              <div className="flex justify-end">
                <button
                  onClick={() => handleStepComplete(2)}
                  disabled={!canContinueFromStep(2)}
                  className="inline-flex items-center justify-center h-10 px-6 py-2 rounded-none bg-succinct-pink text-white text-sm font-medium font-viafont transition-all duration-200 hover:bg-opacity-80 disabled:pointer-events-none disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  <span>Complete Local Setup</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </WizardLayout>
    </>
  )
} 