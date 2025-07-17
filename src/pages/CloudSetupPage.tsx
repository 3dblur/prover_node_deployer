import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle, Cloud } from 'lucide-react'
import { WizardLayout } from '../components/wizard/WizardLayout'
import { StepSuccinctSetup, type SuccinctSetupData } from '../components/wizard/StepSuccinctSetup'
import { StepVastaiSetup, type VastaiSetupData } from '../components/wizard/StepVastaiSetup'
import { ChecklistItem, ConfirmationScreen } from '../components/wizard'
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
  
  const [showTerminal, setShowTerminal] = useState<string | false>(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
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
        // For cloud mode, only require checklist completion (no input fields)
        return Object.values(state.succinctData.completedChecklist).every(Boolean)
      case 2:
        // For cloud mode, only require checklist completion (no input fields)
        return Object.values(state.vastaiData.completedChecklist).every(Boolean)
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
      navigate('/?success=cloud-setup')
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

  // Show confirmation screen after completion
  if (showConfirmation) {
    return (
      <ConfirmationScreen
        type="cloud"
        onStartOver={handleStartOver}
        onContinue={handleGoToDashboard}
      />
    )
  }

  return (
    <>
      <WizardLayout
        heading="Cloud Prover Setup Guide"
        subheading="Complete the required tasks on each platform, and follow the instructions for each step to deploy your prover."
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

              {/* Optional Terminal for Prerequisites - Hidden on mobile */}
              <div className="hidden md:block">
              {!showTerminal && (
                  <div className="mb-8 p-6 border border-border-default bg-bg-subtle rounded-none">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-oracle text-base font-medium text-text-primary mb-2">
                          Prerequisites Verification (Optional)
                        </h4>
                        <p className="font-viafont text-sm text-text-secondary">
                          Verify prerequisites for cloud deployment
                        </p>
                      </div>
                  <button
                        onClick={() => setShowTerminal('requirements')}
                        className="inline-flex items-center justify-center h-10 px-6 py-2 rounded-none border border-border-default bg-bg-default text-text-primary text-sm font-medium font-viafont transition-colors duration-200 hover:bg-succinct-pink hover:text-white ml-6"
                  >
                    <Cloud className="w-4 h-4 mr-2" />
                        Run Commands
                  </button>
                    </div>
                </div>
              )}

                {showTerminal === 'requirements' && (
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
                Select a GPU instance, connect via SSH, and deploy your Succinct prover to the cloud. Each step includes commands you can copy and run.
              </p>

              {/* Enhanced Deployment Checklist with Integrated Commands */}
              <div className="space-y-6 mb-8">
                {/* Step 1: Browse and Select Instance */}
                <div className="border border-border-default bg-bg-default p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-3 flex-1">
                      <button
                        onClick={() => updateDeployment({ instanceSelection: !state.deploymentCompleted.instanceSelection })}
                        className="mt-1"
                      >
                        <div className={`w-5 h-5 border-2 rounded-sm flex items-center justify-center transition-colors duration-200 ${
                          state.deploymentCompleted.instanceSelection 
                            ? 'border-status-success bg-status-success' 
                            : 'border-border-default bg-bg-default hover:border-text-secondary'
                        }`}>
                          {state.deploymentCompleted.instanceSelection && (
                            <CheckCircle className="w-3 h-3 text-white" />
                          )}
                        </div>
                      </button>
                      <div className="flex-1">
                        <h4 className="font-viafont text-base font-medium text-text-primary mb-1">
                          Browse and select GPU instance
                        </h4>
                        <p className="font-viafont text-sm text-text-secondary mb-3">
                          Choose optimal RTX 4090/A100 instance on Vast.ai marketplace
                        </p>
                        <div className="flex items-center space-x-3">
                          <a
                            href="https://cloud.vast.ai"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center text-xs px-3 py-1 bg-succinct-pink text-white rounded-none hover:bg-opacity-80 transition-colors duration-200"
                          >
                            → Visit Vast.ai
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 2: Connect via SSH */}
                <div className="border border-border-default bg-bg-default p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-3 flex-1">
                      <button
                        onClick={() => updateDeployment({ sshConnection: !state.deploymentCompleted.sshConnection })}
                        className="mt-1"
                      >
                        <div className={`w-5 h-5 border-2 rounded-sm flex items-center justify-center transition-colors duration-200 ${
                          state.deploymentCompleted.sshConnection 
                            ? 'border-status-success bg-status-success' 
                            : 'border-border-default bg-bg-default hover:border-text-secondary'
                        }`}>
                          {state.deploymentCompleted.sshConnection && (
                            <CheckCircle className="w-3 h-3 text-white" />
                          )}
                        </div>
                      </button>
                      <div className="flex-1">
                        <h4 className="font-viafont text-base font-medium text-text-primary mb-1">
                          Connect via SSH
                        </h4>
                        <p className="font-viafont text-sm text-text-secondary mb-3">
                          Establish secure connection to your cloud instance
                        </p>
                                                 <div className="flex items-center space-x-3">
                           <button
                             onClick={async (event) => {
                               await navigator.clipboard.writeText('ssh ubuntu@<your-instance-ip>')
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
                            onClick={() => setShowTerminal(prev => prev === 'ssh' ? false : 'ssh')}
                            className="inline-flex items-center text-xs px-3 py-1 border border-border-default text-text-primary rounded-none hover:bg-bg-subtle transition-colors duration-200"
                          >
                            {showTerminal === 'ssh' ? 'Hide Commands' : 'See Commands'}
                          </button>
                        </div>
                        {showTerminal === 'ssh' && (
                          <div className="mt-4 p-4 bg-black text-green-400 font-mono text-sm rounded-none">
                            <div className="space-y-2">
                              <div>$ ssh ubuntu@&lt;your-instance-ip&gt;</div>
                              <div>$ # Replace &lt;your-instance-ip&gt; with actual IP from Vast.ai</div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 3: Deploy and Start Prover */}
                <div className="border border-border-default bg-bg-default p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-3 flex-1">
                      <button
                        onClick={() => updateDeployment({ proverDeployment: !state.deploymentCompleted.proverDeployment })}
                        className="mt-1"
                      >
                        <div className={`w-5 h-5 border-2 rounded-sm flex items-center justify-center transition-colors duration-200 ${
                          state.deploymentCompleted.proverDeployment 
                            ? 'border-status-success bg-status-success' 
                            : 'border-border-default bg-bg-default hover:border-text-secondary'
                        }`}>
                          {state.deploymentCompleted.proverDeployment && (
                            <CheckCircle className="w-3 h-3 text-white" />
                          )}
                        </div>
                      </button>
                      <div className="flex-1">
                        <h4 className="font-viafont text-base font-medium text-text-primary mb-1">
                          Deploy and start prover
                        </h4>
                        <p className="font-viafont text-sm text-text-secondary mb-3">
                          Install dependencies and start your Succinct prover service
                        </p>
                                                 <div className="flex items-center space-x-3">
                           <button
                             onClick={async (event) => {
                               await navigator.clipboard.writeText('curl -L https://github.com/succinctlabs/sp1-beta/releases/latest/download/sp1-beta-linux-amd64.tar.gz -o sp1-beta.tar.gz && tar -xzf sp1-beta.tar.gz && chmod +x sp1-beta && ./sp1-beta init && ./sp1-beta start')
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
                            onClick={() => setShowTerminal(prev => prev === 'deploy' ? false : 'deploy')}
                            className="inline-flex items-center text-xs px-3 py-1 border border-border-default text-text-primary rounded-none hover:bg-bg-subtle transition-colors duration-200"
                          >
                            {showTerminal === 'deploy' ? 'Hide Commands' : 'See Commands'}
                          </button>
                        </div>
                        {showTerminal === 'deploy' && (
                          <div className="mt-4 p-4 bg-black text-green-400 font-mono text-sm rounded-none">
                            <div className="space-y-2">
                              <div>$ curl -L https://github.com/succinctlabs/sp1-beta/releases/latest/download/sp1-beta-linux-amd64.tar.gz -o sp1-beta.tar.gz</div>
                              <div>$ tar -xzf sp1-beta.tar.gz && chmod +x sp1-beta</div>
                              <div>$ ./sp1-beta init</div>
                              <div>$ ./sp1-beta start</div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Complete Button - Moved above CLI */}
              <div className="flex justify-end mb-8">
                <button
                  onClick={() => handleStepComplete(3)}
                  disabled={!canContinueFromStep(3)}
                  className="inline-flex items-center justify-center h-10 px-6 py-2 rounded-none bg-succinct-pink text-white text-sm font-medium font-viafont transition-all duration-200 hover:bg-opacity-80 disabled:pointer-events-none disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  <span>Complete Cloud Setup</span>
                </button>
              </div>

              {/* Cloud Deployment Terminal - Hidden on mobile */}
              <div className="hidden md:block">
                <div className="mb-8 p-6 border border-border-default bg-bg-subtle rounded-none">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-oracle text-base font-medium text-text-primary mb-2">
                        Full Deployment Commands (Optional)
                      </h4>
                      <p className="font-viafont text-sm text-text-secondary">
                        Complete command reference for cloud prover deployment
                      </p>
                    </div>
                    <button
                      onClick={() => setShowTerminal(prev => prev === 'full' ? false : 'full')}
                      className="inline-flex items-center justify-center h-10 px-6 py-2 rounded-none border border-border-default bg-bg-default text-text-primary text-sm font-medium font-viafont transition-colors duration-200 hover:bg-succinct-pink hover:text-white ml-6"
                    >
                      <Cloud className="w-4 h-4 mr-2" />
                      Show All Commands
                    </button>
                  </div>
                </div>
                {showTerminal === 'full' && (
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
                )}
              </div>

              {/* Instance Configuration Summary */}
              <div className="bg-bg-subtle border border-border-default p-6 mb-10">
                <h4 className="font-oracle text-base font-medium text-text-primary mb-4">
                  Deployment Configuration
                </h4>
                <div className="space-y-2 font-viafont text-sm">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Network:</span>
                    <span className="text-text-primary">Sepolia Testnet</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Deployment Type:</span>
                    <span className="text-text-primary">Cloud Instance (Vast.ai)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Provider:</span>
                    <span className="text-text-primary">Vast.ai GPU Cloud</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </WizardLayout>
    </>
  )
} 