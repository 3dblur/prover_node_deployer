import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { StepContent } from '../components/wizard'
import { CompletionPage } from '../components/wizard/CompletionPage'
import { ErrorModal } from '../components/common'
import { ExpertModePanel } from '../components/expert'
import { useSimulatorStore } from '../store/simulatorStore'
import { useGamificationStore } from '../store/gamificationStore'
import { ChevronLeft, ChevronRight, Clock, CheckCircle, ClipboardList, UserPlus, Settings, Server } from 'lucide-react'

export function SimulatorWizard() {
  const { mode } = useParams<{ mode: string }>()
  const navigate = useNavigate()
  const { 
    setMode, 
    getCurrentStep, 
    nextStep, 
    prevStep, 
    getFilteredSteps, 
    getMainSteps,
    getSubSteps,
    isCompleted,
    getElapsedTime,
    getProgress,
    currentStepIndex,
    isExpertMode,
    errorModalOpen,
    currentError,
    closeErrorModal,
    errors,
    mode: currentMode
  } = useSimulatorStore()
  
  const { } = useGamificationStore()

  // Initialize mode on mount
  useEffect(() => {
    if (mode && ['local', 'cloud', 'expert'].includes(mode)) {
      setMode(mode as 'local' | 'cloud' | 'expert')
    }
  }, [mode, setMode])

  const currentStep = getCurrentStep()
  const filteredSteps = getFilteredSteps()
  const elapsedTime = getElapsedTime()
  
  if (!currentStep) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Invalid Setup Mode</h2>
          <p className="text-gray-600 mb-6">Please select a valid setup mode.</p>
          <button
            onClick={() => navigate('/')}
            className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700"
          >
            Return Home
          </button>
        </div>
      </div>
    )
  }

  // Show completion page if all steps are done
  if (isCompleted()) {
    return <CompletionPage />
  }

  // DYNAMIC STEP CONFIGURATION BASED ON MODE
  const getStepsConfiguration = () => {
    if (currentMode === 'cloud') {
      // Cloud mode: 3 main steps with substeps
      const mainSteps = getMainSteps()
      return mainSteps.map((mainStep, index) => {
        const subSteps = getSubSteps(mainStep.id)
        const isMainStepActive = currentStep?.mainStepId === mainStep.id || currentStep?.id === mainStep.id
        const isMainStepCompleted = subSteps.every(sub => sub.isCompleted)
        
        return {
          id: mainStep.id,
          title: mainStep.title,
          description: mainStep.description,
          icon: index === 0 ? ClipboardList : index === 1 ? Server : Settings,
          status: isMainStepCompleted ? 'completed' : isMainStepActive ? 'active' : 'pending',
          subSteps: subSteps.map(subStep => ({
            id: subStep.id,
            title: subStep.title,
            description: subStep.description,
            isCompleted: subStep.isCompleted,
            isActive: currentStep?.id === subStep.id
          }))
        }
      })
    } else {
      // Local mode: Original 3-step configuration
      return [
        {
          id: 'local-requirements-check',
          title: 'Requirements & Prerequisites',
          description: 'Verify setup requirements',
          icon: ClipboardList,
          status: currentStep?.id === 'local-requirements-check' ? 'active' : 
                  filteredSteps.find(s => s.id === 'local-requirements-check')?.isCompleted ? 'completed' : 'pending'
        },
        {
          id: 'local-create-stake-prover',
          title: 'Create & Stake Prover',
          description: 'Set up prover & stake tokens',
          icon: UserPlus,
          status: currentStep?.id === 'local-create-stake-prover' ? 'active' : 
                  filteredSteps.find(s => s.id === 'local-create-stake-prover')?.isCompleted ? 'completed' : 'pending'
        },
        {
          id: 'local-setup-run-prover',
          title: 'Setup & Run Prover',
          description: 'Download, configure & start prover',
          icon: Settings,
          status: currentStep?.id === 'local-setup-run-prover' ? 'active' : 
                  filteredSteps.find(s => s.id === 'local-setup-run-prover')?.isCompleted ? 'completed' : 'pending'
        }
      ]
    }
  }
  
  const steps = getStepsConfiguration()

  const getStepColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500 text-white border-green-500'
      case 'active': return 'bg-primary-600 text-white border-primary-600'
      default: return 'bg-gray-200 text-gray-600 border-gray-300'
    }
  }

  const getStepBorderColor = (status: string) => {
    switch (status) {
      case 'completed': return 'border-green-500 bg-green-50'
      case 'active': return 'border-primary-600 bg-primary-50'
      default: return 'border-gray-200 bg-gray-50'
    }
  }

  return (
    <div className="container mx-auto px-4 py-3">
      {/* Step Progress Indicator - NEW SIMPLIFIED 3-STEP DESIGN */}
      <div className="mb-4">
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Succinct Prover Setup</h2>
              <p className="text-sm text-gray-600">Follow these 3 simple steps to get your prover running</p>
            </div>
            {elapsedTime && (
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Clock className="w-4 h-4" />
                <span>{elapsedTime} elapsed</span>
              </div>
            )}
          </div>
          
          {/* 3-Step Linear Flow */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {steps.map((step, index) => {
              const StepIcon = step.icon
              const isActive = step.status === 'active'
              const isCompleted = step.status === 'completed'
              
              return (
                <div
                  key={step.id}
                  className={`relative p-4 rounded-lg border-2 transition-all ${getStepBorderColor(step.status)}`}
                >
                  {/* Step Number & Icon */}
                  <div className="flex items-center space-x-3 mb-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${getStepColor(step.status)}`}>
                      {isCompleted ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        <span className="font-bold text-sm">{index + 1}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 text-sm">{step.title}</h3>
                      <p className="text-xs text-gray-600">{step.description}</p>
                    </div>
                    {/* Step Icon */}
                    <StepIcon className={`w-5 h-5 ${
                      isCompleted ? 'text-green-600' : 
                      isActive ? 'text-primary-600' : 'text-gray-400'
                    }`} />
                  </div>
                  
                  {/* Status Indicator */}
                  <div className="flex items-center justify-between">
                    <div className={`text-xs font-medium px-2 py-1 rounded ${
                      isCompleted ? 'bg-green-100 text-green-800' :
                      isActive ? 'bg-primary-100 text-primary-800' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {isCompleted ? 'Completed' : isActive ? 'In Progress' : 'Pending'}
                    </div>
                    
                    {isActive && (
                      <div className="w-2 h-2 bg-primary-600 rounded-full animate-pulse" />
                    )}
                  </div>
                  
                  {/* Connector Line */}
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-1/2 -right-2 w-4 h-0.5 bg-gray-300 transform -translate-y-1/2" />
                  )}
                </div>
              )
            })}
          </div>
          
          {/* Overall Progress Bar */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Overall Progress</span>
              <span className="text-sm text-gray-500">{Math.round(getProgress())}% Complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-primary-500 to-primary-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${getProgress()}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Expert Mode Panel - Compact */}
      {isExpertMode && (
        <div className="mb-4">
          <ExpertModePanel />
        </div>
      )}

      {/* Main Content - Optimized */}
      <div className="bg-white rounded-lg border">
        {/* Step Header - Compact */}
        <div className="border-b border-gray-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                Step {currentStepIndex + 1} of {filteredSteps.length}: {currentStep.title}
                {errors.length > 0 && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    {errors.length} error{errors.length !== 1 ? 's' : ''}
                  </span>
                )}
              </h1>
            </div>
            
            {/* Step Navigation - Compact */}
            <div className="flex items-center space-x-2">
              <button
                onClick={prevStep}
                disabled={currentStepIndex === 0}
                className="flex items-center space-x-1 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Previous</span>
              </button>
              
              <button
                onClick={nextStep}
                disabled={currentStepIndex >= filteredSteps.length - 1}
                className="flex items-center space-x-1 px-3 py-1.5 text-sm font-medium text-white bg-primary-600 border border-transparent rounded hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Step Context Information */}
          <div className="mt-2 text-sm text-gray-600">
            <span className="font-medium">Context:</span> {currentStep.context}
          </div>
        </div>

        {/* Step Content - Reduced padding */}
        <div className="p-4">
          <StepContent stepId={currentStep.id} />
        </div>
      </div>

      {/* Error Modal */}
      {currentError && (
        <ErrorModal
          error={currentError}
          isOpen={errorModalOpen}
          onClose={closeErrorModal}
        />
      )}
    </div>
  )
} 