import { useSimulatorStore, type SimulatorError } from '../../store/simulatorStore'
import { X, AlertTriangle, Info, AlertCircle, Terminal, Copy, CheckCircle } from 'lucide-react'

interface ErrorModalProps {
  error: SimulatorError
  isOpen: boolean
  onClose: () => void
}

export function ErrorModal({ error, isOpen, onClose }: ErrorModalProps) {
  const { removeError } = useSimulatorStore()

  if (!isOpen) return null

  const getSeverityIcon = (severity: SimulatorError['severity']) => {
    switch (severity) {
      case 'low': return <Info className="w-6 h-6 text-blue-500" />
      case 'medium': return <AlertTriangle className="w-6 h-6 text-yellow-500" />
      case 'high': return <AlertCircle className="w-6 h-6 text-red-500" />
    }
  }

  const getSeverityBg = (severity: SimulatorError['severity']) => {
    switch (severity) {
      case 'low': return 'bg-blue-50 border-blue-200'
      case 'medium': return 'bg-yellow-50 border-yellow-200'
      case 'high': return 'bg-red-50 border-red-200'
    }
  }

  const getCategoryInfo = (category: SimulatorError['category']) => {
    switch (category) {
      case 'network': return { label: 'Network Issue', emoji: '🌐' }
      case 'hardware': return { label: 'Hardware Problem', emoji: '🖥️' }
      case 'configuration': return { label: 'Configuration Error', emoji: '⚙️' }
      case 'permission': return { label: 'Permission Issue', emoji: '🔐' }
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const handleResolve = () => {
    removeError(error.id)
    onClose()
  }

  const categoryInfo = getCategoryInfo(error.category)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className={`p-6 border-b ${getSeverityBg(error.severity)}`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              {getSeverityIcon(error.severity)}
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{error.title}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-gray-600">
                    {categoryInfo.emoji} {categoryInfo.label}
                  </span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-gray-400">
                    {error.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Problem Description */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Problem Description</h3>
            <p className="text-gray-700 leading-relaxed">{error.description}</p>
          </div>

          {/* Solution */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Solution</h3>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-800 leading-relaxed">{error.solution}</p>
            </div>
          </div>

          {/* Commands (if available) */}
          {error.commands && error.commands.length > 0 && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Commands to Run</h3>
              <div className="space-y-2">
                {error.commands.map((command, index) => (
                  <div key={index} className="bg-gray-900 rounded-lg p-3 flex items-center justify-between">
                    <code className="text-sm text-green-400 flex-1 font-mono">
                      {command}
                    </code>
                    <button
                      onClick={() => copyToClipboard(command)}
                      className="ml-3 p-2 text-gray-400 hover:text-white transition-colors"
                      title="Copy to clipboard"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Troubleshooting Tips */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Troubleshooting Tips</h3>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <ul className="text-blue-800 space-y-1 text-sm">
                <li>• Double-check your configuration files</li>
                <li>• Verify network connectivity and firewall settings</li>
                <li>• Check system logs for additional error details</li>
                <li>• Ensure all dependencies are properly installed</li>
                <li>• Try restarting the affected services</li>
              </ul>
            </div>
          </div>

          {/* Help Resources */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Need More Help?</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <a
                href="https://docs.succinct.xyz"
                className="flex items-center gap-2 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Terminal className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium">Documentation</span>
              </a>
              <a
                href="https://discord.gg/succinct"
                className="flex items-center gap-2 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Info className="w-4 h-4 text-purple-500" />
                <span className="text-sm font-medium">Discord Support</span>
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t bg-gray-50 px-6 py-4 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Close
          </button>
          <button
            onClick={handleResolve}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4" />
            Mark as Resolved
          </button>
        </div>
      </div>
    </div>
  )
} 