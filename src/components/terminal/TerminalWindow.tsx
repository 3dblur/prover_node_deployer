import { Terminal } from './Terminal'
import { useSimulatorStore } from '../../store/simulatorStore'
import { Play, Copy, RotateCcw, Terminal as TerminalIcon } from 'lucide-react'
import { useState, useRef, useEffect, useCallback } from 'react'
import { Button } from '../common/Button'
import { cn } from '../../lib/utils'

export interface TerminalWindowProps {
  stepId: string
  title?: string
  description?: string
  commands: Array<{
    command: string
    output: string[]
    description?: string
    copyable?: boolean
  }>
  onComplete?: () => void
  autoExecute?: boolean
  className?: string
}

export function TerminalWindow({
  stepId,
  title,
  description,
  commands,
  onComplete,
  autoExecute = true, // Changed default to true for auto-execution
  className
}: TerminalWindowProps) {
  const { completeStep, isExpertMode } = useSimulatorStore()
  const [isExecuting, setIsExecuting] = useState(false)
  const [copiedStates, setCopiedStates] = useState<Record<number, boolean>>({})
  const terminalRef = useRef<any>(null)
  
  // Debug logging for commands
  useEffect(() => {
    console.log('🎯 TerminalWindow commands updated:', {
      stepId,
      commandCount: commands.length,
      commands: commands.map(cmd => ({ command: cmd.command, outputLines: cmd.output.length })),
      autoExecute
    })
  }, [stepId, commands, autoExecute])
  
  // Reset execution state when stepId changes
  useEffect(() => {
    console.log('🔄 Step changed, resetting execution state')
    setIsExecuting(false)
    setCopiedStates({}) // Reset copied states
  }, [stepId])
  
  const handleAllCommandsComplete = () => {
    completeStep(stepId)
    onComplete?.()
  }

  const handleExecuteCommands = () => {
    console.log('🔥 TerminalWindow handleExecuteCommands called')
    console.log('📋 Commands received:', commands)
    console.log('🔄 Is executing:', isExecuting)
    console.log('🎯 Terminal ref:', terminalRef.current)
    
    if (terminalRef.current && !isExecuting) {
      setIsExecuting(true)
      try {
        console.log('✅ Calling terminalRef.current.executeCommands()')
        terminalRef.current.executeCommands()
      } catch (error) {
        console.error('❌ Error executing commands:', error)
        setIsExecuting(false)
      }
    } else {
      if (!terminalRef.current) {
        console.error('❌ No terminal ref available in TerminalWindow')
      }
      if (isExecuting) {
        console.error('❌ Already executing in TerminalWindow')
      }
    }
  }

  const handleCopyCommands = useCallback(async () => {
    try {
    const commandText = commands.map(cmd => cmd.command).join('\n')
      await navigator.clipboard.writeText(commandText)
      console.log('📋 All commands copied to clipboard')
    } catch (error) {
      console.error('❌ Failed to copy commands:', error)
    }
  }, [commands])

  const handleCopyCommand = useCallback(async (command: string, index: number, event: React.MouseEvent) => {
    // Prevent event propagation
    event.preventDefault()
    event.stopPropagation()
    
    try {
      await navigator.clipboard.writeText(command)
      
      // Set copied state for this specific command
      setCopiedStates(prev => ({ ...prev, [index]: true }))
      
      // Reset after 2 seconds
      setTimeout(() => {
        setCopiedStates(prev => ({ ...prev, [index]: false }))
      }, 2000)
      
      console.log(`📋 Command ${index + 1} copied to clipboard:`, command)
    } catch (error) {
      console.error('❌ Failed to copy command:', error)
    }
  }, [])

  const handleReset = () => {
    if (terminalRef.current) {
      terminalRef.current.resetTerminal()
      setIsExecuting(false)
      setCopiedStates({})
    }
  }

  // Convert commands to Terminal format with Succinct colors
  const terminalCommands = commands.map(cmd => ({
    command: cmd.command,
    output: cmd.output,
    type: 'success' as const,
    delay: 100
  }))

  return (
    <div className={cn('bg-white border border-light-gray shadow-card rounded-none', className)}>
      {/* Terminal Header - Clean Succinct Style with better spacing */}
      <div className="px-8 py-6 border-b border-light-gray bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <TerminalIcon className="w-6 h-6 text-primary-pink" />
            {title && (
              <h3 className="font-oracle text-xl font-medium text-black">{title}</h3>
            )}
          </div>
          
          <div className="flex items-center space-x-3">
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCopyCommands}
              leftIcon={<Copy className="w-4 h-4" />}
              className="text-dark-gray hover:text-black hover:bg-gray-100 transition-all duration-200 active:scale-95"
            >
              Copy All
            </Button>
            
            <Button
              size="sm"
              onClick={handleExecuteCommands}
              disabled={isExecuting}
              leftIcon={<Play className="w-4 h-4" />}
              className="bg-primary-pink text-white hover:opacity-80 transition-all duration-200 active:scale-95"
            >
              {isExecuting ? 'Executing...' : 'Execute'}
            </Button>
            
            <Button
              size="sm"
              variant="ghost"
              onClick={handleReset}
              leftIcon={<RotateCcw className="w-4 h-4" />}
              className="text-dark-gray hover:text-black hover:bg-gray-100 transition-all duration-200 active:scale-95"
            >
              Reset
            </Button>
          </div>
        </div>
        
        {description && (
          <p className="font-viafont text-base text-dark-gray mt-4 leading-relaxed">{description}</p>
        )}
      </div>

      {/* Terminal Content with Succinct Styling */}
      <div className="bg-black">
        <Terminal
          commands={terminalCommands}
          autoExecute={autoExecute}
          onAllCommandsComplete={handleAllCommandsComplete}
          allowInput={isExpertMode}
          title={title || `Step: ${stepId}`}
          ref={terminalRef} 
          onExecutionStateChange={setIsExecuting}
          theme="dark"
          className="border-none"
        />
      </div>

      {/* Command Reference - Better spacing and fixed copy buttons */}
      {commands.length > 0 && (
        <div className="border-t border-light-gray bg-white">
          <div className="px-8 py-8">
            <h4 className="font-oracle text-xl font-medium text-black mb-8">Commands in this step</h4>
            <div className="space-y-8">
              {commands.map((command, index) => (
                <div 
                  key={index}
                  className="border border-light-gray bg-white hover:bg-gray-50 transition-colors duration-200 rounded-none shadow-sm"
                >
                  {/* Command Block */}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-6">
                      <div className="flex-1 min-w-0">
                        <code className="font-mono text-sm text-black bg-gray-100 px-6 py-4 border border-light-gray block leading-relaxed rounded-none break-all">
                      {command.command}
                    </code>
                    {command.description && (
                          <p className="font-viafont text-sm text-dark-gray mt-4 leading-relaxed">
                        {command.description}
                      </p>
                    )}
                  </div>
                  
                      {/* Copy Button - Fixed behavior */}
                      <div className="flex-shrink-0">
                        <button
                          type="button"
                          onClick={(e) => handleCopyCommand(command.command, index, e)}
                          className={cn(
                            "inline-flex items-center justify-center text-sm font-medium transition-all duration-200 px-4 py-2 border rounded-none active:scale-95",
                            copiedStates[index]
                              ? "bg-status-success text-white border-status-success"
                              : "text-dark-gray hover:text-primary-pink bg-white border-light-gray hover:border-primary-pink hover:bg-gray-50"
                          )}
                          disabled={copiedStates[index]}
                        >
                          <Copy className="w-4 h-4 mr-2" />
                          {copiedStates[index] ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {isExpertMode && (
              <div className="mt-8 p-6 bg-white border border-primary-pink rounded-none">
                <div className="flex items-center space-x-3 text-primary-pink font-viafont text-sm font-medium">
                  <div className="w-3 h-3 bg-primary-pink animate-pulse rounded-full"></div>
                  <span>Expert Mode: These commands can be executed in real environments</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
} 