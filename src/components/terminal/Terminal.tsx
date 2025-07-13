import { useEffect, useRef, useState, forwardRef, useImperativeHandle, useCallback } from 'react'
import { Terminal as XTerm } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import { WebLinksAddon } from '@xterm/addon-web-links'
import { cn } from '../../lib/utils'
import { Button } from '../common'
import { Minimize2, Maximize2 } from 'lucide-react'
import '@xterm/xterm/css/xterm.css'

export interface TerminalCommand {
  command: string
  output: string[]
  type: 'success' | 'error' | 'warning' | 'info'
  delay?: number
}

export interface TerminalProps {
  commands?: TerminalCommand[]
  prompt?: string
  className?: string
  title?: string
  autoExecute?: boolean
  onCommandComplete?: (command: string) => void
  onAllCommandsComplete?: () => void
  onExecutionStateChange?: (isExecuting: boolean) => void
  allowInput?: boolean
  theme?: 'dark' | 'light'
}

export interface TerminalRef {
  executeCommands: () => void
  resetTerminal: () => void
  copyToClipboard: () => void
}

export const Terminal = forwardRef<TerminalRef, TerminalProps>(({
  commands = [],
  prompt = '$ ',
  className,
  title = 'Terminal',
  autoExecute = false,
  onCommandComplete,
  onAllCommandsComplete,
  onExecutionStateChange,
  theme = 'dark'
}, ref) => {
  const terminalRef = useRef<HTMLDivElement>(null)
  const xtermRef = useRef<XTerm | null>(null)
  const fitAddonRef = useRef<FitAddon | null>(null)
  const [isExecuting, setIsExecuting] = useState(false)
  const [_currentCommandIndex, setCurrentCommandIndex] = useState(0)
  const [terminalContent, setTerminalContent] = useState<string[]>([])
  const [isExpanded, setIsExpanded] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  const typeText = async (text: string, speed: number = 50): Promise<void> => {
    return new Promise((resolve) => {
      let i = 0
      const timer = setInterval(() => {
        if (xtermRef.current && i < text.length) {
          xtermRef.current.write(text[i])
          i++
        } else {
          clearInterval(timer)
          resolve()
        }
      }, speed)
    })
  }

  // Execute all commands - Enhanced with debugging
  const executeCommands = useCallback(async () => {
    console.log('🚀 executeCommands called')
    console.log('📝 Commands:', commands)
    console.log('⚡ Terminal ref:', xtermRef.current)
    console.log('🔄 Is executing:', isExecuting)
    
    if (!xtermRef.current) {
      console.error('❌ No terminal ref available')
      return
    }
    
    if ((xtermRef.current as any)._isDisposed) {
      console.error('❌ Terminal is disposed! Reinitializing...')
      // Don't try to use disposed terminal
      return
    }
    
    if (commands.length === 0) {
      console.error('❌ No commands provided')
      return
    }
    
    if (isExecuting) {
      console.error('❌ Already executing')
      return
    }

    setIsExecuting(true)
    onExecutionStateChange?.(true)
    
    try {
      // Welcome message
      xtermRef.current.write('ProverSim Terminal - Ready for execution\r\n')
      xtermRef.current.write('=======================================\r\n')
      
      for (let i = 0; i < commands.length; i++) {
        const cmd = commands[i]
        setCurrentCommandIndex(i)
        
        console.log(`📋 Executing command ${i + 1}/${commands.length}:`, cmd.command)
        
        // Check if terminal is still valid before each command
        if ((xtermRef.current as any)._isDisposed) {
          console.error('❌ Terminal disposed during execution')
          break
        }
        
        // Show progress
        xtermRef.current.write(`\r\n[${i + 1}/${commands.length}] `)
        
        // Write prompt and command
        xtermRef.current.write(`${prompt}`)
        await typeText(cmd.command, 80)
        await new Promise(resolve => setTimeout(resolve, 500))
        
        // Execute and show output
        xtermRef.current.write('\r\n')
        
        for (const line of cmd.output) {
          if ((xtermRef.current as any)._isDisposed) break
          await typeText(line, 30)
          xtermRef.current.write('\r\n')
          await new Promise(resolve => setTimeout(resolve, 200))
        }
        
        onCommandComplete?.(cmd.command)
        await new Promise(resolve => setTimeout(resolve, 1000))
      }
      
      if (!(xtermRef.current as any)._isDisposed) {
        xtermRef.current.write('\r\n✅ All commands completed successfully!\r\n')
      }
      onAllCommandsComplete?.()
    } catch (error) {
      console.error('Command execution error:', error)
      if (xtermRef.current && !(xtermRef.current as any)._isDisposed) {
        xtermRef.current.write('\r\n❌ Execution failed\r\n')
      }
    } finally {
      setIsExecuting(false)
      onExecutionStateChange?.(false)
    }
  }, [commands, isExecuting, prompt, onCommandComplete, onAllCommandsComplete, onExecutionStateChange])

  // Reset terminal - Memoized
  const resetTerminal = useCallback(() => {
    if (xtermRef.current && !(xtermRef.current as any)._isDisposed) {
      xtermRef.current.clear()
      setTerminalContent([])
      setCurrentCommandIndex(0)
      setIsExecuting(false)
      onExecutionStateChange?.(false)
    }
  }, [onExecutionStateChange])

  // Copy terminal content - Memoized  
  const copyToClipboard = useCallback(() => {
    const content = terminalContent.join('\n')
    navigator.clipboard.writeText(content)
  }, [terminalContent])

  // Expose methods to parent via ref - FIXED DEPENDENCY ISSUE
  useImperativeHandle(ref, () => ({
    executeCommands,
    resetTerminal,
    copyToClipboard
  }), [executeCommands, resetTerminal, copyToClipboard])

  // Initialize terminal with error handling - IMPROVED
  useEffect(() => {
    // Prevent multiple initializations
    if (xtermRef.current && !(xtermRef.current as any)._isDisposed) {
      console.log('🔄 Terminal already initialized and not disposed')
      return
    }
    
    if (!terminalRef.current) {
      console.log('❌ No terminal DOM element')
      return
    }

    console.log('🚀 Initializing new terminal instance')

    try {
      setIsLoading(true)
      setHasError(false)

      const terminal = new XTerm({
        theme: theme === 'dark' ? {
          background: '#1a1a1a',
          foreground: '#ffffff',
          cursor: '#ffffff',
          black: '#000000',
          red: '#ff5555',
          green: '#50fa7b',
          yellow: '#f1fa8c',
          blue: '#bd93f9',
          magenta: '#ff79c6',
          cyan: '#8be9fd',
          white: '#bfbfbf',
          brightBlack: '#4d4d4d',
          brightRed: '#ff6e67',
          brightGreen: '#5af78e',
          brightYellow: '#f4f99d',
          brightBlue: '#caa9fa',
          brightMagenta: '#ff92d0',
          brightCyan: '#9aedfe',
          brightWhite: '#e6e6e6'
        } : {
          background: '#ffffff',
          foreground: '#000000'
        },
        fontSize: 14,
        fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
        cursorBlink: true,
        rows: 20,
        cols: 80
      })

      const fitAddon = new FitAddon()
      const webLinksAddon = new WebLinksAddon()
      
      terminal.loadAddon(fitAddon)
      terminal.loadAddon(webLinksAddon)
      terminal.open(terminalRef.current)
      
      // Delay fit to ensure proper rendering
      setTimeout(() => {
        try {
          fitAddon.fit()
          setIsLoading(false)
          console.log('✅ Terminal initialized successfully')
        } catch (error) {
          console.error('Terminal fit error:', error)
          setHasError(true)
          setIsLoading(false)
        }
      }, 100)

      xtermRef.current = terminal
      fitAddonRef.current = fitAddon

      // Handle window resize
      const handleResize = () => {
        try {
          if (fitAddon && !(terminal as any)._isDisposed) {
            fitAddon.fit()
          }
        } catch (error) {
          console.error('Terminal resize error:', error)
        }
      }
      window.addEventListener('resize', handleResize)

      return () => {
        console.log('🧹 Cleaning up terminal')
        window.removeEventListener('resize', handleResize)
        try {
          if (terminal && !(terminal as any)._isDisposed) {
            terminal.dispose()
          }
        } catch (error) {
          console.error('Terminal dispose error:', error)
        }
      }
    } catch (error) {
      console.error('Terminal initialization error:', error)
      setHasError(true)
      setIsLoading(false)
    }
  }, [theme]) // Only depend on theme, not other props

  // Auto-execute commands
  useEffect(() => {
    if (autoExecute && commands.length > 0 && !isExecuting) {
      executeCommands()
    }
  }, [autoExecute, commands, isExecuting, executeCommands])

  return (
    <div className={cn(
      'bg-gray-900 border border-gray-700 overflow-hidden shadow-succinct-lg',
      isExpanded && 'fixed inset-4 z-50',
      className
    )}>
      {/* Terminal Header */}
      <div className="bg-gray-800 px-4 py-2 flex items-center justify-between border-b border-gray-700">
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          </div>
          <span className="text-gray-300 text-sm font-medium">{title}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-gray-400 hover:text-white h-7 w-7 p-0"
          >
            {isExpanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </Button>
        </div>
      </div>

      {/* Terminal Content with Loading/Error States */}
      <div 
        className={cn(
          'w-full bg-gray-900 relative',
          isExpanded ? 'h-full' : 'h-96'
        )}
        style={{ height: isExpanded ? 'calc(100vh - 200px)' : '400px' }}
      >
        {/* Loading State */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
            <div className="text-gray-400 text-sm flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
              Initializing terminal...
            </div>
          </div>
        )}
        
        {/* Error State */}
        {hasError && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900 p-4">
            <div className="text-center">
              <div className="text-red-400 text-sm mb-2">Terminal initialization failed</div>
              <div className="text-gray-500 text-xs mb-4">
                Commands are still available above for copy/paste
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => window.location.reload()}
                className="text-gray-400 hover:text-white"
              >
                Refresh Page
              </Button>
            </div>
          </div>
        )}
        
        {/* Actual Terminal */}
        <div 
          ref={terminalRef}
          className={cn(
            'w-full h-full',
            (isLoading || hasError) && 'opacity-0'
          )}
        />
      </div>
    </div>
  )
}) 