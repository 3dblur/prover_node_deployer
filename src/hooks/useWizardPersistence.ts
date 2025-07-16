import { useState, useEffect } from 'react'

export interface WizardFormData {
  proverAddress: string
  privateKey: string
  vastApiKey: string
  gpuType: string
  step1Completed: {
    createProver: boolean
    stakeTokens: boolean
    delegateWallet: boolean
  }
  step2Completed: {
    createAccount: boolean
    addBilling: boolean
    generateApiKey: boolean
  }
}

const STORAGE_KEY = 'prover-wizard-data'

const DEFAULT_DATA: WizardFormData = {
  proverAddress: '',
  privateKey: '',
  vastApiKey: '',
  gpuType: 'rtx3090',
  step1Completed: {
    createProver: false,
    stakeTokens: false,
    delegateWallet: false
  },
  step2Completed: {
    createAccount: false,
    addBilling: false,
    generateApiKey: false
  }
}

export function useWizardPersistence() {
  const [data, setData] = useState<WizardFormData>(DEFAULT_DATA)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load data from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        setData({ ...DEFAULT_DATA, ...parsed })
      }
    } catch (error) {
      console.warn('Failed to load wizard data from localStorage:', error)
    } finally {
      setIsLoaded(true)
    }
  }, [])

  // Save data to localStorage whenever it changes
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      } catch (error) {
        console.warn('Failed to save wizard data to localStorage:', error)
      }
    }
  }, [data, isLoaded])

  const updateData = (updates: Partial<WizardFormData>) => {
    setData(prev => ({ ...prev, ...updates }))
  }

  const updateStep1Completion = (updates: Partial<WizardFormData['step1Completed']>) => {
    setData(prev => ({
      ...prev,
      step1Completed: { ...prev.step1Completed, ...updates }
    }))
  }

  const updateStep2Completion = (updates: Partial<WizardFormData['step2Completed']>) => {
    setData(prev => ({
      ...prev,
      step2Completed: { ...prev.step2Completed, ...updates }
    }))
  }

  // Clear all data (called after successful deployment)
  const clearData = () => {
    setData(DEFAULT_DATA)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (error) {
      console.warn('Failed to clear wizard data from localStorage:', error)
    }
  }

  // Check if all step 1 tasks are completed
  const isStep1Complete = Object.values(data.step1Completed).every(Boolean)

  // Check if all step 2 tasks are completed  
  const isStep2Complete = Object.values(data.step2Completed).every(Boolean)

  // Check if form is ready for deployment
  const isReadyForDeployment = isStep1Complete && isStep2Complete && 
    data.proverAddress.trim() !== '' && data.vastApiKey.trim() !== ''

  return {
    data,
    isLoaded,
    updateData,
    updateStep1Completion,
    updateStep2Completion,
    clearData,
    isStep1Complete,
    isStep2Complete,
    isReadyForDeployment
  }
} 