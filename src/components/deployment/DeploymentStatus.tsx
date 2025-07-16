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

  useEffect(() => {
    if (progress?.status === 'completed' && !isDeploying) {
      setShowLogs(true)
    }
    if (logs.length > 0 && !showLogs) {
      setShowLogs(true)
    }
  }, [progress?.status, isDeploying, logs.length, showLogs])

  const getStatusIcon = () => {
    if (!progress) return <Loader className="w-5 h-5 animate-spin text-blue-600" />
    switch (progress.status) {
      case 'completed': return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'error': return <AlertCircle className="w-5 h-5 text-red-600" />
      case 'running': return <Loader className="w-5 h-5 animate-spin text-blue-600" />
      default: return <div className="w-5 h-5 rounded-full bg-gray-300" />
    }
  }

  const getStatusColor = () => {
    switch (progress?.status) {
      case 'completed': return 'bg-green-600'
      case 'error': return 'bg-red-600'
      case 'running': return 'bg-blue-600'
      default: return 'bg-gray-400'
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
    return rate && !isNaN(rate) ? `$${rate.toFixed(3)}/hr` : 'N/A'
  }

  return (
    <Card className="border-2">
      <CardContent className="p-6 md:p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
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
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-dark-gray">
                {progress.step}: {progress.message}
              </span>
              <span className="text-dark-gray">
                {progress.progress}%
              </span>
            </div>
            <div className="w-full bg-gray-200 h-2 rounded">
              <div 
                className={`h-2 rounded transition-all duration-300 ${getStatusColor()}`}
                style={{ width: `${progress.progress}%` }}
              />
            </div>
            {progress.details && (
              <p className="text-sm text-dark-gray italic">
                {progress.details}
              </p>
            )}
          </div>
        )}

        {/* Info Notes */}
        {progress?.step === 'startup' && (
          <div className="bg-blue-50 border border-blue-200 p-4 rounded">
            <p className="text-sm text-blue-800">
              ⏱️ <strong>Instance Initialization:</strong> GPU instances take 15–30 seconds to appear in the Vast.ai system after creation.
            </p>
          </div>
        )}
        {progress?.step === 'error' && progress.message.includes('not found') && (
          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded">
            <p className="text-sm text-yellow-800">
              💡 <strong>Instance Not Found:</strong> This usually means the instance is still initializing. It may take 2–3 minutes to appear.
            </p>
          </div>
        )}

        {/* Instance Info */}
        {instance && (
          <div className="bg-gray-50 p-6 rounded space-y-4">
            <h4 className="text-sm font-semibold text-black">Instance Details</h4>
            <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <div>
                <span className="text-dark-gray">Instance ID:</span>
                <div className="flex items-center space-x-2 mt-1">
                  <code className="bg-white px-2 py-1 border text-black">{instance.id}</code>
                  <Button variant="ghost" size="sm" onClick={copyInstanceId} className="p-1 h-auto">
                    <Copy className="w-3 h-3" />
                  </Button>
                  {copiedInstanceId && (
                    <span className="text-green-600 text-xs">Copied!</span>
                  )}
                </div>
              </div>
              <div>
                <span className="text-dark-gray">GPU:</span>
                <p className="text-black font-medium mt-1">{instance.gpu_name}</p>
              </div>
              <div>
                <span className="text-dark-gray">Cost:</span>
                <p className="text-black font-medium mt-1">{formatHourlyRate(instance.hourly_rate)}</p>
              </div>
              <div>
                <span className="text-dark-gray">Status:</span>
                <p className="text-black font-medium mt-1 capitalize">{instance.status}</p>
              </div>
            </div>
            {instance.ssh_host && instance.ssh_port && (
              <div className="pt-4">
                <span className="text-dark-gray text-sm">SSH Access:</span>
                <code className="block bg-white px-2 py-1 border text-black mt-1 text-sm">
                  ssh root@{instance.ssh_host} -p {instance.ssh_port}
                </code>
              </div>
            )}
          </div>
        )}

        {/* Success Message */}
        {progress?.status === 'completed' && progress.progress === 100 && (
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 p-6 rounded">
              <div className="flex items-center space-x-2 mb-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <h4 className="text-sm font-semibold text-green-900">Deployment Successful!</h4>
              </div>
              <p className="text-sm text-green-800 mb-4">
                Your Succinct Prover is now running and connected to the network.
                You can monitor your instance in the Vast.ai dashboard.
              </p>
              <Button 
                size="sm" 
                variant="primary"
                onClick={() => window.open('https://console.vast.ai/instances/', '_blank')}
                className="bg-green-600 text-white hover:bg-green-700 flex items-center space-x-2 px-4 py-2"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                View in Vast.ai
              </Button>
            </div>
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
          <div className="bg-red-50 border border-red-200 p-6 rounded space-y-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <h4 className="text-sm font-semibold text-red-900">Deployment Failed : No Compatible Instances Found</h4>
            </div>
            <p className="text-sm text-red-800">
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
        <div className="space-y-4 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-black">Deployment Logs</h4>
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
            <div className="bg-black text-green-400 p-4 font-mono text-xs max-h-64 overflow-y-auto rounded space-y-1">
              {logs.length > 0 ? (
                <>
                  <div className="text-yellow-400 mb-2">📋 Logs ({logs.length} entries):</div>
                  {logs.map((log, index) => (
                    <div key={index} className="whitespace-pre-wrap">{log}</div>
                  ))}
                </>
              ) : (
                <div className="text-gray-500">
                  No logs available yet. Logs will appear here during deployment.
                  <br />
                  <span className="text-blue-400">💡 Tip: Check browser console for more debug details.</span>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
