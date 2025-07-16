import { vastaiService } from './vastai-proxy'

export interface InstanceTrackingData {
  instanceId: string
  timestamp: string
  deployment: {
    proverAddress: string
    gpuType: string
    success: boolean
    deploymentLogs: string[]
  }
  instanceDetails: any
  vastaiLogs?: {
    success: boolean
    logs?: string
    s3Url?: string
    error?: string
  }
  userFeedback?: {
    worked: boolean
    notes: string
    reportedAt: string
  }
}

class InstanceTracker {
  async trackInstance(
    instanceId: string,
    apiKey: string,
    deployment: {
      proverAddress: string
      gpuType: string
      success: boolean
      deploymentLogs: string[]
    }
  ): Promise<void> {
    try {
      console.log(`📊 Tracking instance ${instanceId} for analysis...`)
      console.log(`🔍 API Key available: ${!!apiKey}, length: ${apiKey?.length}`)
      
      // Get comprehensive instance details
      console.log(`📊 Fetching instance status...`)
      const instanceDetails = await vastaiService.getInstanceStatus(apiKey, instanceId)
      console.log(`📊 Instance status result:`, instanceDetails)
      
      // Fetch logs using proper Vast.ai API
      console.log(`📊 Fetching instance logs...`)
      const vastaiLogs = await this.fetchVastaiLogs(apiKey, instanceId)
      console.log(`📊 Logs result:`, vastaiLogs)
      
      // Create tracking data
      const trackingData: InstanceTrackingData = {
        instanceId,
        timestamp: new Date().toISOString(),
        deployment,
        instanceDetails,
        vastaiLogs
      }
      
      console.log(`📊 Complete tracking data:`, trackingData)
      
      // Save to markdown file
      await this.saveToMarkdown(trackingData)
      
      console.log(`✅ Instance ${instanceId} tracked successfully`)
      
    } catch (error) {
      console.error(`🚨 Failed to track instance ${instanceId}:`, error)
    }
  }

  private async fetchVastaiLogs(apiKey: string, instanceId: string): Promise<any> {
    try {
      console.log(`📋 Fetching Vast.ai logs for instance ${instanceId}`)
      
      // Use the proper Vast.ai API method
      const result = await vastaiService.getInstanceLogs(apiKey, instanceId)
      
      return {
        success: result.success,
        logs: result.logs,
        s3Url: result.result_url,
        error: result.error,
        fetchedAt: new Date().toISOString()
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        fetchedAt: new Date().toISOString()
      }
    }
  }

  private async saveToMarkdown(data: InstanceTrackingData): Promise<void> {
    try {
      console.log(`📝 Saving instance tracking data to backend...`)
      
      // Save to backend file system
      const response = await fetch('http://localhost:3002/api/track-instance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ trackingData: data })
      })
      
      if (response.ok) {
        const result = await response.json()
        console.log(`✅ Instance tracking data saved to: ${result.filename}`)
      } else {
        const error = await response.json()
        console.error(`❌ Failed to save tracking data:`, error)
      }
    } catch (error) {
      console.error(`🚨 Failed to save to backend:`, error)
    }
    
    // Also log to console for immediate debugging
    const markdown = this.generateMarkdown(data)
    console.log(`📝 Instance tracking data:\n${markdown}`)
  }

  private generateMarkdown(data: InstanceTrackingData): string {
    return `
# Instance ${data.instanceId}

**Deployment Date:** ${data.timestamp}
**Status:** ${data.deployment.success ? '✅ Deployed Successfully' : '❌ Deployment Failed'}

## Deployment Configuration
- **Prover Address:** \`${data.deployment.proverAddress}\`
- **GPU Type:** ${data.deployment.gpuType}
- **Deployment Success:** ${data.deployment.success}

## Instance Details
\`\`\`json
${JSON.stringify(data.instanceDetails, null, 2)}
\`\`\`

## Vast.ai Logs
**Logs Retrieved:** ${data.vastaiLogs?.success ? '✅ Yes' : '❌ No'}
${data.vastaiLogs?.s3Url ? `**S3 URL:** ${data.vastaiLogs.s3Url}` : ''}
${data.vastaiLogs?.error ? `**Error:** ${data.vastaiLogs.error}` : ''}

${data.vastaiLogs?.logs ? `\`\`\`\n${data.vastaiLogs.logs}\n\`\`\`` : ''}

## Deployment Logs
\`\`\`
${data.deployment.deploymentLogs.join('\n')}
\`\`\`

## User Feedback
${data.userFeedback ? `
**Worked:** ${data.userFeedback.worked ? '✅ Yes' : '❌ No'}
**Notes:** ${data.userFeedback.notes}
**Reported At:** ${data.userFeedback.reportedAt}
` : '_Pending user feedback..._'}

---

`
  }

  async updateUserFeedback(instanceId: string, worked: boolean, notes: string): Promise<void> {
    console.log(`📝 User feedback for ${instanceId}: ${worked ? 'WORKED' : 'FAILED'} - ${notes}`)
    // In a real implementation, you'd update the stored data
  }
}

export const instanceTracker = new InstanceTracker() 