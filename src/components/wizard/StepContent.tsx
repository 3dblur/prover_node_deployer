import React, { useState } from 'react'
import { TerminalWindow } from '../terminal'
import { Button, Card } from '../common'
import { useSimulatorStore } from '../../store/simulatorStore'
import { useGamificationStore, XP_REWARDS } from '../../store/gamificationStore'
import { getCommandsForStep, type CommandStep } from '../../data/commands'
import { ArrowRight, Check, Play, Terminal, Zap, Copy, Cloud, Monitor, Server, ExternalLink } from 'lucide-react'

export interface StepContentProps {
  stepId: string
}

export function StepContent({ stepId }: StepContentProps) {
  const { 
    getCurrentStep, 
    completeStep, 
    isExpertMode
  } = useSimulatorStore()
  
  const { addXP } = useGamificationStore()
  const [showTerminal, setShowTerminal] = useState(false)
  const [activeTab, setActiveTab] = useState<'frontend' | 'cli'>('frontend')
  
  const currentStep = getCurrentStep()
  
  if (!currentStep) {
    return (
      <div className="flex items-center justify-center py-lg">
        <div className="text-center">
          <h3 className="font-oracle text-heading-sub text-black mb-sm">Step not found</h3>
          <p className="font-viafont text-body text-dark-gray">Please return to the previous step.</p>
        </div>
      </div>
    )
  }

  const handleCompleteStep = () => {
    completeStep(stepId)
    addXP(XP_REWARDS.STEP_COMPLETE, `Completed: ${currentStep.title}`)
  }

  const getStepContent = () => {
    // LOCAL MODE STEPS
    if (currentStep.id === 'local-requirements-check') {
      return (
        <div className="space-y-sm">
          <div className="bg-white border border-light-gray p-md">
            <h3 className="font-oracle text-heading-sub text-black mb-sm">
              {currentStep.title}
            </h3>
            <p className="font-viafont text-body text-dark-gray mb-sm">
              {currentStep.description}
            </p>
            
            {isExpertMode && (
              <div className="bg-white border border-primary-pink p-sm mb-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-primary-pink animate-pulse"></div>
                  <span className="font-viafont text-caption text-primary-pink font-medium">Live Mode Active</span>
                </div>
                <p className="font-viafont text-caption text-dark-gray mt-1">Use these commands to verify your system meets the requirements</p>
              </div>
            )}

            <div className="space-y-xs">
              <h4 className="font-oracle text-body font-medium text-black mb-xs">
                Optional: System Verification Commands
              </h4>
              {getCommandsForStep(stepId as CommandStep).slice(0, 3).map((cmd, index) => (
                <div key={index} className="flex items-center justify-between p-xs bg-gray-50 border border-light-gray">
                  <code className="font-mono text-caption text-black flex-1 mr-xs">{cmd.command}</code>
                  <button
                    onClick={() => navigator.clipboard.writeText(cmd.command)}
                    className="flex items-center space-x-1 px-xs py-1 text-dark-gray hover:text-primary-pink transition-colors"
                    title="Copy command"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            {showTerminal && (
              <div className="mt-sm border border-light-gray overflow-hidden">
                <TerminalWindow
                  stepId={stepId}
                  title="Hardware Verification"
                  description="Run these commands to check if your system meets the requirements"
                  commands={getCommandsForStep(stepId as CommandStep)}
                  autoExecute={false}
                  onComplete={() => setShowTerminal(false)}
                />
              </div>
            )}
          </div>

          <Card className="p-md">
            <div className="flex items-center space-x-2 mb-sm">
              <Monitor className="w-4 h-4 text-warning-yellow" />
              <span className="font-oracle text-body font-medium text-black">Local Requirements</span>
            </div>
            <div className="font-viafont text-caption text-dark-gray">
              {getStepLearningContent(stepId)}
            </div>
          </Card>

          <div className="flex items-center justify-between pt-sm">
            <div className="flex items-center space-x-2">
              {!showTerminal && (
                <Button 
                  variant="secondary" 
                  size="sm"
                  onClick={() => setShowTerminal(true)}
                >
                  Test Hardware
                  <Play className="ml-2 w-4 h-4" />
                </Button>
              )}
              {currentStep.isCompleted && (
                <div className="flex items-center space-x-2 text-success-green">
                  <Check className="w-4 h-4" />
                  <span className="font-viafont text-caption font-medium">Requirements Verified!</span>
                </div>
              )}
            </div>
            
            <Button
              onClick={handleCompleteStep}
              disabled={currentStep.isCompleted}
            >
              {currentStep.isCompleted ? 'Requirements Verified' : 'I Have Everything Ready'}
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      )
    }

    if (currentStep.id === 'local-create-stake-prover') {
      return (
        <div className="space-y-sm">
          <div className="bg-white border border-light-gray p-md">
            <h3 className="font-oracle text-heading-sub text-black mb-sm">
              {currentStep.title}
            </h3>
            <p className="font-viafont text-body text-dark-gray mb-sm">
              {currentStep.description}
            </p>

            <div className="mt-sm">
              <div className="flex border-b border-light-gray">
                <button
                  onClick={() => setActiveTab('frontend')}
                  className={`px-4 py-2 font-medium text-sm transition-colors ${
                    activeTab === 'frontend'
                      ? 'border-b-2 border-primary-pink text-primary-pink bg-white'
                      : 'text-dark-gray hover:text-black'
                  }`}
                >
                  Website (Recommended)
                </button>
                <button
                  onClick={() => setActiveTab('cli')}
                  className={`px-4 py-2 font-medium text-sm transition-colors ${
                    activeTab === 'cli'
                      ? 'border-b-2 border-primary-pink text-primary-pink bg-white'
                      : 'text-dark-gray hover:text-black'
                  }`}
                >
                  CLI (Advanced)
                </button>
              </div>

              {activeTab === 'frontend' && (
                <div className="p-4 bg-gray-50 border border-light-gray">
                  <h4 className="font-oracle text-body font-medium text-black mb-xs">Easy Setup via Website</h4>
                  <p className="font-viafont text-caption text-dark-gray mb-sm">
                    Use the Succinct website to create and stake your prover - no CLI required!
                  </p>
                  <div className="space-y-xs">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-primary-pink rounded-full"></div>
                      <span className="font-viafont text-caption text-dark-gray">Go to staking.sepolia.succinct.xyz</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-primary-pink rounded-full"></div>
                      <span className="font-viafont text-caption text-dark-gray">Click "Create Prover"</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-primary-pink rounded-full"></div>
                      <span className="font-viafont text-caption text-dark-gray">Stake 1000 testPROVE tokens</span>
                    </div>
                  </div>
                  <div className="mt-sm">
                    <Button
                      onClick={() => window.open('https://staking.sepolia.succinct.xyz', '_blank')}
                      className="w-full"
                    >
                      Open Staking Website
                      <ExternalLink className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {activeTab === 'cli' && (
                <div className="p-4 bg-gray-50 border border-light-gray">
                  <h4 className="font-oracle text-body font-medium text-black mb-xs">CLI Setup (Advanced Users)</h4>
                  <p className="font-viafont text-caption text-dark-gray mb-sm">
                    Use command line tools to create and stake your prover
                  </p>
                  <div className="mt-sm">
                    <TerminalWindow
                      stepId={stepId}
                      title="Create & Stake Prover"
                      description="Use these commands to create and stake your prover"
                      commands={getCommandsForStep(stepId as CommandStep)}
                      autoExecute={false}
                      onComplete={() => {}}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <Card className="p-md">
            <div className="flex items-center space-x-2 mb-sm">
              <Zap className="w-4 h-4 text-warning-yellow" />
              <span className="font-oracle text-body font-medium text-black">Staking Information</span>
            </div>
            <div className="font-viafont text-caption text-dark-gray">
              {getStepLearningContent(stepId)}
            </div>
          </Card>

          <div className="flex items-center justify-end pt-sm">
            <Button
              onClick={handleCompleteStep}
              disabled={currentStep.isCompleted}
            >
              {currentStep.isCompleted ? 'Prover Created & Staked' : 'Done - Prover Created'}
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      )
    }

    if (currentStep.id === 'local-setup-run-prover') {
      return (
        <div className="space-y-sm">
          <div className="bg-white border border-light-gray p-md">
            <h3 className="font-oracle text-heading-sub text-black mb-sm">
              {currentStep.title}
            </h3>
            <p className="font-viafont text-body text-dark-gray mb-sm">
              {currentStep.description}
            </p>

            <div className="mt-sm">
              <TerminalWindow
                stepId={stepId}
                title="Setup & Run Prover"
                description="Download, configure, and start your prover"
                commands={getCommandsForStep(stepId as CommandStep)}
                autoExecute={false}
                onComplete={handleCompleteStep}
              />
            </div>
          </div>

          <Card className="p-md">
            <div className="flex items-center space-x-2 mb-sm">
              <Terminal className="w-4 h-4 text-warning-yellow" />
              <span className="font-oracle text-body font-medium text-black">Local Setup</span>
            </div>
            <div className="font-viafont text-caption text-dark-gray">
              {getStepLearningContent(stepId)}
            </div>
          </Card>
        </div>
      )
    }

    // CLOUD MODE MAIN STEPS
    if (currentStep.id === 'cloud-setup-billing') {
      return (
        <div className="space-y-sm">
          <div className="bg-white border border-light-gray p-md">
            <h3 className="font-oracle text-heading-sub text-black mb-sm">
              {currentStep.title}
            </h3>
            <p className="font-viafont text-body text-dark-gray mb-sm">
              {currentStep.description}
            </p>

            <div className="bg-blue-50 border border-blue-200 p-sm mb-sm">
              <div className="flex items-center space-x-2">
                <Cloud className="w-4 h-4 text-blue-600" />
                <span className="font-viafont text-caption text-blue-600 font-medium">Main Step 1/3: Setup Billing</span>
              </div>
              <p className="font-viafont text-caption text-dark-gray mt-1">Complete prerequisites, staking, and Vast.ai billing setup</p>
            </div>

            <div className="space-y-sm">
              <div className="p-4 bg-gray-50 border border-light-gray">
                <h4 className="font-oracle text-body font-medium text-black mb-xs">This step includes:</h4>
                <div className="space-y-xs text-caption text-dark-gray">
                  <div>• Verify prerequisites and requirements</div>
                  <div>• Stake 1000 PROOF tokens on Succinct</div>
                  <div>• Create your Vast.ai account</div>
                  <div>• Set-up billing</div>
                </div>
              </div>
            </div>
          </div>

          <Card className="p-md">
            <div className="flex items-center space-x-2 mb-sm">
              <Cloud className="w-4 h-4 text-warning-yellow" />
              <span className="font-oracle text-body font-medium text-black">Billing Setup Overview</span>
            </div>
            <div className="font-viafont text-caption text-dark-gray">
              This main step covers all the prerequisite setup needed before creating your GPU instance. You'll complete staking, account creation, and billing configuration.
            </div>
          </Card>

          <div className="flex items-center justify-end pt-sm">
            <Button
              onClick={handleCompleteStep}
              disabled={currentStep.isCompleted}
            >
              {currentStep.isCompleted ? 'Billing Setup Complete' : 'Start Billing Setup'}
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      )
    }

    if (currentStep.id === 'cloud-create-instance') {
      return (
        <div className="space-y-sm">
          <div className="bg-white border border-light-gray p-md">
            <h3 className="font-oracle text-heading-sub text-black mb-sm">
              {currentStep.title}
            </h3>
            <p className="font-viafont text-body text-dark-gray mb-sm">
              {currentStep.description}
            </p>

            <div className="bg-blue-50 border border-blue-200 p-sm mb-sm">
              <div className="flex items-center space-x-2">
                <Server className="w-4 h-4 text-blue-600" />
                <span className="font-viafont text-caption text-blue-600 font-medium">Main Step 2/3: Create Instance</span>
              </div>
              <p className="font-viafont text-caption text-dark-gray mt-1">Browse, select, configure and launch your GPU instance</p>
            </div>

            <div className="space-y-sm">
              <div className="p-4 bg-gray-50 border border-light-gray">
                <h4 className="font-oracle text-body font-medium text-black mb-xs">This step includes:</h4>
                <div className="space-y-xs text-caption text-dark-gray">
                  <div>• Browse available GPU instances</div>
                  <div>• Select optimal RTX 4090/A100 instance</div>
                  <div>• Configure instance settings and image</div>
                  <div>• Launch instance and wait for initialization</div>
                </div>
              </div>
            </div>
          </div>

          <Card className="p-md">
            <div className="flex items-center space-x-2 mb-sm">
              <Server className="w-4 h-4 text-warning-yellow" />
              <span className="font-oracle text-body font-medium text-black">Instance Creation Overview</span>
            </div>
            <div className="font-viafont text-caption text-dark-gray">
              This step guides you through the Vast.ai marketplace to find, configure, and launch the perfect GPU instance for your prover deployment.
            </div>
          </Card>

          <div className="flex items-center justify-end pt-sm">
            <Button
              onClick={handleCompleteStep}
              disabled={currentStep.isCompleted}
            >
              {currentStep.isCompleted ? 'Instance Creation Complete' : 'Start Instance Creation'}
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      )
    }

    if (currentStep.id === 'cloud-open-instance') {
      return (
        <div className="space-y-sm">
          <div className="bg-white border border-light-gray p-md">
            <h3 className="font-oracle text-heading-sub text-black mb-sm">
              {currentStep.title}
            </h3>
            <p className="font-viafont text-body text-dark-gray mb-sm">
              {currentStep.description}
            </p>

            <div className="bg-blue-50 border border-blue-200 p-sm mb-sm">
              <div className="flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-blue-600" />
                <span className="font-viafont text-caption text-blue-600 font-medium">Main Step 3/3: Open Instance</span>
              </div>
              <p className="font-viafont text-caption text-dark-gray mt-1">Connect to your instance and setup the prover</p>
            </div>

            <div className="space-y-sm">
              <div className="p-4 bg-gray-50 border border-light-gray">
                <h4 className="font-oracle text-body font-medium text-black mb-xs">This step includes:</h4>
                <div className="space-y-xs text-caption text-dark-gray">
                  <div>• Connect to instance via SSH</div>
                  <div>• Install NVIDIA drivers and dependencies</div>
                  <div>• Download and setup Succinct prover</div>
                  <div>• Start prover and verify operation</div>
                </div>
              </div>
            </div>
          </div>

          <Card className="p-md">
            <div className="flex items-center space-x-2 mb-sm">
              <Terminal className="w-4 h-4 text-warning-yellow" />
              <span className="font-oracle text-body font-medium text-black">Instance Setup Overview</span>
            </div>
            <div className="font-viafont text-caption text-dark-gray">
              The final step where you connect to your running instance and deploy the Succinct prover software for production use.
            </div>
          </Card>

          <div className="flex items-center justify-end pt-sm">
            <Button
              onClick={handleCompleteStep}
              disabled={currentStep.isCompleted}
            >
              {currentStep.isCompleted ? 'Instance Setup Complete' : 'Start Instance Setup'}
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      )
    }

    // CLOUD MODE SUBSTEPS
    if (currentStep.id === 'cloud-requirements-check') {
      return (
        <div className="space-y-sm">
          <div className="bg-white border border-light-gray p-md">
            <h3 className="font-oracle text-heading-sub text-black mb-sm">
              {currentStep.title}
            </h3>
            <p className="font-viafont text-body text-dark-gray mb-sm">
              {currentStep.description}
            </p>

            <div className="bg-blue-50 border border-blue-200 p-sm mb-sm">
              <div className="flex items-center space-x-2">
                <Cloud className="w-4 h-4 text-blue-600" />
                <span className="font-viafont text-caption text-blue-600 font-medium">Cloud Setup - Step 1/11</span>
              </div>
              <p className="font-viafont text-caption text-dark-gray mt-1">Verify prerequisites for cloud deployment</p>
            </div>

            <div className="space-y-sm">
              <div className="p-4 bg-gray-50 border border-light-gray">
                <h4 className="font-oracle text-body font-medium text-black mb-xs">Prerequisites Checklist</h4>
                <div className="space-y-xs text-caption text-dark-gray">
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" defaultChecked />
                    <span>MetaMask or compatible wallet installed</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" defaultChecked />
                    <span>1000+ testPROVE tokens available</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" defaultChecked />
                    <span>SSH client available (Terminal/PuTTY)</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" defaultChecked />
                    <span>Credit card for cloud provider billing</span>
                  </div>
                </div>
              </div>

              {showTerminal && (
                <div className="mt-sm border border-light-gray overflow-hidden">
                  <TerminalWindow
                    stepId={stepId}
                    title="Prerequisites Verification"
                    description="Optional: Run these commands to verify prerequisites"
                    commands={getCommandsForStep(stepId as CommandStep)}
                    autoExecute={false}
                    onComplete={() => setShowTerminal(false)}
                  />
                </div>
              )}
            </div>
          </div>

          <Card className="p-md">
            <div className="flex items-center space-x-2 mb-sm">
              <Cloud className="w-4 h-4 text-warning-yellow" />
              <span className="font-oracle text-body font-medium text-black">Cloud Prerequisites</span>
            </div>
            <div className="font-viafont text-caption text-dark-gray">
              {getStepLearningContent(stepId)}
            </div>
          </Card>

          <div className="flex items-center justify-between pt-sm">
            <div className="flex items-center space-x-2">
              {!showTerminal && (
                <Button 
                  variant="secondary" 
                  size="sm"
                  onClick={() => setShowTerminal(true)}
                >
                  Test Prerequisites
                  <Play className="ml-2 w-4 h-4" />
                </Button>
              )}
            </div>
            
            <Button
              onClick={handleCompleteStep}
              disabled={currentStep.isCompleted}
            >
              {currentStep.isCompleted ? 'Prerequisites Verified' : 'Ready for Cloud Deployment'}
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      )
    }

    if (currentStep.id === 'cloud-stake-prover') {
      return (
        <div className="space-y-sm">
          <div className="bg-white border border-light-gray p-md">
            <h3 className="font-oracle text-heading-sub text-black mb-sm">
              {currentStep.title}
            </h3>
            <p className="font-viafont text-body text-dark-gray mb-sm">
              {currentStep.description}
            </p>

            <div className="bg-blue-50 border border-blue-200 p-sm mb-sm">
              <div className="flex items-center space-x-2">
                <Cloud className="w-4 h-4 text-blue-600" />
                <span className="font-viafont text-caption text-blue-600 font-medium">Cloud Setup - Step 2/11</span>
              </div>
              <p className="font-viafont text-caption text-dark-gray mt-1">Complete your staking on the website - no CLI needed!</p>
            </div>

            <div className="space-y-sm">
              <div className="p-4 bg-gray-50 border border-light-gray">
                <h4 className="font-oracle text-body font-medium text-black mb-xs">Website Staking Process</h4>
                <div className="space-y-xs">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-primary-pink rounded-full"></div>
                    <span className="font-viafont text-caption text-dark-gray">Go to staking.sepolia.succinct.xyz</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-primary-pink rounded-full"></div>
                    <span className="font-viafont text-caption text-dark-gray">Connect your wallet</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-primary-pink rounded-full"></div>
                    <span className="font-viafont text-caption text-dark-gray">Click "Create Prover"</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-primary-pink rounded-full"></div>
                    <span className="font-viafont text-caption text-dark-gray">Stake 1000 testPROVE tokens</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-primary-pink rounded-full"></div>
                    <span className="font-viafont text-caption text-dark-gray">Save your prover address for later</span>
                  </div>
                </div>
                <div className="mt-sm">
                  <Button
                    onClick={() => window.open('https://staking.sepolia.succinct.xyz', '_blank')}
                    className="w-full"
                  >
                    Open Staking Website
                    <ExternalLink className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <Card className="p-md">
            <div className="flex items-center space-x-2 mb-sm">
              <Cloud className="w-4 h-4 text-warning-yellow" />
              <span className="font-oracle text-body font-medium text-black">Cloud Staking</span>
            </div>
            <div className="font-viafont text-caption text-dark-gray">
              {getStepLearningContent(stepId)}
            </div>
          </Card>

          <div className="flex items-center justify-end pt-sm">
            <Button
              onClick={handleCompleteStep}
              disabled={currentStep.isCompleted}
            >
              {currentStep.isCompleted ? 'Staking Complete' : 'Done - 1000 PROOF Staked'}
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      )
    }

    if (currentStep.id === 'cloud-vastai-account') {
      return (
        <div className="space-y-sm">
          <div className="bg-white border border-light-gray p-md">
            <h3 className="font-oracle text-heading-sub text-black mb-sm">
              {currentStep.title}
            </h3>
            <p className="font-viafont text-body text-dark-gray mb-sm">
              {currentStep.description}
            </p>

            <div className="bg-blue-50 border border-blue-200 p-sm mb-sm">
              <div className="flex items-center space-x-2">
                <Cloud className="w-4 h-4 text-blue-600" />
                <span className="font-viafont text-caption text-blue-600 font-medium">Cloud Setup - Step 3/11</span>
              </div>
              <p className="font-viafont text-caption text-dark-gray mt-1">Create account on Vast.ai cloud platform</p>
            </div>

            <div className="space-y-sm">
                <div className="p-4 bg-gray-50 border border-light-gray">
                <h4 className="font-oracle text-body font-medium text-black mb-xs">Account Creation Steps</h4>
                <div className="space-y-xs text-caption text-dark-gray mb-sm">
                  <div>1. Go to vast.ai and click "Sign Up"</div>
                  <div>2. Enter email and create secure password</div>
                  <div>3. Verify your email address</div>
                  <div>4. Complete profile setup</div>
                  </div>
                <div className="mt-sm">
                  <Button
                    onClick={() => window.open('https://vast.ai', '_blank')}
                    className="w-full"
                  >
                    Go to Vast.ai
                    <ExternalLink className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
                </div>

          <Card className="p-md">
            <div className="flex items-center space-x-2 mb-sm">
              <Cloud className="w-4 h-4 text-warning-yellow" />
              <span className="font-oracle text-body font-medium text-black">Vast.ai Platform</span>
                  </div>
            <div className="font-viafont text-caption text-dark-gray">
              {getStepLearningContent(stepId)}
            </div>
          </Card>

          <div className="flex items-center justify-end pt-sm">
                  <Button
              onClick={handleCompleteStep}
              disabled={currentStep.isCompleted}
            >
              {currentStep.isCompleted ? 'Account Created' : 'Done - Account Ready'}
              <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </div>
      )
    }

    if (currentStep.id === 'cloud-vastai-billing') {
      return (
        <div className="space-y-sm">
          <div className="bg-white border border-light-gray p-md">
            <h3 className="font-oracle text-heading-sub text-black mb-sm">
              {currentStep.title}
            </h3>
            <p className="font-viafont text-body text-dark-gray mb-sm">
              {currentStep.description}
            </p>

            <div className="bg-blue-50 border border-blue-200 p-sm mb-sm">
              <div className="flex items-center space-x-2">
                <Cloud className="w-4 h-4 text-blue-600" />
                <span className="font-viafont text-caption text-blue-600 font-medium">Cloud Setup - Step 4/11</span>
              </div>
              <p className="font-viafont text-caption text-dark-gray mt-1">Configure billing and generate API key</p>
            </div>

            <div className="space-y-sm">
              <div className="p-4 bg-yellow-50 border border-yellow-200">
                <h4 className="font-oracle text-body font-medium text-black mb-xs">⚠️ Important: Billing Setup Required</h4>
                <p className="font-viafont text-caption text-dark-gray mb-sm">
                  You must add a payment method before you can create instances or generate API keys.
                </p>
                </div>

              <div className="p-4 bg-gray-50 border border-light-gray">
                <h4 className="font-oracle text-body font-medium text-black mb-xs">Billing & API Key Setup</h4>
                <div className="space-y-xs text-caption text-dark-gray mb-sm">
                  <div>1. Go to Account → Billing in your Vast.ai dashboard</div>
                  <div>2. Add credit card or deposit credits</div>
                  <div>3. Navigate to Account → API Keys</div>
                  <div>4. Click "Create New API Key"</div>
                  <div>5. Copy and save your API key securely</div>
                </div>
                <div className="bg-red-50 border border-red-200 p-sm mt-sm">
                  <p className="font-viafont text-caption text-red-700">
                    💳 <strong>Estimated Cost:</strong> RTX 4090 instances typically cost $0.20-$0.50/hour
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Card className="p-md">
            <div className="flex items-center space-x-2 mb-sm">
              <Cloud className="w-4 h-4 text-warning-yellow" />
              <span className="font-oracle text-body font-medium text-black">Billing & API Setup</span>
            </div>
            <div className="font-viafont text-caption text-dark-gray">
              {getStepLearningContent(stepId)}
            </div>
          </Card>

          <div className="flex items-center justify-end pt-sm">
            <Button
              onClick={handleCompleteStep}
              disabled={currentStep.isCompleted}
            >
              {currentStep.isCompleted ? 'Billing & API Ready' : 'Done - API Key Generated'}
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      )
    }

    if (currentStep.id === 'cloud-browse-instances') {
      return (
        <div className="space-y-sm">
          <div className="bg-white border border-light-gray p-md">
            <h3 className="font-oracle text-heading-sub text-black mb-sm">
              {currentStep.title}
            </h3>
            <p className="font-viafont text-body text-dark-gray mb-sm">
              {currentStep.description}
            </p>

            <div className="bg-blue-50 border border-blue-200 p-sm mb-sm">
              <div className="flex items-center space-x-2">
                <Server className="w-4 h-4 text-blue-600" />
                <span className="font-viafont text-caption text-blue-600 font-medium">Cloud Setup - Step 5/11</span>
              </div>
              <p className="font-viafont text-caption text-dark-gray mt-1">Search Vast.ai marketplace for GPU instances</p>
            </div>

            <div className="space-y-sm">
              <div className="p-4 bg-gray-50 border border-light-gray">
                <h4 className="font-oracle text-body font-medium text-black mb-xs">Instance Browsing</h4>
                <div className="space-y-xs text-caption text-dark-gray mb-sm">
                  <div>1. Go to "Create" → "New Instance" in Vast.ai</div>
                  <div>2. Use filters: GPU type, price, location</div>
                  <div>3. Sort by "Reliability Score" for best results</div>
                  <div>4. Look for RTX 4090 with 24GB VRAM</div>
                </div>
              </div>

              {showTerminal && (
                <div className="mt-sm border border-light-gray overflow-hidden">
                <TerminalWindow
                  stepId={stepId}
                    title="Instance Search Simulation"
                    description="Simulated API call to browse Vast.ai instances"
                  commands={getCommandsForStep(stepId as CommandStep)}
                  autoExecute={false}
                    onComplete={() => setShowTerminal(false)}
                />
              </div>
              )}
            </div>
          </div>

          <Card className="p-md">
            <div className="flex items-center space-x-2 mb-sm">
              <Server className="w-4 h-4 text-warning-yellow" />
              <span className="font-oracle text-body font-medium text-black">GPU Instance Marketplace</span>
            </div>
            <div className="font-viafont text-caption text-dark-gray">
              {getStepLearningContent(stepId)}
            </div>
          </Card>

          <div className="flex items-center justify-between pt-sm">
            <Button 
              variant="secondary" 
              size="sm"
              onClick={() => setShowTerminal(true)}
            >
              Simulate Instance Search
              <Play className="ml-2 w-4 h-4" />
            </Button>
            
            <Button
              onClick={handleCompleteStep}
              disabled={currentStep.isCompleted}
            >
              {currentStep.isCompleted ? 'Instances Found' : 'Done - Found Suitable Instances'}
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      )
    }

    // Additional cloud steps (select-instance through setup-prover) handled by default fallback
    // This covers: cloud-select-instance, cloud-configure-instance, cloud-launch-instance,
    // cloud-connect-ssh, cloud-install-dependencies, cloud-setup-prover

    // Default fallback for unknown steps
    return (
      <div className="space-y-sm">
        <div className="bg-white border border-light-gray p-md">
          <h3 className="font-oracle text-heading-sub text-black mb-sm">
            {currentStep.title}
          </h3>
          <p className="font-viafont text-body text-dark-gray mb-sm">
            {currentStep.description}
          </p>
          
          {currentStep.hasTerminal && (
            <div className="mt-sm">
              <TerminalWindow
                stepId={stepId}
                title={currentStep.title}
                description={currentStep.description}
                commands={getCommandsForStep(stepId as CommandStep)}
                autoExecute={false}
                onComplete={handleCompleteStep}
              />
            </div>
          )}
        </div>

        <Card className="p-md">
          <div className="flex items-center space-x-2 mb-sm">
            <Zap className="w-4 h-4 text-warning-yellow" />
            <span className="font-oracle text-body font-medium text-black">Step Information</span>
          </div>
          <div className="font-viafont text-caption text-dark-gray">
            {getStepLearningContent(stepId)}
          </div>
        </Card>

        {!currentStep.hasTerminal && (
          <div className="flex items-center justify-end pt-sm">
            <Button
              onClick={handleCompleteStep}
              disabled={currentStep.isCompleted}
            >
              {currentStep.isCompleted ? 'Step Complete' : 'Mark Complete'}
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-md">
      {getStepContent()}
    </div>
  )
}

// Learning content for each step
function getStepLearningContent(stepId: string) {
  const content: Record<string, React.JSX.Element> = {
    'cloud-setup-billing': (
      <div className="space-y-xs">
        <p><strong>Billing Setup Process:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Complete all prerequisites and requirements verification</li>
          <li>Stake 1000 PROOF tokens on the Succinct platform</li>
          <li>Create and verify your Vast.ai account</li>
          <li>Configure payment method and generate API key</li>
        </ul>
        <p className="pt-2"><strong>Important Notes:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>API key grants full access to your Vast.ai account</li>
          <li>Billing setup is required before instance creation</li>
          <li>Keep your API key secure and never share publicly</li>
        </ul>
      </div>
    ),
    'cloud-create-instance': (
      <div className="space-y-xs">
        <p><strong>Instance Creation Process:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Browse Vast.ai marketplace for suitable GPU instances</li>
          <li>Select optimal RTX 4090/A100 based on performance and cost</li>
          <li>Configure instance with Ubuntu 22.04 and CUDA support</li>
          <li>Launch instance and monitor deployment status</li>
        </ul>
        <p className="pt-2"><strong>Selection Criteria:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Reliability score 8.0+ recommended</li>
          <li>Check provider connectivity and uptime history</li>
          <li>Consider geographic location for latency</li>
          <li>Review hourly rates and minimum rental periods</li>
        </ul>
      </div>
    ),
    'cloud-open-instance': (
      <div className="space-y-xs">
        <p><strong>Instance Setup Process:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Connect to instance using SSH terminal access</li>
          <li>Install NVIDIA drivers and CUDA toolkit</li>
          <li>Download and configure Succinct prover software</li>
          <li>Start prover service and verify network connection</li>
        </ul>
        <p className="pt-2"><strong>Production Deployment:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Monitor instance costs and performance metrics</li>
          <li>Set up alerts for instance interruptions</li>
          <li>Consider backup and restart strategies</li>
          <li>Keep instance running to maintain prover operation</li>
        </ul>
      </div>
    ),
    'local-requirements-check': (
      <div className="space-y-xs">
        <p><strong>Hardware Requirements:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>NVIDIA GPU with 16GB+ VRAM (RTX 4080/4090 recommended)</li>
          <li>16GB+ system RAM</li>
          <li>50GB+ available storage</li>
          <li>Stable internet connection</li>
        </ul>
        <p className="pt-2"><strong>Software Requirements:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Ubuntu 22.04 or compatible Linux distribution</li>
          <li>NVIDIA drivers (535.86.10 or newer)</li>
          <li>CUDA toolkit (12.2 or newer)</li>
        </ul>
      </div>
    ),
    'local-create-stake-prover': (
      <div className="space-y-xs">
        <p><strong>Staking Process:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>You need 1000 testPROVE tokens to stake</li>
          <li>Website method is recommended for beginners</li>
          <li>CLI method gives you more control and transparency</li>
          <li>Save your prover address - you'll need it for configuration</li>
        </ul>
        <p className="pt-2"><strong>Important Notes:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Use testnet tokens only (Sepolia network)</li>
          <li>Keep your private key secure</li>
          <li>Staking locks your tokens until you unstake</li>
        </ul>
      </div>
    ),
    'local-setup-run-prover': (
      <div className="space-y-xs">
        <p><strong>Setup Process:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Download the latest prover binary</li>
          <li>Configure with your staked prover address</li>
          <li>Calibrate hardware for optimal performance</li>
          <li>Start the prover service</li>
        </ul>
        <p className="pt-2"><strong>Running the Prover:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Prover will automatically connect to the network</li>
          <li>Monitor status and performance regularly</li>
          <li>Keep the prover running to earn rewards</li>
        </ul>
      </div>
    ),
    'cloud-requirements-check': (
      <div className="space-y-xs">
        <p><strong>Cloud Prerequisites:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Wallet with 1000+ testPROVE tokens for staking</li>
          <li>Credit card or payment method for cloud billing</li>
          <li>SSH client (Terminal on Mac/Linux, PuTTY on Windows)</li>
          <li>Basic familiarity with command line interface</li>
        </ul>
        <p className="pt-2"><strong>Estimated Costs:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>RTX 4090 instances: $0.20-$0.50/hour</li>
          <li>Setup time: ~30 minutes</li>
          <li>Minimum recommended runtime: 24 hours</li>
        </ul>
      </div>
    ),
    'cloud-stake-prover': (
      <div className="space-y-xs">
        <p><strong>Cloud Staking Process:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Complete staking on the website - no CLI needed</li>
          <li>You need 1000 testPROVE tokens</li>
          <li>Save your prover address for cloud configuration</li>
          <li>Your staked tokens secure your prover on the network</li>
        </ul>
        <p className="pt-2"><strong>What's Next:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Create Vast.ai account for cloud deployment</li>
          <li>Set up billing y</li>
          <li>Deploy prover to cloud instance</li>
        </ul>
      </div>
    ),
    'cloud-vastai-account': (
      <div className="space-y-xs">
        <p><strong>Vast.ai Platform:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Decentralized cloud computing marketplace</li>
          <li>Cost-effective GPU instances from global providers</li>
          <li>Specialized for AI/ML workloads</li>
          <li>Competitive pricing with reliability scoring</li>
        </ul>
        <p className="pt-2"><strong>Account Benefits:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Access to thousands of GPU instances</li>
          <li>Transparent pricing and performance metrics</li>
          <li>API access for automation</li>
          <li>Instance management dashboard</li>
        </ul>
      </div>
    ),
    'cloud-vastai-billing': (
      <div className="space-y-xs">
        <p><strong>Billing Setup:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Add credit card or deposit credits in advance</li>
          <li>Billing is per-second for actual usage</li>
          <li>Set spending limits to control costs</li>
          <li>Monitor usage in real-time dashboard</li>
        </ul>
        <p className="pt-2"><strong>API Key Security:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>API key grants access to your account</li>
          <li>Store securely, never share publicly</li>
          <li>Can create/delete instances and access billing</li>
          <li>Regenerate immediately if compromised</li>
        </ul>
      </div>
    ),
    'cloud-browse-instances': (
      <div className="space-y-xs">
        <p><strong>Instance Marketplace:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Browse hundreds of available GPU instances</li>
          <li>Filter by GPU type, price, location, reliability</li>
          <li>Compare price vs performance metrics</li>
          <li>Check provider ratings and uptime history</li>
        </ul>
        <p className="pt-2"><strong>Recommended Specs:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>GPU: RTX 4090 (24GB VRAM) for best performance</li>
          <li>Alternative: RTX 4080, A100, or RTX 3090</li>
          <li>RAM: 16GB+ system memory</li>
          <li>Storage: 50GB+ SSD space</li>
        </ul>
      </div>
    ),
    'cloud-select-instance': (
      <div className="space-y-xs">
        <p><strong>Selection Criteria:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Reliability score 8.0+ recommended</li>
          <li>Check provider's connectivity score</li>
          <li>Verify CUDA version compatibility (11.8+)</li>
          <li>Consider geographic location for latency</li>
        </ul>
        <p className="pt-2"><strong>Cost Optimization:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Compare hourly rates across providers</li>
          <li>Factor in setup time vs running time</li>
          <li>Consider spot instances for lower costs</li>
          <li>Check for minimum rental periods</li>
        </ul>
      </div>
    ),
    'cloud-configure-instance': (
      <div className="space-y-xs">
        <p><strong>Instance Configuration:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Choose Ubuntu 22.04 with CUDA pre-installed</li>
          <li>Set appropriate storage size (50GB minimum)</li>
          <li>Configure SSH access keys</li>
          <li>Set instance name for easy identification</li>
        </ul>
        <p className="pt-2"><strong>Launch Settings:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Enable auto-start on provider availability</li>
          <li>Set maximum runtime if needed</li>
          <li>Configure network ports (SSH: 22)</li>
          <li>Review total estimated costs</li>
        </ul>
      </div>
    ),
    'cloud-launch-instance': (
      <div className="space-y-xs">
        <p><strong>Instance Deployment:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Instance allocation typically takes 1-3 minutes</li>
          <li>Monitor deployment status in dashboard</li>
          <li>Note the assigned public IP address</li>
          <li>Save SSH credentials and connection details</li>
        </ul>
        <p className="pt-2"><strong>Post-Launch:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Wait for instance to fully boot (2-5 minutes)</li>
          <li>Test network connectivity before SSH</li>
          <li>Instance billing starts immediately</li>
          <li>Monitor resource usage and costs</li>
        </ul>
      </div>
    ),
    'cloud-connect-ssh': (
      <div className="space-y-xs">
        <p><strong>SSH Connection:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Use provided IP address and credentials</li>
          <li>Default username is typically "ubuntu"</li>
          <li>Accept host key fingerprint on first connection</li>
          <li>Test basic commands to verify access</li>
        </ul>
        <p className="pt-2"><strong>Connection Tips:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Use terminal on Mac/Linux, PuTTY on Windows</li>
          <li>Keep SSH session active to avoid timeouts</li>
          <li>Consider using screen/tmux for persistence</li>
          <li>Monitor connection quality and latency</li>
        </ul>
      </div>
    ),
    'cloud-install-dependencies': (
      <div className="space-y-xs">
        <p><strong>System Setup:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Update system packages for security</li>
          <li>Verify NVIDIA drivers and CUDA installation</li>
          <li>Install Foundry toolkit for Ethereum interactions</li>
          <li>Test GPU functionality with nvidia-smi</li>
        </ul>
        <p className="pt-2"><strong>Performance Verification:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Check GPU memory and compute capability</li>
          <li>Verify network connectivity and bandwidth</li>
          <li>Test CUDA toolkit functionality</li>
          <li>Prepare environment for prover installation</li>
        </ul>
      </div>
    ),
    'cloud-setup-prover': (
      <div className="space-y-xs">
        <p><strong>Prover Deployment:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Download latest Succinct prover binary</li>
          <li>Configure with your staked prover address</li>
          <li>Initialize prover settings and directories</li>
          <li>Start prover service and verify connection</li>
        </ul>
        <p className="pt-2"><strong>Cloud Monitoring:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Monitor instance costs and performance</li>
          <li>Check prover status and network connectivity</li>
          <li>Set up alerts for instance interruptions</li>
          <li>Consider backup and restart strategies</li>
        </ul>
      </div>
    )
  }

  return content[stepId] || (
    <div className="space-y-xs">
      <p>Step information not available.</p>
    </div>
  )
} 