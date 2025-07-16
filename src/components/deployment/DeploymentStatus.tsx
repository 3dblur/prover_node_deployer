import { useState, useEffect } from 'react'
import { CheckCircle, AlertCircle, Loader, ExternalLink, Copy } from 'lucide-react'
import { Card, CardContent, CardTitle, Button } from '../common'
import { UserFeedback } from './UserFeedback'
import type { DeploymentProgress, VastAIInstance } from '../../services/vastai-proxy'

interface DeploymentStatusProps {
  isDeploying: boolean
  progress?: DeploymentProgress
  instance?: VastAIInstance
  logs: string[]
  onRetry?: () => void
  onClose?: () => void
  onRefreshLogs?: () => void
  isFetchingLogs?: boolean
  onFeedbackSubmit?: (instanceId: string, worked: boolean, notes: string) => void
}

export function DeploymentStatus({ 
  isDeploying, 
  progress, 
  instance, 
  logs, 
  onRetry, 
  onClose, 
  onRefreshLogs,
  isFetchingLogs = false,
  onFeedbackSubmit
}: DeploymentStatusProps) {
  const [showLogs, setShowLogs] = useState(false)
  const [copiedInstanceId, setCopiedInstanceId] = useState(false)

  // Auto-show logs when deployment completes successfully
  useEffect(() => {
    if (progress?.status === 'completed' && !isDeploying) {
      setShowLogs(true)
    }
    // Also show logs during deployment if there are any logs
    if (logs.length > 0 && !showLogs) {
      setShowLogs(true)
    }
  }, [progress?.status, isDeploying, logs.length, showLogs])

  const getStatusIcon = () => {
    if (!progress) return <Loader className="w-5 h-5 animate-spin text-blue-600" />
    
    switch (progress.status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-600" />
      case 'running':
        return <Loader className="w-5 h-5 animate-spin text-blue-600" />
      default:
        return <div className="w-5 h-5 rounded-full bg-gray-300" />
    }
  }

  const getStatusColor = () => {
    if (!progress) return 'bg-blue-600'
    
    switch (progress.status) {
      case 'completed':
        return 'bg-green-600'
      case 'error':
        return 'bg-red-600'
      case 'running':
        return 'bg-blue-600'
      default:
        return 'bg-gray-400'
    }
  }

  const copyInstanceId = async () => {
    if (instance?.id) {
      await navigator.clipboard.writeText(instance.id)
      setCopiedInstanceId(true)
      setTimeout(() => setCopiedInstanceId(false), 2000)
    }
  }

  const formatHourlyRate = (rate: number | undefined) => {
    if (rate === undefined || rate === null || isNaN(rate)) {
      return 'N/A'
    }
    return `$${rate.toFixed(3)}/hr`
  }

  return (
    <Card className="border-2">
      <CardContent className="p-xl">
        <div className="space-y-lg">
          {/* Header */}
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-sm">
              {getStatusIcon()}
              <span>Deployment Status</span>
            </CardTitle>
            
            {!isDeploying && onClose && (
              <Button variant="ghost" onClick={onClose} size="sm">
                Close
              </Button>
            )}
          </div>

          {/* Progress Bar */}
          {progress && (
            <div className="space-y-sm">
              <div className="flex justify-between items-center">
                <span className="font-viafont text-caption text-dark-gray">
                  {progress.step}: {progress.message}
                </span>
                <span className="font-viafont text-caption text-dark-gray">
                  {progress.progress}%
                </span>
              </div>
              
              <div className="w-full bg-gray-200 h-2">
                <div 
                  className={`h-2 transition-all duration-300 ${getStatusColor()}`}
                  style={{ width: `${progress.progress}%` }}
                />
              </div>
              
              {progress.details && (
                <p className="font-viafont text-caption text-dark-gray italic">
                  {progress.details}
                </p>
              )}
            </div>
          )}

          {progress?.step === 'startup' && (
            <div className="bg-blue-50 border border-blue-200 p-sm mt-sm">
              <p className="font-viafont text-caption text-blue-800">
                ⏱️ <strong>Instance Initialization:</strong> GPU instances take 15-30 seconds to appear in the Vast.ai system after creation. This is normal.
              </p>
            </div>
          )}
          
          {progress?.step === 'error' && progress.message.includes('not found') && (
            <div className="bg-yellow-50 border border-yellow-200 p-sm mt-sm">
              <p className="font-viafont text-caption text-yellow-800">
                💡 <strong>Instance Not Found:</strong> This usually means the instance is still initializing. GPU instances can take up to 2-3 minutes to fully appear in the API.
              </p>
            </div>
          )}

          {/* Instance Information (when available) */}
          {instance && (
            <div className="bg-gray-50 p-md space-y-sm">
              <h4 className="font-viafont text-caption font-medium text-black">
                Instance Details
              </h4>
              
              <div className="grid grid-cols-2 gap-md font-viafont text-caption">
                <div>
                  <span className="text-dark-gray">Instance ID:</span>
                  <div className="flex items-center space-x-sm">
                    <code className="bg-white px-sm py-1 border text-black">
                      {instance.id}
                    </code>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={copyInstanceId}
                      className="p-1 h-auto"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                    {copiedInstanceId && (
                      <span className="text-green-600 text-xs">Copied!</span>
                    )}
                  </div>
                </div>
                
                <div>
                  <span className="text-dark-gray">GPU:</span>
                  <p className="text-black font-medium">{instance.gpu_name}</p>
                </div>
                
                <div>
                  <span className="text-dark-gray">Cost:</span>
                  <p className="text-black font-medium">{formatHourlyRate(instance.hourly_rate)}</p>
                </div>
                
                <div>
                  <span className="text-dark-gray">Status:</span>
                  <p className="text-black font-medium capitalize">{instance.status}</p>
                </div>
              </div>
              
              {instance.ssh_host && instance.ssh_port && (
                <div className="pt-sm">
                  <span className="text-dark-gray font-viafont text-caption">SSH Access:</span>
                  <code className="block bg-white px-sm py-1 border text-black font-viafont text-caption mt-1">
                    ssh root@{instance.ssh_host} -p {instance.ssh_port}
                  </code>
                </div>
              )}
            </div>
          )}

          {/* Success Message */}
          {progress?.status === 'completed' && progress.progress === 100 && (
            <div className="space-y-md">
              <div className="bg-green-50 border border-green-200 p-md">
                <div className="flex items-center space-x-sm mb-sm">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <h4 className="font-viafont text-caption font-medium text-green-900">
                    Deployment Successful!
                  </h4>
                </div>
                
                <p className="font-viafont text-caption text-green-800 mb-md">
                  Your Succinct Prover is now running and connected to the network. 
                  You can monitor your instance in the Vast.ai dashboard.
                </p>
                
                <div className="flex space-x-sm">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => window.open('https://console.vast.ai/instances/', '_blank')}
                    className="border-green-600 text-green-600 hover:bg-green-50"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View in Vast.ai
                  </Button>
                </div>
              </div>
              
              {/* User Feedback Section */}
              {instance?.id && onFeedbackSubmit && (
                <UserFeedback 
                  instanceId={instance.id}
                  onFeedbackSubmit={(worked, notes) => onFeedbackSubmit(instance.id, worked, notes)}
                />
              )}
            </div>
          )}

          {/* Error Message */}
          {progress?.status === 'error' && (
            <div className="bg-red-50 border border-red-200 p-md">
              <div className="flex items-center space-x-sm mb-sm">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <h4 className="font-viafont text-caption font-medium text-red-900">
                  Deployment Failed
                </h4>
              </div>
              
              <p className="font-viafont text-caption text-red-800 mb-md">
                {progress.message}
              </p>
              
              {onRetry && (
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={onRetry}
                  className="border-red-600 text-red-600 hover:bg-red-50"
                >
                  Try Again
                </Button>
              )}
            </div>
          )}

          {/* Logs Section */}
          <div className="space-y-sm">
            <div className="flex items-center justify-between">
              <h4 className="font-viafont text-caption font-medium text-black">
                Deployment Logs
              </h4>
              <div className="flex items-center space-x-2">
                {onRefreshLogs && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={onRefreshLogs}
                    disabled={isFetchingLogs}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    {isFetchingLogs ? (
                      <Loader className="w-4 h-4 animate-spin" />
                    ) : (
                      'Refresh Logs'
                    )}
                  </Button>
                )}
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowLogs(!showLogs)}
                >
                  {showLogs ? 'Hide' : 'Show'} Logs
                </Button>
              </div>
            </div>
            
            {showLogs && (
              <div className="bg-black text-green-400 p-md font-mono text-xs max-h-64 overflow-y-auto">
                {logs.length > 0 ? (
                  <>
                    <div className="text-yellow-400 mb-2">📋 Logs ({logs.length} entries):</div>
                    {logs.map((log, index) => (
                      <div key={index} className="mb-1">
                        {log}
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="text-gray-500">
                    No logs available yet. Logs will appear here during deployment.
                    <br />
                    <span className="text-blue-400">💡 Tip: Check browser console for detailed debugging information</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
} 