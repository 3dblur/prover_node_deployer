import { useState, useEffect } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { WizardLayout, ChecklistItem, type WizardStep } from '../components/wizard'
import { DeploymentStatus } from '../components/deployment/DeploymentStatus'
import { deploymentService } from '../services/deployment'
import { instanceTracker } from '../services/instance-tracker'
import { useWizardPersistence } from '../hooks/useWizardPersistence'
import { TUTORIALS, EXTERNAL_LINKS } from '../data/tutorials'
import type { DeploymentResult } from '../services/deployment'
import type { DeploymentProgress, VastAIInstance } from '../services/vastai-proxy'

export function OneClickSetup() {
  const navigate = useNavigate()
  const {
    data,
    isLoaded,
    updateData,
    updateStep1Completion,
    updateStep2Completion,
    clearData,
    isStep1Complete,
    isStep2Complete,
    isReadyForDeployment
  } = useWizardPersistence()

  // Wizard state
  const [currentStep, setCurrentStep] = useState(0)
  const [showPrivateKey, setShowPrivateKey] = useState(false)
  const [showApiKey, setShowApiKey] = useState(false)

  // Deployment state
  const [isDeploying, setIsDeploying] = useState(false)
  const [deploymentProgress, setDeploymentProgress] = useState<DeploymentProgress | undefined>()
  const [deploymentInstance, setDeploymentInstance] = useState<VastAIInstance | undefined>()
  const [deploymentLogs, setDeploymentLogs] = useState<string[]>([])
  const [deploymentResult, setDeploymentResult] = useState<DeploymentResult | undefined>()
  const [showDeploymentSuccess] = useState(false)
  const [isFetchingLogs, setIsFetchingLogs] = useState(false)
  const [apiKeyForLogs, setApiKeyForLogs] = useState<string>('')

  // Form validation
  const [errors, setErrors] = useState<{[key: string]: string}>({})

  // Define wizard steps
  const wizardSteps: WizardStep[] = [
    {
      id: 'succinct-setup',
      title: 'Succinct Setup',
      description: 'Complete tasks on the Succinct platform',
      status: currentStep === 0 ? 'current' : currentStep > 0 ? 'completed' : 'pending'
    },
    {
      id: 'vastai-setup', 
      title: 'Vast.ai Setup',
      description: 'Get your GPU provider credentials',
      status: currentStep === 1 ? 'current' : currentStep > 1 ? 'completed' : 'pending'
    },
    {
      id: 'deploy',
      title: 'Deploy',
      description: 'Launch your prover with one click',
      status: currentStep === 2 ? 'current' : 'pending'
    }
  ]

  // Navigation helpers
  const canContinueToStep2 = isStep1Complete && data.proverAddress
  const canContinueToStep3 = isStep2Complete && data.vastApiKey && canContinueToStep2

  // Auto-advance logic
  useEffect(() => {
    if (isLoaded) {
      if (currentStep === 0 && canContinueToStep2) {
        // Stay on step 1 but allow navigation
      } else if (currentStep === 1 && canContinueToStep3) {
        // Stay on step 2 but allow navigation
      }
    }
  }, [isLoaded, canContinueToStep2, canContinueToStep3, currentStep])

  // Validation
  const validateForm = () => {
    const newErrors: {[key: string]: string} = {}
    
    if (!data.proverAddress) {
      newErrors.proverAddress = 'Prover address is required'
    } else if (!data.proverAddress.match(/[a-fA-F0-9]{40}$/)) {
      newErrors.proverAddress = 'Invalid address format'
    }
    
    // Private key is optional - if provided, validate it
    if (data.privateKey && data.privateKey.trim()) {
      const trimmedKey = data.privateKey.trim()
      const isValidWithPrefix = trimmedKey.startsWith('0x') && trimmedKey.length === 66
      const isValidWithoutPrefix = !trimmedKey.startsWith('0x') && trimmedKey.length === 64
      const isHexOnly = /^[0-9a-fA-F]+$/.test(trimmedKey.replace('0x', ''))
      
      if (!isValidWithPrefix && !isValidWithoutPrefix) {
        newErrors.privateKey = 'Please enter a valid private key (64 hex characters, with or without 0x prefix)'
      } else if (!isHexOnly) {
        newErrors.privateKey = 'Private key must contain only hexadecimal characters (0-9, a-f, A-F)'
      }
    }
    
    if (!data.vastApiKey?.trim()) {
      newErrors.vastApiKey = 'API key is required'
    } else if (data.vastApiKey.length < 20) {
      newErrors.vastApiKey = 'API key appears to be too short'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Deployment handler
  const handleDeploy = async () => {
    if (!validateForm()) {
      return
    }
    
    setIsDeploying(true)
    setDeploymentProgress(undefined)
    setDeploymentInstance(undefined)
    setDeploymentLogs([])
    setDeploymentResult(undefined)
    
    try {
      const result = await deploymentService.deployProver(
        {
          apiKey: data.vastApiKey,
          proverAddress: data.proverAddress,
          gpuType: data.gpuType, // Use selected GPU type
          privateKey: data.privateKey?.trim() || undefined
        },
        (progress) => {
          setDeploymentProgress(progress)
          if (progress.status === 'completed' && progress.step === 'creation') {
            // Try to get instance details when created
            deploymentService.getDeploymentStatus(data.vastApiKey, progress.details || '')
              .then(instance => {
                if (instance) setDeploymentInstance(instance)
              })
              .catch(console.error)
          }
        }
      )
      
      setDeploymentResult(result)
      setDeploymentLogs(result.logs)
      
      if (result.success && result.instance) {
        setDeploymentInstance(result.instance)
        // Store API key for log fetching before clearing data
        const storedApiKey = data.vastApiKey
        const storedProverAddress = data.proverAddress
        const storedGpuType = data.gpuType
        setApiKeyForLogs(data.vastApiKey)
        // Remove automatic switch to success page - keep DeploymentStatus visible
        // setShowDeploymentSuccess(true)
        // Clear sensitive data after successful deployment
        clearData()
        
        // Track instance for analysis
        setTimeout(async () => {
          try {
            console.log('🔍 Starting instance tracking with data:', {
              instanceId: result.instance.id,
              hasApiKey: !!storedApiKey,
              apiKeyLength: storedApiKey?.length,
              proverAddress: storedProverAddress,
              gpuType: storedGpuType,
              instanceData: result.instance
            })
            
            await instanceTracker.trackInstance(result.instance.id, storedApiKey, {
              proverAddress: storedProverAddress,
              gpuType: storedGpuType,
              success: true,
              deploymentLogs: [...deploymentLogs]
            })
          } catch (error) {
            console.error('Failed to track instance:', error)
          }
        }, 2000) // Track after 2 seconds
        
        // Fetch initial logs after successful deployment
        setTimeout(() => {
          fetchInstanceLogs(result.instance.id)
        }, 5000) // Wait 5 seconds for instance to start generating logs
      }
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown deployment error'
      setDeploymentProgress({
        step: 'error',
        message: errorMessage,
        progress: 0,
        status: 'error'
      })
      setDeploymentResult({
        success: false,
        error: errorMessage,
        logs: deploymentLogs
      })
    } finally {
      setIsDeploying(false)
    }
  }

  // Function to fetch instance logs
  const fetchInstanceLogs = async (instanceId: string) => {
    console.log(`🔍 fetchInstanceLogs called with instanceId: ${instanceId}, apiKeyForLogs: ${apiKeyForLogs ? 'present' : 'missing'}, isFetchingLogs: ${isFetchingLogs}`)
    
    if (!apiKeyForLogs || !instanceId || isFetchingLogs) {
      console.log('⏹️ Skipping log fetch - missing requirements')
      return
    }
    
    setIsFetchingLogs(true)
    try {
      console.log(`📋 Fetching logs for instance ${instanceId}`)
      const result = await deploymentService.getInstanceLogs(apiKeyForLogs, instanceId)
      
      console.log('📋 Log fetch result:', { success: result.success, hasLogs: !!result.logs, error: result.error })
      
      if (result.success && result.logs) {
        const logLines = result.logs.split('\n').filter(line => line.trim())
        console.log(`📋 Found ${logLines.length} log lines`)
        setDeploymentLogs(prev => {
          // Add timestamp for new logs
          const timestamp = new Date().toLocaleTimeString()
          const newLogs = [...prev, `📋 [${timestamp}] Updated logs:`, ...logLines]
          console.log(`📋 Total logs after update: ${newLogs.length}`)
          return newLogs
        })
        console.log('✅ Logs fetched successfully')
      } else {
        console.warn('⚠️ No logs available yet:', result.error)
        const timestamp = new Date().toLocaleTimeString()
        setDeploymentLogs(prev => [...prev, `⚠️ [${timestamp}] Logs not available yet: ${result.error || 'Instance may still be starting'}`])
      }
    } catch (error) {
      console.error('🚨 Failed to fetch logs:', error)
      const timestamp = new Date().toLocaleTimeString()
      setDeploymentLogs(prev => [...prev, `❌ [${timestamp}] Failed to fetch logs: ${error instanceof Error ? error.message : 'Unknown error'}`])
    } finally {
      setIsFetchingLogs(false)
    }
  }

  // Auto-refresh logs for successful deployments
  useEffect(() => {
    let interval: NodeJS.Timeout | undefined
    
    if (deploymentResult?.success && deploymentInstance?.id && apiKeyForLogs) {
      // Auto-refresh logs every 30 seconds for successful deployments
      interval = setInterval(() => {
        fetchInstanceLogs(deploymentInstance.id)
      }, 30000)
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [deploymentResult?.success, deploymentInstance?.id, apiKeyForLogs])

  // Success page cleanup handler
  const handleReturnHome = () => {
    clearData()
    navigate('/')
  }

  const handleRetryDeployment = () => {
    handleDeploy()
  }

  const handleCloseDeployment = () => {
    setDeploymentProgress(undefined)
    setDeploymentInstance(undefined)
    setDeploymentLogs([])
    setDeploymentResult(undefined)
    setApiKeyForLogs('') // Clear API key for logs when closing
  }

  const handleFeedbackSubmit = async (instanceId: string, worked: boolean, notes: string) => {
    try {
      console.log(`📝 User feedback for ${instanceId}: ${worked ? 'WORKED' : 'FAILED'} - ${notes}`)
      
      // Update the instance tracker with user feedback
      await instanceTracker.updateUserFeedback(instanceId, worked, notes)
      
    } catch (error) {
      console.error('Failed to submit user feedback:', error)
    }
  }

  // Show deployment status
  if (isDeploying || deploymentProgress) {
    return (
      <div className="min-h-screen bg-bg-default">
        <div className="w-full px-4" style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div className="py-8">
            <DeploymentStatus 
              isDeploying={isDeploying}
              progress={deploymentProgress}
              instance={deploymentInstance}
              logs={deploymentLogs}
              onRetry={deploymentResult?.success === false ? handleRetryDeployment : undefined}
              onClose={!isDeploying ? handleCloseDeployment : undefined}
              onRefreshLogs={deploymentInstance && apiKeyForLogs ? () => fetchInstanceLogs(deploymentInstance.id) : undefined}
              isFetchingLogs={isFetchingLogs}
              onFeedbackSubmit={handleFeedbackSubmit}
            />
          </div>
        </div>
      </div>
    )
  }

  // Show success page
  if (showDeploymentSuccess && deploymentResult) {
    return (
      <div className="min-h-screen bg-bg-default">
        <div className="w-full px-4" style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div className="py-8">
            {/* Success Header */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-status-success rounded-full mb-6">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <h1 className="font-oracle text-3xl font-bold text-text-primary mb-4">
                Prover Successfully Deployed!
              </h1>
              <p className="font-viafont text-base text-text-secondary max-w-2xl mx-auto">
                Your credentials have been securely cleared from this browser. Your prover is now running and earning rewards.
              </p>
            </div>

            {/* Success Details Card */}
            <div className="max-w-2xl mx-auto">
              <div className="p-6 rounded-none border border-border-default bg-bg-default mb-8">
                <h3 className="font-oracle text-lg font-medium text-text-primary mb-4">
                  Deployment Details
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="font-viafont text-sm text-text-secondary">Instance ID:</span>
                    <span className="font-viafont text-sm text-text-primary">{deploymentInstance?.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-viafont text-sm text-text-secondary">Status:</span>
                    <span className="font-viafont text-sm text-status-success">Running</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-viafont text-sm text-text-secondary">Prover Address:</span>
                    <span className="font-viafont text-sm text-text-primary font-mono">{data.proverAddress.slice(0, 10)}...{data.proverAddress.slice(-8)}</span>
                  </div>
                </div>
              </div>

              {/* Next Steps Card */}
              <div className="p-6 rounded-none border border-border-default bg-bg-default mb-8">
                <h3 className="font-oracle text-lg font-medium text-text-primary mb-4">
                  Next Steps
                </h3>
                <p className="font-viafont text-sm text-text-secondary mb-4">
                  You can monitor performance and rewards on the Succinct dashboard.
                </p>
                <button
                  onClick={handleReturnHome}
                  className="inline-flex items-center justify-center h-10 px-4 py-2 rounded-none bg-succinct-pink text-white text-sm font-medium font-viafont transition-colors duration-200 hover:bg-opacity-80"
                >
                  Return to Home
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <WizardLayout
        heading="No-Code Prover Deployment"
        subheading="Complete the required tasks on each platform, then provide your credentials for No-Code Prover Deployment."
        steps={wizardSteps}
        currentStepIndex={currentStep}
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

        {/* Step 1: Succinct Setup */}
        {currentStep === 0 && (
          <div className="max-w-4xl mx-auto">
            <div className="p-6 rounded-none border border-border-default bg-bg-default">
              <h3 className="font-oracle text-lg font-medium text-text-primary mb-4">
                Succinct Setup & Configuration
              </h3>
              <p className="font-viafont text-sm text-text-secondary mb-8">
                Complete the required tasks on the Succinct platform, then paste the credentials below. Your progress will be saved automatically in this browser.
              </p>

                        {/* Checklist Items */}
          <div className="space-y-4 mb-8">
            <ChecklistItem
              title="Create your prover"
              description="Set up your prover on Succinct network"
              isCompleted={data.step1Completed.createProver}
              onToggle={() => updateStep1Completion({ createProver: !data.step1Completed.createProver })}
              externalLink={EXTERNAL_LINKS.STAKING_PORTAL}
              externalLinkText="→ Open Succinct Staking Platform"
              tutorialTitle="How to create a Prover"
              tutorialIframe={TUTORIALS.CREATE_PROVER}
            />

            <ChecklistItem
              title="Stake 1000 testPROVE tokens"
              description="Stake tokens to activate your prover"
              isCompleted={data.step1Completed.stakeTokens}
              onToggle={() => updateStep1Completion({ stakeTokens: !data.step1Completed.stakeTokens })}
              externalLink={EXTERNAL_LINKS.STAKING_PORTAL}
              externalLinkText="→ Open Succinct Staking Platform"
              tutorialTitle="Stake your Prove"
              tutorialIframe={TUTORIALS.STAKE_TOKENS}
            />

            <ChecklistItem
              title="Delegate to a fresh wallet"
              description="Create and delegate to new wallet"
              isCompleted={data.step1Completed.delegateWallet}
              onToggle={() => updateStep1Completion({ delegateWallet: !data.step1Completed.delegateWallet })}
              externalLink={EXTERNAL_LINKS.STAKING_PORTAL}
              externalLinkText="→ Open Succinct Staking Platform"
              tutorialTitle="Delegate Prover Signer"
              tutorialIframe={TUTORIALS.DELEGATE_WALLET}
            />
          </div>

              {/* Input Fields */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
                <div>
                  <label className="block font-viafont text-sm font-medium text-text-primary mb-2">
                    Prover Address
                  </label>
                  <input
                    type="text"
                    value={data.proverAddress}
                    onChange={(e) => updateData({ proverAddress: e.target.value })}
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
                      onChange={(e) => updateData({ privateKey: e.target.value })}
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

              {/* Continue Button */}
              <div className="flex justify-end">
                <button
                  onClick={() => setCurrentStep(1)}
                  disabled={!canContinueToStep2}
                  className="inline-flex items-center justify-center h-10 px-6 py-2 rounded-none bg-succinct-pink text-white text-sm font-medium font-viafont transition-all duration-200 hover:bg-opacity-80 disabled:pointer-events-none disabled:opacity-50"
                >
                  <span>Continue to Vast.ai Setup</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Vast.ai Setup */}
        {currentStep === 1 && (
          <div className="max-w-4xl mx-auto">
            <div className="p-6 rounded-none border border-border-default bg-bg-default">
              <h3 className="font-oracle text-lg font-medium text-text-primary mb-4">
                GPU Provider Setup
              </h3>
              <p className="font-viafont text-sm text-text-secondary mb-8">
                To run your prover, you need GPU resources. Get your API key from Vast.ai.
              </p>

              {/* Checklist Items */}
              <div className="space-y-4 mb-8">
                <ChecklistItem
                  title="Go to Vast.ai and create account"
                  description="Create account on cloud.vast.ai"
                  isCompleted={data.step2Completed.createAccount}
                  onToggle={() => updateStep2Completion({ createAccount: !data.step2Completed.createAccount })}
                  externalLink={EXTERNAL_LINKS.VAST_AI}
                  externalLinkText="→ cloud.vast.ai"
                />

                <ChecklistItem
                  title="Add billing method"
                  description="Add credit card for GPU billing"
                  isCompleted={data.step2Completed.addBilling}
                  onToggle={() => updateStep2Completion({ addBilling: !data.step2Completed.addBilling })}
                  externalLink={EXTERNAL_LINKS.VAST_AI}
                  externalLinkText="→ cloud.vast.ai"
                  tutorialTitle="Vast Add Billing Details"
                  tutorialIframe={TUTORIALS.ADD_BILLING}
                />

                <ChecklistItem
                  title="Generate API key"
                  description="Create API key for deployment"
                  isCompleted={data.step2Completed.generateApiKey}
                  onToggle={() => updateStep2Completion({ generateApiKey: !data.step2Completed.generateApiKey })}
                  externalLink={EXTERNAL_LINKS.VAST_AI}
                  externalLinkText="→ cloud.vast.ai"
                  tutorialTitle="Vast API key"
                  tutorialIframe={TUTORIALS.GENERATE_API_KEY}
                />
              </div>

              {/* API Key Input */}
              <div className="max-w-md mb-10">
                <label className="block font-viafont text-sm font-medium text-text-primary mb-2">
                  Vast.ai API Key
                </label>
                <div className="relative">
                  <input
                    type={showApiKey ? "text" : "password"}
                    value={data.vastApiKey}
                    onChange={(e) => updateData({ vastApiKey: e.target.value })}
                    placeholder="Your Vast.ai API key"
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
                {errors.vastApiKey && (
                  <p className="font-viafont text-xs text-status-danger mt-1">{errors.vastApiKey}</p>
                )}
              </div>

              {/* GPU Selection */}
              <div className="max-w-md mb-10">
                <label className="block font-viafont text-sm font-medium text-text-primary mb-2">
                  GPU Type
                </label>
                <select
                  value={data.gpuType}
                  onChange={(e) => updateData({ gpuType: e.target.value })}
                  className="w-full h-10 px-4 border border-border-default bg-bg-default font-viafont text-sm focus:outline-none focus:border-succinct-pink transition-colors duration-200 rounded-none"
                >
                  <option value="rtx3090">RTX 3090</option>
                  <option value="rtx4090">RTX 4090</option>
                </select>
                <p className="font-viafont text-xs text-text-secondary mt-1">
                  Select GPU type for your prover deployment
                </p>
              </div>

              {/* Navigation Buttons */}
              <div className="flex justify-between">
                <button
                  onClick={() => setCurrentStep(0)}
                  className="inline-flex items-center justify-center h-10 px-4 py-2 rounded-none border border-border-default bg-bg-default text-text-primary text-sm font-medium font-viafont transition-colors duration-200 hover:bg-bg-subtle"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  <span>Back to Succinct Setup</span>
                </button>

                <button
                  onClick={() => setCurrentStep(2)}
                  disabled={!canContinueToStep3}
                  className="inline-flex items-center justify-center h-10 px-6 py-2 rounded-none bg-succinct-pink text-white text-sm font-medium font-viafont transition-all duration-200 hover:bg-opacity-80 disabled:pointer-events-none disabled:opacity-50"
                >
                  <span>Continue to Deploy</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Deploy */}
        {currentStep === 2 && (
          <div className="max-w-4xl mx-auto">
            <div className="p-6 rounded-none border border-border-default bg-bg-default">
              <h3 className="font-oracle text-lg font-medium text-text-primary mb-4">
                Deploy Your Prover
              </h3>
              <p className="font-viafont text-sm text-text-secondary mb-8">
                Review your configuration and deploy your prover with one click. Your credentials will be automatically cleared after deployment.
              </p>

              {/* Configuration Summary */}
              <div className="space-y-4 mb-8">
                <div className="flex justify-between items-center py-3 border-b border-border-subtle">
                  <span className="font-viafont text-sm text-text-secondary">Prover Address:</span>
                  <span className="font-viafont text-sm text-text-primary font-mono">{data.proverAddress.slice(0, 10)}...{data.proverAddress.slice(-8)}</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-border-subtle">
                  <span className="font-viafont text-sm text-text-secondary">Private Key:</span>
                  <span className="font-viafont text-sm text-text-primary">•••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-border-subtle">
                  <span className="font-viafont text-sm text-text-secondary">Vast.ai API Key:</span>
                  <span className="font-viafont text-sm text-text-primary">••••••••••••••••••••••••••••••••</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-border-subtle">
                  <span className="font-viafont text-sm text-text-secondary">GPU Type:</span>
                  <span className="font-viafont text-sm text-text-primary">{data.gpuType.toUpperCase()}</span>
                </div>
              </div>

              {/* Deploy Button */}
              <div className="flex justify-between">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="inline-flex items-center justify-center h-10 px-4 py-2 rounded-none border border-border-default bg-bg-default text-text-primary text-sm font-medium font-viafont transition-colors duration-200 hover:bg-bg-subtle"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  <span>Back to Vast.ai Setup</span>
                </button>

                <button
                  onClick={handleDeploy}
                  disabled={!isReadyForDeployment}
                  className="inline-flex items-center justify-center h-10 px-6 py-2 rounded-none bg-succinct-pink text-white text-sm font-medium font-viafont transition-all duration-200 hover:bg-opacity-80 disabled:pointer-events-none disabled:opacity-50"
                >
                  <span>Deploy Prover</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </WizardLayout>
    </>
  )
} 