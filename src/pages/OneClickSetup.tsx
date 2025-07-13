import { useState } from 'react'
import { ArrowLeft, Zap, AlertCircle, ExternalLink } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, CardContent, CardTitle } from '../components/common'
import { DeploymentStatus } from '../components/deployment/DeploymentStatus'
import { deploymentService } from '../services/deployment'
import type { DeploymentResult } from '../services/deployment'
import type { DeploymentProgress, VastAIInstance } from '../services/vastai-proxy'

export function OneClickSetup() {
  const navigate = useNavigate()
  const [apiKey, setApiKey] = useState('')
  const [proverAddress, setProverAddress] = useState('')
  const [privateKey, setPrivateKey] = useState('')
  const [selectedGpu, setSelectedGpu] = useState('')
  const [isDeploying, setIsDeploying] = useState(false)
  const [errors, setErrors] = useState<{[key: string]: string}>({})
  const [deploymentProgress, setDeploymentProgress] = useState<DeploymentProgress | undefined>()
  const [deploymentInstance, setDeploymentInstance] = useState<VastAIInstance | undefined>()
  const [deploymentLogs, setDeploymentLogs] = useState<string[]>([])
  const [deploymentResult, setDeploymentResult] = useState<DeploymentResult | undefined>()

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {}
    
    if (!apiKey.trim()) {
      newErrors.apiKey = 'API key is required'
    } else if (apiKey.length < 32) {
      newErrors.apiKey = 'API key appears to be too short'
    }
    
    if (!proverAddress.trim()) {
      newErrors.proverAddress = 'Prover address is required'
    } else if (!proverAddress.startsWith('0x') || proverAddress.length !== 42) {
      newErrors.proverAddress = 'Please enter a valid Ethereum address (0x...)'
    }
    
    // Private key is optional - if provided, validate it
    if (privateKey.trim()) {
      const trimmedKey = privateKey.trim()
      const isValidWithPrefix = trimmedKey.startsWith('0x') && trimmedKey.length === 66
      const isValidWithoutPrefix = !trimmedKey.startsWith('0x') && trimmedKey.length === 64
      const isHexOnly = /^[0-9a-fA-F]+$/.test(trimmedKey.replace('0x', ''))
      
      if (!isValidWithPrefix && !isValidWithoutPrefix) {
        newErrors.privateKey = 'Please enter a valid private key (64 hex characters, with or without 0x prefix)'
      } else if (!isHexOnly) {
        newErrors.privateKey = 'Private key must contain only hexadecimal characters (0-9, a-f, A-F)'
      }
    }
    
    if (!selectedGpu) {
      newErrors.selectedGpu = 'Please select a GPU type'
    }
    
    // SSH key is now handled automatically by ghost-key system
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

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
          apiKey,
          proverAddress,
          gpuType: selectedGpu,
          privateKey: privateKey.trim() || undefined
        },
        (progress) => {
          setDeploymentProgress(progress)
          if (progress.status === 'completed' && progress.step === 'creation') {
            // Try to get instance details when created
            deploymentService.getDeploymentStatus(apiKey, progress.details || '')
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

  const handleApiKeyChange = (value: string) => {
    setApiKey(value)
    if (errors.apiKey) {
      setErrors(prev => ({ ...prev, apiKey: '' }))
    }
  }

  const handleProverAddressChange = (value: string) => {
    setProverAddress(value)
    if (errors.proverAddress) {
      setErrors(prev => ({ ...prev, proverAddress: '' }))
    }
  }

  const handlePrivateKeyChange = (value: string) => {
    setPrivateKey(value)
    if (errors.privateKey) {
      setErrors(prev => ({ ...prev, privateKey: '' }))
    }
  }

  const handleGpuChange = (value: string) => {
    setSelectedGpu(value)
    if (errors.selectedGpu) {
      setErrors(prev => ({ ...prev, selectedGpu: '' }))
    }
  }

  // SSH key handling removed - now automatic via ghost-key system

  const handleRetryDeployment = () => {
    handleDeploy()
  }

  const handleCloseDeployment = () => {
    setDeploymentProgress(undefined)
    setDeploymentInstance(undefined)
    setDeploymentLogs([])
    setDeploymentResult(undefined)
  }

  const isFormValid = apiKey && proverAddress && selectedGpu && Object.keys(errors).length === 0
  const showDeploymentStatus = deploymentProgress || deploymentResult

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-container mx-auto px-gutter py-xxl">
        {/* Header */}
        <div className="flex items-center mb-xl">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="mr-md"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>

        <div className="max-w-2xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-xxl">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-success-green/10 border border-success-green mb-md">
              <Zap className="w-8 h-8 text-success-green" />
            </div>
            
            <h1 className="font-oracle text-heading-main text-black mb-md">
              One-Click Prover Setup
            </h1>
            
            <p className="font-viafont text-body text-dark-gray mb-xl">
              Deploy a real Succinct Prover to Vast.ai cloud infrastructure in minutes. 
              Just provide your API key, prover address, SSH key, and select your GPU.
            </p>

            <div className="flex flex-wrap justify-center gap-md mb-xl font-viafont text-caption">
              <div className="flex items-center space-x-2 text-success-green">
                <Zap className="w-4 h-4" />
                <span>Real Deployment</span>
              </div>
              <div className="flex items-center space-x-2 text-success-green">
                <Zap className="w-4 h-4" />
                <span>4 Fields Only</span>
              </div>
              <div className="flex items-center space-x-2 text-success-green">
                <Zap className="w-4 h-4" />
                <span>Direct Billing</span>
              </div>
            </div>
          </div>

          {/* Setup Form */}
          <Card>
            <CardContent className="p-xl">
              <CardTitle className="mb-xl">Deploy Your Prover</CardTitle>
              
              <div className="space-y-xl">
                {/* API Key Instructions and Input */}
                <div>
                  <label className="block font-viafont text-body text-black mb-sm">
                    Vast.ai API Key
                  </label>
                  
                  {/* Comprehensive Instructions */}
                  <div className="bg-blue-50 border border-blue-200 p-md mb-md">
                    <h4 className="font-viafont text-caption font-medium text-blue-900 mb-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-2" />
                      Step-by-Step: Get Your Vast.ai API Key
                    </h4>
                    

                    
                    <div className="space-y-md">
                      <div className="bg-white p-sm border border-blue-100">
                        <h5 className="font-viafont text-caption font-medium text-blue-900 mb-1">Step 1: Create Vast.ai Account</h5>
                        <p className="font-viafont text-caption text-blue-800 mb-2">
                          Visit <a href="https://vast.ai" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center">vast.ai <ExternalLink className="w-3 h-3 ml-1" /></a> and click "Sign Up" to create your account.
                        </p>
                      </div>
                      
                      <div className="bg-white p-sm border border-blue-100">
                        <h5 className="font-viafont text-caption font-medium text-blue-900 mb-1">Step 2: Set Up Billing (REQUIRED)</h5>
                        <p className="font-viafont text-caption text-blue-800 mb-2">
                          ⚠️ <strong>Must complete before generating API key:</strong>
                        </p>
                        <ul className="font-viafont text-caption text-blue-800 ml-md space-y-1">
                          <li>• Go to Account → Billing</li>
                          <li>• Add a credit card or deposit funds</li>
                          <li>• Verify your payment method works</li>
                          <li>• <strong>Add at least $5-10 for deployment costs</strong></li>
                        </ul>
                      </div>
                      
                      <div className="bg-red-50 border border-red-200 p-sm border-l-4 border-l-red-500">
                        <h5 className="font-viafont text-caption font-medium text-red-900 mb-1">🚨 Common Issue: Insufficient Credit</h5>
                        <p className="font-viafont text-caption text-red-800 mb-2">
                          Most deployment failures are due to insufficient account balance. Ensure:
                        </p>
                        <ul className="font-viafont text-caption text-red-800 ml-md space-y-1">
                          <li>• Your account has active billing setup</li>
                          <li>• Minimum $5-10 balance for GPU rentals</li>
                          <li>• Credit card is not expired or declined</li>
                        </ul>
                      </div>
                      
                      <div className="bg-white p-sm border border-blue-100">
                        <h5 className="font-viafont text-caption font-medium text-blue-900 mb-1">Step 3: Generate API Key</h5>
                        <p className="font-viafont text-caption text-blue-800 mb-2">
                          Navigate to <a href="https://vast.ai/console/cli/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center">Console → CLI/API <ExternalLink className="w-3 h-3 ml-1" /></a>
                        </p>
                        <ul className="font-viafont text-caption text-blue-800 ml-md space-y-1">
                          <li>• Scroll to "Login / Set API Key" section</li>
                          <li>• Copy the command that looks like: <code className="bg-gray-100 px-1">vastai set api-key xxxxxxxxxx</code></li>
                          <li>• The long string after "api-key" is your API key</li>
                        </ul>
                      </div>
                      
                      <div className="bg-white p-sm border border-yellow-100 border-l-4 border-l-yellow-500">
                        <h5 className="font-viafont text-caption font-medium text-yellow-900 mb-1">⚠️ Security Note</h5>
                        <p className="font-viafont text-caption text-yellow-800">
                          Your API key grants full access to your Vast.ai account. Keep it secure and never share it publicly.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => handleApiKeyChange(e.target.value)}
                    placeholder="Enter your Vast.ai API key"
                    className={`w-full p-md border font-viafont text-body placeholder:text-dark-gray focus:outline-none focus:ring-2 focus:border-transparent ${
                      errors.apiKey 
                        ? 'border-red-500 focus:ring-red-500' 
                        : 'border-light-gray focus:ring-success-green'
                    }`}
                  />
                  {errors.apiKey && (
                    <p className="font-viafont text-caption text-red-600 mt-1">{errors.apiKey}</p>
                  )}
                </div>

                {/* Prover Address */}
                <div>
                  <label className="block font-viafont text-body text-black mb-sm">
                    Prover Address
                  </label>
                  <p className="font-viafont text-caption text-dark-gray mb-sm">
                    The address you used to stake tokens on the Succinct platform
                  </p>
                  <input
                    type="text"
                    value={proverAddress}
                    onChange={(e) => handleProverAddressChange(e.target.value)}
                    placeholder="0x..."
                    className={`w-full p-md border font-viafont text-body placeholder:text-dark-gray focus:outline-none focus:ring-2 focus:border-transparent ${
                      errors.proverAddress 
                        ? 'border-red-500 focus:ring-red-500' 
                        : 'border-light-gray focus:ring-success-green'
                    }`}
                  />
                  {errors.proverAddress && (
                    <p className="font-viafont text-caption text-red-600 mt-1">{errors.proverAddress}</p>
                  )}
                </div>

                {/* Private Key */}
                <div>
                  <label className="block font-viafont text-body text-black mb-sm">
                    Private Key <span className="text-dark-gray font-normal">(Optional - for fully automated setup)</span>
                  </label>
                  
                  <div className="bg-blue-50 border border-blue-200 p-sm mb-sm">
                    <h4 className="font-viafont text-caption font-medium text-blue-900 mb-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-2" />
                      Two Setup Options Available:
                    </h4>
                    <div className="space-y-2">
                      <div className="bg-green-50 border border-green-200 p-sm">
                        <p className="font-viafont text-caption text-green-800">
                          <strong>🤖 Fully Automated (Recommended):</strong> Provide your private key and the entire setup runs automatically - no SSH needed!
                        </p>
                      </div>
                      <div className="bg-yellow-50 border border-yellow-200 p-sm">
                        <p className="font-viafont text-caption text-yellow-800">
                          <strong>🔧 Manual Setup:</strong> Leave this field empty and SSH into the instance to complete setup manually (5 minutes)
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-red-50 border border-red-200 p-sm mb-sm border-l-4 border-l-red-500">
                    <h5 className="font-viafont text-caption font-medium text-red-900 mb-1">🔐 Security Important:</h5>
                    <p className="font-viafont text-caption text-red-800">
                      <strong>Only use testnet private keys!</strong> Never use mainnet wallet keys. Create a fresh wallet specifically for this prover with only testnet tokens.
                    </p>
                  </div>
                  
                  <input
                    type="password"
                    value={privateKey}
                    onChange={(e) => handlePrivateKeyChange(e.target.value)}
                    placeholder="0x... (optional - leave empty for manual setup)"
                    className={`w-full p-md border font-viafont text-body placeholder:text-dark-gray focus:outline-none focus:ring-2 focus:border-transparent ${
                      errors.privateKey 
                        ? 'border-red-500 focus:ring-red-500' 
                        : 'border-light-gray focus:ring-success-green'
                    }`}
                  />
                  {errors.privateKey && (
                    <p className="font-viafont text-caption text-red-600 mt-1">{errors.privateKey}</p>
                  )}
                </div>

                {/* SSH key now handled automatically by ghost-key system */}

                {/* GPU Selection */}
                <div>
                  <label className="block font-viafont text-body text-black mb-sm">
                    Preferred GPU Type
                  </label>
                  <p className="font-viafont text-caption text-dark-gray mb-sm">
                    Select your preferred GPU. If unavailable, we'll automatically find the best alternative.
                  </p>
                  
                  <div className="bg-green-50 border border-green-200 p-sm mb-sm">
                    <p className="font-viafont text-caption text-green-800">
                      🐳 <strong>Docker Container Deployment:</strong> We deploy using official Succinct Docker images for fast, reliable setup. No manual configuration needed - everything is automated!
                    </p>
                  </div>
                  
                  <select
                    value={selectedGpu}
                    onChange={(e) => handleGpuChange(e.target.value)}
                    className={`w-full p-md border font-viafont text-body focus:outline-none focus:ring-2 focus:border-transparent ${
                      errors.selectedGpu 
                        ? 'border-red-500 focus:ring-red-500' 
                        : 'border-light-gray focus:ring-success-green'
                    }`}
                  >
                    <option value="">Select preferred GPU type...</option>
                    <optgroup label="🔥 High Performance (Recommended)">
                      <option value="rtx4090">RTX 4090 (Best Performance, ~$0.45/hr)</option>
                      <option value="rtx4080">RTX 4080 (Excellent, ~$0.35/hr)</option>
                    </optgroup>
                    <optgroup label="⚡ Great Performance">
                      <option value="rtx4070">RTX 4070 (Available Now, ~$0.06/hr)</option>
                      <option value="rtx3090">RTX 3090 (Popular Choice, ~$0.30/hr)</option>
                      <option value="rtx3080">RTX 3080 (Reliable, ~$0.25/hr)</option>
                      <option value="rtx3070">RTX 3070 (Budget Friendly, ~$0.20/hr)</option>
                    </optgroup>
                    <optgroup label="🏢 Professional/Workstation">
                      <option value="a5000">RTX A5000 (Professional, ~$0.50/hr)</option>
                      <option value="a6000">RTX A6000 (Workstation, ~$0.75/hr)</option>
                      <option value="a100">A100 (Enterprise, ~$1.20/hr)</option>
                    </optgroup>
                    <optgroup label="💰 Budget Options">
                      <option value="rtx3060">RTX 3060 (Entry Level, ~$0.15/hr)</option>
                      <option value="rtx2080">RTX 2080 (Older but Capable, ~$0.20/hr)</option>
                      <option value="gtx1080">GTX 1080 (Basic, ~$0.12/hr)</option>
                    </optgroup>
                  </select>
                  {errors.selectedGpu && (
                    <p className="font-viafont text-caption text-red-600 mt-1">{errors.selectedGpu}</p>
                  )}
                  
                  <div className="mt-sm p-sm bg-blue-50 border border-blue-200">
                    <p className="font-viafont text-caption text-blue-800">
                      💡 <strong>Tip:</strong> RTX 3090 offers excellent performance for proving at competitive prices. RTX 4070 and RTX 5090 are also great options. All deployments use official Succinct Docker containers with auto-setup.
                    </p>
                  </div>
                </div>

                {/* Deploy Button */}
                <div className="pt-md">
                  <Button
                    size="lg"
                    className="w-full bg-success-green hover:bg-success-green/90 text-white"
                    onClick={handleDeploy}
                    disabled={!isFormValid || isDeploying}
                  >
                    {isDeploying ? (
                      <>
                        <Zap className="w-5 h-5 mr-2 animate-spin" />
                        Deploying Container...
                      </>
                    ) : (
                      <>
                        <Zap className="w-5 h-5 mr-2" />
                        Deploy Docker Container
                      </>
                    )}
                  </Button>
                  
                  {!isFormValid && (
                    <p className="font-viafont text-caption text-dark-gray text-center mt-sm">
                      Please fill in all fields to deploy your prover
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Deployment Status */}
          {showDeploymentStatus && (
            <DeploymentStatus
              isDeploying={isDeploying}
              progress={deploymentProgress}
              instance={deploymentInstance}
              logs={deploymentLogs}
              onRetry={deploymentResult?.success === false ? handleRetryDeployment : undefined}
              onClose={!isDeploying ? handleCloseDeployment : undefined}
            />
          )}

          {/* Important Notes */}
          <div className="mt-xl bg-yellow-50 border border-yellow-200 p-md">
            <h4 className="font-viafont text-caption font-medium text-yellow-900 mb-sm flex items-center">
              <AlertCircle className="w-4 h-4 mr-2" />
              Important Notes:
            </h4>
            <ul className="font-viafont text-caption text-yellow-800 space-y-1 ml-md">
              <li>• You'll be billed directly by Vast.ai for GPU usage</li>
              <li>• Make sure your Vast.ai account has sufficient balance</li>
              <li>• The prover will start automatically once deployed</li>
              <li>• You can monitor your instance in the Vast.ai dashboard</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
} 