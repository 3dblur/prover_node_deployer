import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle, Monitor, Cpu } from 'lucide-react'
import { WizardLayout } from '../components/wizard/WizardLayout'
import { StepSuccinctSetup, type SuccinctSetupData } from '../components/wizard/StepSuccinctSetup'
import { ChecklistItem, ConfirmationScreen } from '../components/wizard'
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
  
  const [showTerminal, setShowTerminal] = useState<string | false>(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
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
        // For local mode, only require checklist completion (no input fields)
        return Object.values(state.succinctData.completedChecklist).every(Boolean)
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
      // Final completion - show confirmation screen
      clearStoredData()
      setShowConfirmation(true)
    }
  }

  const handleStartOver = () => {
    setShowConfirmation(false)
    setState(initialState)
  }

  const handleGoToDashboard = () => {
      navigate('/?success=local-setup')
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

  // Show confirmation screen after completion
  if (showConfirmation) {
    return (
      <ConfirmationScreen
        type="local"
        onStartOver={handleStartOver}
        onContinue={handleGoToDashboard}
      />
    )
  }

  return (
    <>
      <WizardLayout
        heading="Local Prover Setup Guide"
        subheading="Complete the required tasks, and follow the instructions for each step to deploy your prover."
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

              {/* Single Consolidated Requirements Checklist */}
              <div className="space-y-6 mb-8">
                <ChecklistItem
                  title="Local Development Requirements"
                  description="Hardware: 8+ cores, 32GB+ RAM, NVIDIA GPU with 24GB+ VRAM (optional), 50GB+ storage. Dependencies: Rust, Git, CUDA drivers (if using GPU). Network: Connection to Succinct network and external dependencies."
                  isCompleted={Object.values(state.requirementsCompleted).every(Boolean)}
                  onToggle={() => {
                    const allCompleted = Object.values(state.requirementsCompleted).every(Boolean)
                    updateRequirements({ 
                      hardwareCheck: !allCompleted, 
                      dependenciesCheck: !allCompleted, 
                      networkCheck: !allCompleted 
                    })
                  }}
                />
              </div>

              {/* Hardware Requirements Info */}
              <div className="bg-bg-subtle border border-border-default p-6 mb-10">
                <div className="flex items-center space-x-2 mb-4">
                  <Cpu className="w-5 h-5 text-text-primary" />
                  <h4 className="font-oracle text-base font-medium text-text-primary">
                    Detailed Hardware Specifications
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

              {/* Continue Button - Moved above CLI */}
              <div className="flex justify-end mb-8">
                <button
                  onClick={() => handleStepComplete(0)}
                  disabled={!canContinueFromStep(0)}
                  className="inline-flex items-center justify-center h-10 px-6 py-2 rounded-none bg-succinct-pink text-white text-sm font-medium font-viafont transition-all duration-200 hover:bg-opacity-80 disabled:pointer-events-none disabled:opacity-50"
                >
                  <span>Continue to Succinct Setup</span>
                  <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
                </button>
              </div>

              {/* Optional Terminal for Verification - Hidden on mobile */}
              <div className="hidden md:block">
              {!showTerminal && (
                  <div className="mb-8 p-6 border border-border-default bg-bg-subtle rounded-none">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-oracle text-base font-medium text-text-primary mb-2">
                          System Verification (Optional)
                        </h4>
                        <p className="font-viafont text-sm text-text-secondary">
                          Run commands to verify your system meets the requirements
                        </p>
                      </div>
                  <button
                        onClick={() => setShowTerminal('requirements')}
                        className="inline-flex items-center justify-center h-10 px-6 py-2 rounded-none border border-border-default bg-bg-default text-text-primary text-sm font-medium font-viafont transition-colors duration-200 hover:bg-succinct-pink hover:text-white ml-6"
                  >
                    <Monitor className="w-4 h-4 mr-2" />
                        Run Commands
                  </button>
                    </div>
                </div>
              )}

                {showTerminal === 'requirements' && (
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
                Download, configure, and start your Succinct prover locally. Each step includes commands you can copy and run.
              </p>

              {/* Enhanced Deployment Checklist with Integrated Commands */}
              <div className="space-y-6 mb-8">
                {/* Step 1: Download Prover */}
                <div className="border border-border-default bg-bg-default p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-3 flex-1">
                      <button
                        onClick={() => updateDeployment({ downloadProver: !state.deploymentCompleted.downloadProver })}
                        className="mt-1"
                      >
                        <div className={`w-5 h-5 border-2 rounded-sm flex items-center justify-center transition-colors duration-200 ${
                          state.deploymentCompleted.downloadProver 
                            ? 'border-status-success bg-status-success' 
                            : 'border-border-default bg-bg-default hover:border-text-secondary'
                        }`}>
                          {state.deploymentCompleted.downloadProver && (
                            <CheckCircle className="w-3 h-3 text-white" />
                          )}
                        </div>
                      </button>
                      <div className="flex-1">
                        <h4 className="font-viafont text-base font-medium text-text-primary mb-1">
                          Download prover binary
                        </h4>
                        <p className="font-viafont text-sm text-text-secondary mb-3">
                          Download the latest Succinct prover software for your platform
                        </p>
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={async (event) => {
                              await navigator.clipboard.writeText('curl -L https://github.com/succinctlabs/sp1-beta/releases/latest/download/sp1-beta-linux-amd64.tar.gz -o sp1-beta.tar.gz && tar -xzf sp1-beta.tar.gz && chmod +x sp1-beta')
                              const button = event.currentTarget
                              const originalText = button.textContent
                              button.textContent = 'Copied!'
                              setTimeout(() => {
                                button.textContent = originalText
                              }, 1000)
                            }}
                            className="inline-flex items-center text-xs px-3 py-1 bg-succinct-pink text-white rounded-none hover:bg-opacity-80 transition-all duration-200 active:scale-95"
                          >
                            Copy Command
                          </button>
                          <button
                            onClick={() => setShowTerminal(prev => prev === 'download' ? false : 'download')}
                            className="inline-flex items-center text-xs px-3 py-1 border border-border-default text-text-primary rounded-none hover:bg-bg-subtle transition-colors duration-200"
                          >
                            {showTerminal === 'download' ? 'Hide Commands' : 'See Commands'}
                          </button>
                        </div>
                        {showTerminal === 'download' && (
                          <div className="mt-4 p-4 bg-black text-green-400 font-mono text-sm rounded-none">
                            <div className="space-y-2">
                              <div>$ curl -L https://github.com/succinctlabs/sp1-beta/releases/latest/download/sp1-beta-linux-amd64.tar.gz -o sp1-beta.tar.gz</div>
                              <div>$ tar -xzf sp1-beta.tar.gz</div>
                              <div>$ chmod +x sp1-beta</div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 2: Configure Prover */}
                <div className="border border-border-default bg-bg-default p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-3 flex-1">
                      <button
                        onClick={() => updateDeployment({ configureProver: !state.deploymentCompleted.configureProver })}
                        className="mt-1"
                      >
                        <div className={`w-5 h-5 border-2 rounded-sm flex items-center justify-center transition-colors duration-200 ${
                          state.deploymentCompleted.configureProver 
                            ? 'border-status-success bg-status-success' 
                            : 'border-border-default bg-bg-default hover:border-text-secondary'
                        }`}>
                          {state.deploymentCompleted.configureProver && (
                            <CheckCircle className="w-3 h-3 text-white" />
                          )}
                        </div>
                      </button>
                      <div className="flex-1">
                        <h4 className="font-viafont text-base font-medium text-text-primary mb-1">
                          Configure prover settings
                        </h4>
                        <p className="font-viafont text-sm text-text-secondary mb-3">
                          Set up prover with your address and private key from Succinct setup
                        </p>
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={async (event) => {
                              await navigator.clipboard.writeText('./sp1-beta init')
                              const button = event.currentTarget
                              const originalText = button.textContent
                              button.textContent = 'Copied!'
                              setTimeout(() => {
                                button.textContent = originalText
                              }, 1000)
                            }}
                            className="inline-flex items-center text-xs px-3 py-1 bg-succinct-pink text-white rounded-none hover:bg-opacity-80 transition-all duration-200 active:scale-95"
                          >
                            Copy Command
                          </button>
                          <button
                            onClick={() => setShowTerminal(prev => prev === 'configure' ? false : 'configure')}
                            className="inline-flex items-center text-xs px-3 py-1 border border-border-default text-text-primary rounded-none hover:bg-bg-subtle transition-colors duration-200"
                          >
                            {showTerminal === 'configure' ? 'Hide Commands' : 'See Commands'}
                          </button>
                        </div>
                        {showTerminal === 'configure' && (
                          <div className="mt-4 p-4 bg-black text-green-400 font-mono text-sm rounded-none">
                            <div className="space-y-2">
                              <div>$ ./sp1-beta init</div>
                              <div>$ # Configure with your prover address and private key</div>
                              <div>$ # Edit ~/.sp1/config.toml with your credentials</div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 3: Start Prover */}
                <div className="border border-border-default bg-bg-default p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-3 flex-1">
                      <button
                        onClick={() => updateDeployment({ startProver: !state.deploymentCompleted.startProver })}
                        className="mt-1"
                      >
                        <div className={`w-5 h-5 border-2 rounded-sm flex items-center justify-center transition-colors duration-200 ${
                          state.deploymentCompleted.startProver 
                            ? 'border-status-success bg-status-success' 
                            : 'border-border-default bg-bg-default hover:border-text-secondary'
                        }`}>
                          {state.deploymentCompleted.startProver && (
                            <CheckCircle className="w-3 h-3 text-white" />
                          )}
                        </div>
                      </button>
                      <div className="flex-1">
                        <h4 className="font-viafont text-base font-medium text-text-primary mb-1">
                          Start prover service
                        </h4>
                        <p className="font-viafont text-sm text-text-secondary mb-3">
                          Launch the prover and verify it connects to the Succinct network
                        </p>
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={async (event) => {
                              await navigator.clipboard.writeText('./sp1-beta start')
                              const button = event.currentTarget
                              const originalText = button.textContent
                              button.textContent = 'Copied!'
                              setTimeout(() => {
                                button.textContent = originalText
                              }, 1000)
                            }}
                            className="inline-flex items-center text-xs px-3 py-1 bg-succinct-pink text-white rounded-none hover:bg-opacity-80 transition-all duration-200 active:scale-95"
                          >
                            Copy Command
                          </button>
                          <button
                            onClick={() => setShowTerminal(prev => prev === 'start' ? false : 'start')}
                            className="inline-flex items-center text-xs px-3 py-1 border border-border-default text-text-primary rounded-none hover:bg-bg-subtle transition-colors duration-200"
                          >
                            {showTerminal === 'start' ? 'Hide Commands' : 'See Commands'}
                          </button>
                        </div>
                        {showTerminal === 'start' && (
                          <div className="mt-4 p-4 bg-black text-green-400 font-mono text-sm rounded-none">
                            <div className="space-y-2">
                              <div>$ ./sp1-beta start</div>
                              <div>$ # Prover will connect to Succinct network</div>
                              <div>$ # Monitor status with: ./sp1-beta status</div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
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