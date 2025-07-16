import { vastaiService } from './vastai-proxy';
import { useSimulatorStore } from '../store/simulatorStore';

export interface DeploymentResult {
  success: boolean;
  instance?: any;
  logs: string[];
  error?: string;
}

export class DeploymentService {
  private vastProxy = vastaiService;  // Use imported instance

  async validateApiKey(apiKey: string): Promise<{ valid: boolean; error?: string; details?: any }> {
    return this.vastProxy.validateApiKey(apiKey);
  }

  async searchInstances(apiKey: string, gpuType: string, maxPrice?: number, minReliability?: number): Promise<any> {
    return this.vastProxy.searchInstances(apiKey, gpuType, maxPrice, minReliability);
  }

  async deployProver(
    config: {
      apiKey: string;
      proverAddress: string;
      gpuType: string;
      privateKey?: string;
      maxPrice?: number;
      minReliability?: number;
    },
    onProgress?: (progress: any) => void
  ): Promise<any> {
    const { apiKey, proverAddress, gpuType, privateKey, maxPrice = 1.0, minReliability = 0.7 } = config;
    
    try {
      onProgress?.({ step: 'searching', message: 'Searching for available container instances...', progress: 10, status: 'running' });
      
      const searchResults = await this.searchInstances(apiKey, gpuType, maxPrice, minReliability);
      if (searchResults.instances.length === 0) {
        throw new Error('No available container instances found');
      }

      onProgress?.({ step: 'instance-found', message: `Found ${searchResults.instances.length} suitable instances, selecting best option...`, progress: 30, status: 'running' });

      const selectedOffer = searchResults.instances[0]; // Best priced instance
      const offerAskId = selectedOffer.ask_contract_id || selectedOffer.id;
      if (!offerAskId) {
        throw new Error('No ask ID found in selected instance');
      }

      onProgress?.({ step: 'docker-setup', message: 'Preparing Docker container deployment...', progress: 50, status: 'running' });

      onProgress?.({ step: 'creating', message: 'Deploying official Succinct Docker container with GPU support...', progress: 70, status: 'running' });

      // Deploy Docker container using the official Succinct image directly
      const result = await this.vastProxy.createDockerContainer({
        apiKey,
        offerId: offerAskId,
        proverAddress,
        privateKey,
        gpuType
      });

      onProgress?.({ step: 'completed', message: `Official Succinct Docker container deployed! Startup time: ${result.estimatedStartupTime}`, progress: 100, status: 'completed', details: result.instanceId });

      return {
        success: true,
        instance: result,
        logs: [`Docker container ${result.instanceId} deployed successfully`],
        deploymentType: 'docker',
        estimatedStartupTime: result.estimatedStartupTime,
        nextSteps: result.nextSteps
      };
    } catch (error) {
      // Consider logging error here for debugging
      console.error('Docker deployment failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown deployment error';
      
      onProgress?.({ step: 'error', message: errorMessage, progress: 0, status: 'error' });
      
      return {
        success: false,
        error: errorMessage,
        logs: [`Docker deployment failed: ${errorMessage}`]
      };
    }
  }

  async getInstanceStatus(apiKey: string, instanceId: string): Promise<any> {
    return this.vastProxy.getInstanceStatus(apiKey, instanceId);
  }

  async getDeploymentStatus(apiKey: string, instanceId: string): Promise<any> {
    return this.vastProxy.getInstanceStatus(apiKey, instanceId);
  }

  async destroyInstance(apiKey: string, instanceId: string): Promise<boolean> {
    return this.vastProxy.destroyInstance(apiKey, instanceId);
  }

  async getInstanceLogs(apiKey: string, instanceId: string): Promise<{ success: boolean; logs?: string; error?: string }> {
    return this.vastProxy.getInstanceLogs(apiKey, instanceId);
  }

  // Add other methods as needed
}

export const deploymentService = new DeploymentService(); 