import { Card, CardContent, CardTitle, CardHeader } from '../common'
import { useSimulatorStore } from '../../store/simulatorStore'
import { Settings, Terminal, Shield, AlertTriangle } from 'lucide-react'
import { useState } from 'react'

export function ExpertModePanel() {
  const { 
    showRealCommands, 
    enableSSHKeys, 
    toggleRealCommands, 
    toggleSSHKeys
  } = useSimulatorStore()
  
  const [showWarning, setShowWarning] = useState(false)

  const handleToggleRealCommands = () => {
    if (!showRealCommands) {
      setShowWarning(true)
    } else {
      toggleRealCommands()
    }
  }

  const confirmRealCommands = () => {
    toggleRealCommands()
    setShowWarning(false)
  }

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-purple-600" />
          Expert Mode
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Real Commands Toggle */}
        <div className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center gap-3">
            <Terminal className="w-5 h-5 text-yellow-600" />
            <div>
              <h3 className="font-medium text-yellow-900">Live Command Execution</h3>
              <p className="text-sm text-yellow-700">Execute real commands instead of simulation</p>
            </div>
          </div>
          <button
            onClick={handleToggleRealCommands}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              showRealCommands ? 'bg-yellow-600' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                showRealCommands ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* SSH Keys Toggle */}
        <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="font-medium text-blue-900">Real SSH Keys</h3>
              <p className="text-sm text-blue-700">Use your actual SSH keys for connections</p>
            </div>
          </div>
          <button
            onClick={toggleSSHKeys}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              enableSSHKeys ? 'bg-blue-600' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                enableSSHKeys ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Warning Modal */}
        {showWarning && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md mx-4">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                <h3 className="text-lg font-semibold text-red-900">⚠️ Expert Mode Warning</h3>
              </div>
              <p className="text-gray-600 mb-6">
                This will execute real commands on your system. Only enable if you understand the risks and want to perform actual setup operations.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowWarning(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmRealCommands}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Enable Live Mode
                </button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
} 