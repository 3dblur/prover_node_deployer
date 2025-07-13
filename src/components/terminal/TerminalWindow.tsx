import { Terminal } from './Terminal'
import { useSimulatorStore } from '../../store/simulatorStore'
import { Play, Copy, RotateCcw, Terminal as TerminalIcon } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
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
  autoExecute = false,
  className
}: TerminalWindowProps) {
  const { completeStep, isExpertMode } = useSimulatorStore()
  const [isExecuting, setIsExecuting] = useState(false)
  const terminalRef = useRef<any>(null)
  
  // Debug logging for commands
  useEffect(() => {
    console.log('🎯 TerminalWindow commands updated:', {
      stepId,
      commandCount: commands.length,
      commands: commands.map(cmd => ({ command: cmd.command, outputLines: cmd.output.length }))
    })
  }, [stepId, commands])
  
  // Reset execution state when stepId changes
  useEffect(() => {
    console.log('🔄 Step changed, resetting execution state')
    setIsExecuting(false)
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

  const handleCopyCommands = () => {
    const commandText = commands.map(cmd => cmd.command).join('\n')
    navigator.clipboard.writeText(commandText)
  }

  const handleReset = () => {
    if (terminalRef.current) {
      terminalRef.current.resetTerminal()
      setIsExecuting(false)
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
    <div className={cn('bg-white border border-light-gray shadow-card', className)}>
      {/* Terminal Header - Clean Succinct Style */}
      <div className="px-md py-sm border-b border-light-gray bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <TerminalIcon className="w-5 h-5 text-primary-pink" />
            {title && (
              <h3 className="font-oracle text-heading-sub text-black">{title}</h3>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCopyCommands}
              leftIcon={<Copy className="w-4 h-4" />}
              className="text-dark-gray hover:text-black"
            >
              Copy Commands
            </Button>
            
            <Button
              size="sm"
              onClick={handleExecuteCommands}
              disabled={isExecuting}
              leftIcon={<Play className="w-4 h-4" />}
              className="bg-primary-pink text-white hover:opacity-80"
            >
              {isExecuting ? 'Executing...' : 'Execute'}
            </Button>
            
            <Button
              size="sm"
              variant="ghost"
              onClick={handleReset}
              leftIcon={<RotateCcw className="w-4 h-4" />}
              className="text-dark-gray hover:text-black"
            >
              Reset
            </Button>
          </div>
        </div>
        
        {description && (
          <p className="font-viafont text-caption text-dark-gray mt-sm">{description}</p>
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

      {/* Command Reference - Clean Layout */}
      {commands.length > 0 && (
        <div className="border-t border-light-gray bg-white">
          <div className="px-md py-sm">
            <h4 className="font-oracle text-heading-sub text-black mb-sm">Commands in this step</h4>
            <div className="space-y-sm">
              {commands.map((command, index) => (
                <div 
                  key={index}
                  className="flex items-start justify-between p-sm border border-light-gray hover:bg-white"
                >
                  <div className="flex-1">
                    <code className="font-mono text-caption text-black bg-white px-2 py-1 border border-light-gray block mb-1">
                      {command.command}
                    </code>
                    {command.description && (
                      <p className="font-viafont text-caption text-dark-gray">
                        {command.description}
                      </p>
                    )}
                  </div>
                  
                  {command.copyable && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => navigator.clipboard.writeText(command.command)}
                      leftIcon={<Copy className="w-4 h-4" />}
                      className="ml-sm text-dark-gray hover:text-primary-pink"
                    >
                      Copy
                    </Button>
                  )}
                </div>
              ))}
            </div>
            
            {isExpertMode && (
              <div className="mt-md p-sm bg-white border border-primary-pink">
                <div className="flex items-center space-x-2 text-primary-pink font-viafont text-caption font-medium">
                  <div className="w-2 h-2 bg-primary-pink animate-pulse"></div>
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