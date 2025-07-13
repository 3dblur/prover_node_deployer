
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type SetupMode = 'local' | 'cloud' | 'expert'

export type WorkflowPhase = 'website' | 'server' | 'operation'

export interface SimulatorStep {
  id: string
  title: string
  description: string
  isCompleted: boolean
  isSkipped: boolean
  availableInMode: SetupMode[]
  phase: WorkflowPhase
  phaseStep: number
  context: string // Where this task is performed
  hasTerminal: boolean
  // New fields for hierarchical structure
  isMainStep?: boolean
  mainStepId?: string
  subStepIndex?: number
  autoAdvance?: boolean // Auto-advance to next step when completed
}

export interface SimulatorError {
  id: string
  stepId: string
  title: string
  description: string
  severity: 'low' | 'medium' | 'high'
  category: 'network' | 'hardware' | 'configuration' | 'permission'
  solution: string
  commands?: string[]
  timestamp: Date
}

export interface SimulatorState {
  // Mode and navigation
  mode: SetupMode
  currentStepIndex: number
  isExpertMode: boolean
  
  // Step management
  steps: SimulatorStep[]
  
  // User progress
  completedSteps: string[]
  startedAt: Date | null
  completedAt: Date | null
  
  // Error handling
  errors: SimulatorError[]
  errorModalOpen: boolean
  currentError: SimulatorError | null
  
  // Expert mode features
  showRealCommands: boolean
  enableSSHKeys: boolean
  
  // Actions
  setMode: (mode: SetupMode) => void
  setCurrentStep: (index: number) => void
  completeStep: (stepId: string) => void
  skipStep: (stepId: string) => void
  nextStep: () => void
  prevStep: () => void
  resetProgress: () => void
  
  // Error management
  addError: (error: Omit<SimulatorError, 'id' | 'timestamp'>) => void
  removeError: (errorId: string) => void
  clearErrors: () => void
  openErrorModal: (error: SimulatorError) => void
  closeErrorModal: () => void
  
  // Expert mode
  toggleExpertMode: () => void
  toggleRealCommands: () => void
  toggleSSHKeys: () => void
  
  // Helper functions
  getCurrentStep: () => SimulatorStep | undefined
  getFilteredSteps: () => SimulatorStep[]
  getMainSteps: () => SimulatorStep[]
  getSubSteps: (mainStepId: string) => SimulatorStep[]
  isCompleted: () => boolean
  getProgress: () => number
  getElapsedTime: () => string
  getCurrentPhase: () => WorkflowPhase | undefined
  getPhaseProgress: (phase: WorkflowPhase) => { completed: number; total: number }
}

// LOCAL MODE STEPS (3-step flow)
const localSteps: SimulatorStep[] = [
  {
    id: 'local-requirements-check',
    title: 'Requirements & Prerequisites',
    description: 'Verify you have everything needed to run a prover locally',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['local'],
    phase: 'website',
    phaseStep: 1,
    context: 'Local Machine Setup',
    hasTerminal: false
  },
  {
    id: 'local-create-stake-prover',
    title: 'Create & Stake Prover',
    description: 'Set up your prover and stake tokens via website or CLI',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['local'],
    phase: 'website',
    phaseStep: 2,
    context: 'Succinct Staking Website',
    hasTerminal: true
  },
  {
    id: 'local-setup-run-prover',
    title: 'Setup & Run Prover',
    description: 'Download, configure and start your prover software locally',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['local'],
    phase: 'operation',
    phaseStep: 1,
    context: 'Local Machine Terminal',
    hasTerminal: true
  }
]

