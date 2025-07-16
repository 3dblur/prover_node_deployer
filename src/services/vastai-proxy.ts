export interface VastAIInstance {
  id: string
  status: 'creating' | 'running' | 'stopped' | 'destroyed'
  gpu_name: string
  cpu_cores: number
  ram_gb: number
  disk_gb: number
  hourly_rate?: number
  ssh_host?: string
  ssh_port?: number
  public_ipaddr?: string
}

export interface VastAICreateInstanceRequest {
  apiKey: string
  offerId: string             // Ask ID from bundle search results
  image: string               // KVM image path
  disk: number
  ssh_key: number             // SSH key ID for VM access (numeric)
  onstart?: string
  // env removed - values interpolated directly into onstart script
}

export interface DeploymentProgress {
  step: string
  message: string
  progress: number
  status: 'pending' | 'running' | 'completed' | 'error'
  details?: string
}

class VastAIProxyService {
  private baseUrl = 'http://localhost:3001/api/vast'
  
  async validateApiKey(apiKey: string): Promise<{ valid: boolean; error?: string; details?: any }> {
    try {
      console.log('🔑 Validating API key via backend proxy...')
      
      // Basic format validation
      if (!apiKey || apiKey.length < 20) {
        return {
          valid: false,
          error: 'API key appears to be too short. Expected format: long alphanumeric string'
        }
      }
      

      
      console.log('🌐 Making API validation request via backend proxy...')
      const response = await fetch(`${this.baseUrl}/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ apiKey })
      })
      
      console.log(`📡 Proxy Response: ${response.status} ${response.statusText}`)
      
      if (response.ok) {
        const data = await response.json()
        console.log('✅ API key validation successful')
        return data
      } else {
        const errorData = await response.json()
        console.error('❌ API validation failed:', response.status, errorData)
        return {
          valid: false,
          error: errorData.error || 'API validation failed',
          details: errorData.details
        }
      }
    } catch (error) {
      console.error('🚨 API key validation network error:', error)
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      
      if (errorMessage.includes('Failed to fetch') || errorMessage.includes('NetworkError') || errorMessage.includes('Load failed')) {
        return {
          valid: false,
          error: 'Unable to connect to backend server. Please ensure the backend server is running on port 3001.',
          details: { backendConnectionError: true, originalError: errorMessage }
        }
      }
      
      return {
        valid: false,
        error: `Network error: ${errorMessage}`,
        details: { networkError: true, originalError: errorMessage }
      }
    }
  }

  async getTemplates(apiKey: string): Promise<any> {
    try {
      console.log('📋 Fetching templates via backend proxy...')
      const response = await fetch(`${this.baseUrl}/templates?apiKey=${encodeURIComponent(apiKey)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        console.error('❌ Template fetch failed:', response.status, errorData)
        throw new Error(errorData.error || 'Failed to fetch templates')
      }
      
      const data = await response.json()
      console.log(`📊 Found ${data.total || 0} total templates, ${data.filtered || 0} suitable`)
      
      return data
    } catch (error) {
      console.error('🚨 Failed to fetch templates:', error)
      throw error
    }
  }

  async ensureSshKey(apiKey: string): Promise<string | null> {
    try {
      console.log('🔑 Ensuring SSH key exists via backend proxy...')
      const response = await fetch(`${this.baseUrl}/ssh-key`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ apiKey })
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        console.error('❌ SSH key creation/retrieval failed:', response.status, errorData)
        throw new Error(errorData.error || 'Failed to ensure SSH key')
      }
      
      const data = await response.json()
      console.log(`✅ SSH key ready: ${data.keyId}`)
      
      return data.keyId
    } catch (error) {
      console.error('🚨 Failed to ensure SSH key:', error)
      throw error
    }
  }

  async searchInstances(apiKey: string, gpuType: string, maxPrice?: number, minReliability?: number): Promise<any> {
    try {
      console.log('🔍 Searching for container instances via backend proxy...')
      const response = await fetch(`${this.baseUrl}/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ apiKey, gpuType, maxPrice, minReliability })
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        console.error('❌ Instance search failed:', response.status, errorData)
        
        // Use user-friendly message if available
        const errorMessage = errorData.userFriendlyMessage || errorData.error || `API request failed: ${response.status} ${response.statusText}`
        throw new Error(errorMessage)
      }
      
      const data = await response.json()
      console.log(`📊 Found ${data.total || 0} total offers, ${data.filtered || 0} suitable instances`)
      
      // Return the enhanced search response with metadata
      return {
        instances: data.instances || [],
        total: data.total || 0,
        filtered: data.filtered || 0,
        searchSummary: data.searchSummary || [],
        gpuTypesFound: data.gpuTypesFound || []
      }
    } catch (error) {
      console.error('🚨 Failed to search instances:', error)
      throw error
    }
  }

  async createInstance(request: VastAICreateInstanceRequest): Promise<VastAIInstance> {
    try {
      console.log('🏗️ Creating VM instance via backend proxy...')
      console.log(`🎯 Renting ask ${request.offerId} directly`)
      
      const response = await fetch(`${this.baseUrl}/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          apiKey: request.apiKey,
          offerId: request.offerId,
          image: request.image,
          disk: request.disk,
          ssh_key: request.ssh_key,
          onstart: request.onstart
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        console.error(`❌ Instance creation failed:`, errorData)
        
        // For billing issues, provide user-friendly message
        if (response.status === 400 && errorData.error?.includes('insufficient_credit')) {
          const errorMessage = `💳 Billing Issue: ${errorData.userFriendlyMessage || errorData.error}\n\n` +
            `🔗 Go to billing: ${errorData.helpUrl || 'https://vast.ai/console/billing/'}\n\n` +
            `ℹ️ After adding funds, you can retry the deployment.`
          throw new Error(errorMessage)
        }
        
        throw new Error(errorData.error || `Failed to create instance: ${response.status} ${response.statusText}`)
      }
      
      const data = await response.json()
      console.log(`✅ Instance creation successful`)
      console.log(`📋 Backend response: instanceId=${data.instanceId}`)
      
      // Use the actual instance ID returned by Vast.ai
      const actualInstanceId = data.instanceId || request.offerId
      
      return {
        id: actualInstanceId,
        status: 'creating',
        gpu_name: 'Unknown', // Will be updated when status is fetched
        cpu_cores: 0,
        ram_gb: 0,
        disk_gb: request.disk,
        hourly_rate: 0,
        ssh_host: undefined,
        ssh_port: undefined
      }
    } catch (error) {
      console.error('🚨 Instance creation failed:', error)
      throw error
    }
  }

  async createDockerContainer(request: {
    apiKey: string;
    offerId?: string;  // Make offerId optional
    proverAddress: string;
    privateKey?: string;
    gpuType: string;
    enableRetry?: boolean;  // Add enableRetry option
  }): Promise<any> {
    try {
      console.log('🐳 Creating Docker container using official Succinct image via backend proxy...')
      console.log('🔄 Retry system enabled:', request.enableRetry !== false)
      
      const response = await fetch(`${this.baseUrl}/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          apiKey: request.apiKey,
          offerId: request.offerId,  // Only send if provided
          proverAddress: request.proverAddress,
          privateKey: request.privateKey,
          gpuType: request.gpuType,
          enableRetry: request.enableRetry !== false  // Default to true
        })
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        console.error('❌ Docker container creation failed:', response.status, errorData)
        throw new Error(errorData.error || `Docker deployment failed: ${response.status} ${response.statusText}`)
      }
      
      const data = await response.json()
      console.log('✅ Docker container created successfully using official Succinct image:', data.instanceId)
      console.log('📋 Image:', data.image)
      console.log('⚡ Estimated startup time:', data.estimatedStartupTime)
      
      return data
    } catch (error) {
      console.error('🚨 Failed to create Docker container:', error)
      throw error
    }
  }

  async getInstanceStatus(apiKey: string, instanceId: string): Promise<VastAIInstance | null> {
    try {
      console.log(`📊 Getting status for instance ${instanceId} via backend proxy`)
      const response = await fetch(`${this.baseUrl}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ apiKey, instanceId })
      })
      
      if (!response.ok) {
        if (response.status === 404) {
          console.log(`❓ Instance ${instanceId} not found`)
          return null
        }
        const errorData = await response.json()
        console.error('❌ Failed to get instance status:', response.status, errorData)
        throw new Error(errorData.error || `Failed to get instance status: ${response.status} ${response.statusText}`)
      }
      
      const instance = await response.json()
      console.log(`✅ Instance status: ${instance.status}`)
      
      return instance
    } catch (error) {
      console.error('🚨 Failed to get instance status:', error)
      return null
    }
  }

  async executeCommand(_apiKey: string, instanceId: string, command: string): Promise<string> {
    try {
      // Note: Command execution via API is limited
      // For production, this would typically use SSH connection
      console.log(`[Backend Proxy] Executing command on instance ${instanceId}: ${command}`)
      
      // Simulate command execution for now
      // In real implementation, this would use SSH via the backend
      return `Command executed successfully via backend: ${command}`
    } catch (error) {
      console.error('Command execution failed:', error)
      throw error
    }
  }

  async verifyGpuAccess(apiKey: string, instanceId: string): Promise<{ success: boolean; gpuAccessible: boolean; output?: string; error?: string }> {
    try {
      console.log(`🔍 Verifying GPU access for instance ${instanceId}...`)
      
      const response = await fetch(`${this.baseUrl}/verify-gpu`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ apiKey, instanceId })
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        console.error('❌ GPU verification failed:', response.status, errorData)
        return {
          success: false,
          gpuAccessible: false,
          error: errorData.error || 'GPU verification request failed'
        }
      }
      
      const data = await response.json()
      console.log(`${data.gpuAccessible ? '✅' : '❌'} GPU verification result:`, data.message)
      
      return data
    } catch (error) {
      console.error('🚨 Failed to verify GPU access:', error)
      return {
        success: false,
        gpuAccessible: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  async destroyInstance(apiKey: string, instanceId: string): Promise<boolean> {
    try {
      console.log(`🗑️ Destroying instance ${instanceId} via backend proxy`)
      const response = await fetch(`${this.baseUrl}/destroy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ apiKey, instanceId })
      })
      
      if (response.ok) {
        console.log('✅ Instance destroyed successfully')
        return true
      } else {
        const errorData = await response.json()
        console.error('❌ Instance destruction failed:', errorData)
        return false
      }
    } catch (error) {
      console.error('🚨 Failed to destroy instance:', error)
      return false
    }
  }

  async getInstanceLogs(apiKey: string, instanceId: string): Promise<{ success: boolean; logs?: string; error?: string; result_url?: string }> {
    try {
      console.log(`📋 Fetching logs for instance ${instanceId} via backend proxy`)
      const response = await fetch(`${this.baseUrl}/logs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ apiKey, instanceId })
      })
      
      const data = await response.json()
      
      if (response.ok && data.success) {
        console.log('✅ Logs fetched successfully')
        return {
          success: true,
          logs: data.logs,
          result_url: data.result_url
        }
      } else {
        console.error('❌ Failed to fetch logs:', data.error)
        return {
          success: false,
          error: data.error || 'Failed to fetch logs'
        }
      }
    } catch (error) {
      console.error('🚨 Failed to fetch instance logs:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }
}

export const vastaiService = new VastAIProxyService() 