// CLOUD MODE STEPS (3 main steps with substeps - hierarchical structure)
const cloudSteps: SimulatorStep[] = [
  // Main Step 1: Setup Billing
  {
    id: 'cloud-setup-billing',
    title: 'Setup Billing',
    description: 'Complete prerequisites, staking, and Vast.ai billing setup',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['cloud'],
    phase: 'website',
    phaseStep: 1,
    context: 'Vast.ai & Succinct Platforms',
    hasTerminal: false,
    isMainStep: true
  },
  {
    id: 'cloud-requirements-check',
    title: 'Prerequisites Check',
    description: 'Verify you have everything needed for cloud deployment',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['cloud'],
    phase: 'website',
    phaseStep: 1,
    context: 'Local Machine',
    hasTerminal: false,
    mainStepId: 'cloud-setup-billing',
    subStepIndex: 1
  },
  {
    id: 'cloud-stake-prover',
    title: 'Stake 1000 PROOF',
    description: 'Stake your tokens and create prover on Succinct website',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['cloud'],
    phase: 'website',
    phaseStep: 1,
    context: 'Succinct Staking Website',
    hasTerminal: false,
    mainStepId: 'cloud-setup-billing',
    subStepIndex: 2,
    autoAdvance: true
  },
  {
    id: 'cloud-vastai-account',
    title: 'Create Vast.ai Account',
    description: 'Sign up for Vast.ai cloud computing platform',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['cloud'],
    phase: 'website',
    phaseStep: 1,
    context: 'Vast.ai Website',
    hasTerminal: false,
    mainStepId: 'cloud-setup-billing',
    subStepIndex: 3
  },
  {
    id: 'cloud-vastai-billing',
    title: 'Setup Billing & API Key',
    description: 'Configure payment method and generate API key',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['cloud'],
    phase: 'website',
    phaseStep: 1,
    context: 'Vast.ai Dashboard',
    hasTerminal: false,
    mainStepId: 'cloud-setup-billing',
    subStepIndex: 4
  },
  
  // Main Step 2: Create Instance
  {
    id: 'cloud-create-instance',
    title: 'Create Instance',
    description: 'Browse, select, configure and launch your GPU instance',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['cloud'],
    phase: 'server',
    phaseStep: 1,
    context: 'Vast.ai Instance Management',
    hasTerminal: false,
    isMainStep: true
  },
  {
    id: 'cloud-browse-instances',
    title: 'Browse GPU Instances',
    description: 'Find suitable GPU instances for prover deployment',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['cloud'],
    phase: 'server',
    phaseStep: 1,
    context: 'Vast.ai Instance Browser',
    hasTerminal: false,
    mainStepId: 'cloud-create-instance',
    subStepIndex: 1
  },
  {
    id: 'cloud-select-instance',
    title: 'Select GPU Instance',
    description: 'Choose optimal RTX 4090/A100 instance for your budget',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['cloud'],
    phase: 'server',
    phaseStep: 1,
    context: 'Vast.ai Instance Selection',
    hasTerminal: false,
    mainStepId: 'cloud-create-instance',
    subStepIndex: 2
  },
  {
    id: 'cloud-configure-instance',
    title: 'Configure Instance',
    description: 'Set up instance settings, image, and launch parameters',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['cloud'],
    phase: 'server',
    phaseStep: 1,
    context: 'Vast.ai Instance Setup',
    hasTerminal: false,
    mainStepId: 'cloud-create-instance',
    subStepIndex: 3
  },
  {
    id: 'cloud-launch-instance',
    title: 'Launch Instance',
    description: 'Start your GPU instance and wait for initialization',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['cloud'],
    phase: 'server',
    phaseStep: 1,
    context: 'Vast.ai Dashboard',
    hasTerminal: false,
    mainStepId: 'cloud-create-instance',
    subStepIndex: 4
  },
  
  // Main Step 3: Open Instance
  {
    id: 'cloud-open-instance',
    title: 'Open Instance',
    description: 'Connect to your instance and setup the prover',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['cloud'],
    phase: 'operation',
    phaseStep: 1,
    context: 'Cloud Instance Terminal',
    hasTerminal: false,
    isMainStep: true
  },
  {
    id: 'cloud-connect-ssh',
    title: 'Connect via SSH',
    description: 'Access your cloud instance using SSH terminal',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['cloud'],
    phase: 'operation',
    phaseStep: 1,
    context: 'Local Terminal',
    hasTerminal: true,
    mainStepId: 'cloud-open-instance',
    subStepIndex: 1
  },
  {
    id: 'cloud-install-dependencies',
    title: 'Install Dependencies',
    description: 'Install NVIDIA drivers, CUDA, and required packages',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['cloud'],
    phase: 'operation',
    phaseStep: 1,
    context: 'Cloud Instance Terminal',
    hasTerminal: true,
    mainStepId: 'cloud-open-instance',
    subStepIndex: 2
  },
  {
    id: 'cloud-setup-prover',
    title: 'Setup & Run Prover',
    description: 'Download, configure and start your Succinct prover',
    isCompleted: false,
    isSkipped: false,
    availableInMode: ['cloud'],
    phase: 'operation',
    phaseStep: 1,
    context: 'Cloud Instance Terminal',
    hasTerminal: true,
    mainStepId: 'cloud-open-instance',
    subStepIndex: 3
  }
]

// EXPERT MODE STEPS (combines both flows)
const expertSteps: SimulatorStep[] = [
  ...localSteps.map(step => ({ ...step, availableInMode: ['expert'] as SetupMode[] })),
  ...cloudSteps.map(step => ({ ...step, availableInMode: ['expert'] as SetupMode[] }))
]

// Combined steps for all modes
const allSteps: SimulatorStep[] = [
  ...localSteps,
  ...cloudSteps,
  ...expertSteps
]

export const useSimulatorStore = create<SimulatorState>()(
  persist(
    (set, get) => ({
      // Initial state
      mode: 'cloud',
      currentStepIndex: 0,
      isExpertMode: false,
      steps: allSteps,
      completedSteps: [],
      startedAt: null,
      completedAt: null,
      errors: [],
      errorModalOpen: false,
      currentError: null,
      showRealCommands: false,
      enableSSHKeys: false,

      // Actions
      setMode: (mode) => {
        set({ 
          mode,
          currentStepIndex: 0,
          startedAt: new Date()
        })
      },

      setCurrentStep: (index) => {
        const filteredSteps = get().getFilteredSteps()
        if (index >= 0 && index < filteredSteps.length) {
          set({ currentStepIndex: index })
        }
      },

      nextStep: () => {
        const { currentStepIndex, getFilteredSteps } = get()
        const filteredSteps = getFilteredSteps()
        if (currentStepIndex < filteredSteps.length - 1) {
          set({ currentStepIndex: currentStepIndex + 1 })
        } else {
          // Completed all steps
          set({ completedAt: new Date() })
        }
      },

      prevStep: () => {
        const { currentStepIndex } = get()
        if (currentStepIndex > 0) {
          set({ currentStepIndex: currentStepIndex - 1 })
        }
      },

      completeStep: (stepId) => {
        set((state) => {
          const updatedSteps = state.steps.map(step =>
            step.id === stepId ? { ...step, isCompleted: true } : step
          )
          const completedStep = updatedSteps.find(step => step.id === stepId)
          
          // Auto-advance to next step if autoAdvance is true
          if (completedStep?.autoAdvance) {
            const filteredSteps = updatedSteps.filter(step => step.availableInMode.includes(state.mode))
            const currentIndex = filteredSteps.findIndex(step => step.id === stepId)
            const nextIndex = currentIndex + 1
            
            if (nextIndex < filteredSteps.length) {
              return {
                steps: updatedSteps,
                completedSteps: [...state.completedSteps.filter(id => id !== stepId), stepId],
                currentStepIndex: nextIndex
              }
            }
          }
          
          return {
            steps: updatedSteps,
            completedSteps: [...state.completedSteps.filter(id => id !== stepId), stepId]
          }
        })
      },

      skipStep: (stepId) => {
        set((state) => ({
          steps: state.steps.map(step =>
            step.id === stepId ? { ...step, isSkipped: true } : step
          )
        }))
      },

      toggleExpertMode: () => {
        set((state) => ({ isExpertMode: !state.isExpertMode }))
      },

      resetProgress: () => {
        set({
          currentStepIndex: 0,
          steps: allSteps,
          completedSteps: [],
          startedAt: null,
          completedAt: null,
          errors: []
        })
      },

      getFilteredSteps: () => {
        const { mode, steps } = get()
        return steps.filter(step => step.availableInMode.includes(mode))
      },

      getMainSteps: () => {
        const { mode, steps } = get()
        return steps.filter(step => 
          step.availableInMode.includes(mode) && step.isMainStep
        )
      },

      getSubSteps: (mainStepId: string) => {
        const { mode, steps } = get()
        return steps.filter(step => 
          step.availableInMode.includes(mode) && step.mainStepId === mainStepId
        ).sort((a, b) => (a.subStepIndex || 0) - (b.subStepIndex || 0))
      },

      getCurrentStep: () => {
        const { currentStepIndex, getFilteredSteps } = get()
        const filteredSteps = getFilteredSteps()
        return filteredSteps[currentStepIndex] || undefined
      },

      getProgress: () => {
        const { getFilteredSteps, completedSteps } = get()
        const filteredSteps = getFilteredSteps()
        const completedFilteredSteps = filteredSteps.filter(step => 
          completedSteps.includes(step.id)
        )
        return filteredSteps.length > 0 
          ? (completedFilteredSteps.length / filteredSteps.length) * 100 
          : 0
      },

      isCompleted: () => {
        const { getFilteredSteps, completedSteps } = get()
        const filteredSteps = getFilteredSteps()
        return filteredSteps.length > 0 && 
               filteredSteps.every(step => completedSteps.includes(step.id))
      },

      getElapsedTime: () => {
        const { startedAt, completedAt } = get()
        if (!startedAt) return '0 seconds'
        const endTime = completedAt || new Date()
        const seconds = Math.floor((endTime.getTime() - startedAt.getTime()) / 1000)
        const minutes = Math.floor(seconds / 60)
        const hours = Math.floor(minutes / 60)
        
        if (hours > 0) return `${hours}h ${minutes % 60}m`
        if (minutes > 0) return `${minutes}m ${seconds % 60}s`
        return `${seconds}s`
      },

      getCurrentPhase: () => {
        const { getCurrentStep } = get()
        const currentStep = getCurrentStep()
        if (!currentStep) return undefined
        return currentStep.phase
      },

      getPhaseProgress: (phase: WorkflowPhase) => {
        const { getFilteredSteps, completedSteps } = get()
        const filteredSteps = getFilteredSteps()
        const phaseSteps = filteredSteps.filter(step => step.phase === phase)
        const completedPhaseSteps = phaseSteps.filter(step => 
          completedSteps.includes(step.id)
        )
        return {
          completed: completedPhaseSteps.length,
          total: phaseSteps.length
        }
      },

      // Error management
      addError: (error) => {
        set((state) => ({
          errors: [...state.errors, { ...error, id: Date.now().toString(), timestamp: new Date() }]
        }))
      },
      removeError: (errorId) => {
        set((state) => ({
          errors: state.errors.filter(err => err.id !== errorId)
        }))
      },
      clearErrors: () => {
        set({ errors: [] })
      },
      openErrorModal: (error) => {
        set({ currentError: error, errorModalOpen: true })
      },
      closeErrorModal: () => {
        set({ errorModalOpen: false, currentError: null })
      },

      // Expert mode
      toggleRealCommands: () => {
        set((state) => ({ showRealCommands: !state.showRealCommands }))
      },
      toggleSSHKeys: () => {
        set((state) => ({ enableSSHKeys: !state.enableSSHKeys }))
      }
    }),
    {
      name: 'prover-simulator-storage',
      partialize: (state) => ({
        mode: state.mode,
        isExpertMode: state.isExpertMode,
        completedSteps: state.completedSteps,
        startedAt: state.startedAt,
        completedAt: state.completedAt
      })
    }
  )
) 