const express = require('express');
const cors = require('cors');
const axios = require('axios');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const compression = require('compression');
const { exec } = require('child_process');
const { promisify } = require('util');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const execAsync = promisify(exec);

const app = express();
const PORT = process.env.PORT || 3001;
const VAST_AI_BASE_URL = 'https://console.vast.ai/api/v0';

// Security middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false
}));

// Compression middleware
app.use(compression());

// Logging middleware
app.use(morgan('combined'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // Allow localhost for development
    if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
      return callback(null, true);
    }
    
    // Add your production domains here
    const allowedOrigins = [
      'https://your-production-domain.com',
      'https://prover-sim.vercel.app'
    ];
    
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    
    // For development, allow all origins
    if (process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key']
};

app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Utility function to create Vast.ai headers (API key goes in URL, not headers)
const createVastAiHeaders = () => ({
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'User-Agent': 'ProverSim/1.0.0'
});

// Utility function to create Vast.ai URL with API key parameter
const createVastAiUrl = (endpoint, apiKey, additionalParams = {}) => {
  const url = new URL(`${VAST_AI_BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', apiKey);
  
  // Add any additional query parameters
  Object.entries(additionalParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, value.toString());
    }
  });
  
  return url.toString();
};

// Utility function to handle Vast.ai API errors
const handleVastAiError = (error, res) => {
  console.error('Vast.ai API Error:', {
    status: error.response?.status,
    statusText: error.response?.statusText,
    data: error.response?.data,
    message: error.message
  });

  if (error.response) {
    // The request was made and the server responded with a status code
    const status = error.response.status;
    const data = error.response.data;
    
    let errorMessage = 'API request failed';
    let userFriendlyMessage = '';
    
    switch (status) {
      case 400:
        if (data?.error === 'insufficient_credit') {
          errorMessage = 'Insufficient credit in your Vast.ai account';
          userFriendlyMessage = 'Your Vast.ai account needs more funds. Please:\n' +
            '1. Go to https://vast.ai/console/billing/\n' +
            '2. Add a credit card or deposit funds\n' +
            '3. Ensure you have at least $5-10 for initial deployment\n' +
            '4. Try the deployment again';
        } else if (data?.error === 'instance_not_available') {
          errorMessage = 'Selected GPU instance is no longer available';
          userFriendlyMessage = 'The instance was taken by another user. Please retry - our smart fallback will find alternatives.';
        } else {
          errorMessage = data?.msg || data?.message || 'Invalid request parameters';
        }
        break;
      case 401:
        errorMessage = 'Invalid API key. Please check your Vast.ai API key.';
        userFriendlyMessage = 'Your API key is invalid or expired. Please:\n' +
          '1. Go to https://vast.ai/console/cli/\n' +
          '2. Generate a new API key\n' +
          '3. Ensure billing is setup first\n' +
          '4. Try again with the new key';
        break;
      case 403:
        errorMessage = 'Insufficient permissions. Please check your API key permissions.';
        userFriendlyMessage = 'Your API key lacks required permissions. Ensure it has full access to create instances.';
        break;
      case 429:
        errorMessage = 'Rate limit exceeded. Please wait a moment and try again.';
        userFriendlyMessage = 'Too many requests. Please wait 30 seconds and try again.';
        break;
      case 500:
      case 502:
      case 503:
      case 504:
        errorMessage = 'Vast.ai service is temporarily unavailable. Please try again later.';
        userFriendlyMessage = 'Vast.ai servers are experiencing issues. Please try again in a few minutes.';
        break;
      default:
        errorMessage = data?.message || data?.msg || `API request failed with status ${status}`;
    }
    
    return res.status(status).json({
      error: errorMessage,
      userFriendlyMessage,
      details: data,
      status: status,
      helpUrl: status === 400 && data?.error === 'insufficient_credit' 
        ? 'https://vast.ai/console/billing/' 
        : 'https://vast.ai/console/'
    });
  } else if (error.request) {
    // The request was made but no response was received
    console.error('No response received:', error.request);
    return res.status(503).json({
      error: 'Unable to connect to Vast.ai service. Please try again later.',
      userFriendlyMessage: 'Network connection to Vast.ai failed. Check your internet connection and try again.',
      details: 'Network error or service unavailable'
    });
  } else {
    // Something happened in setting up the request
    console.error('Request setup error:', error.message);
    return res.status(500).json({
      error: 'Internal server error',
      userFriendlyMessage: 'An unexpected error occurred. Please try again.',
      details: error.message
    });
  }
};

// API Key validation endpoint
app.post('/api/vast/validate', async (req, res) => {
  try {
    const { apiKey } = req.body;
    
    if (!apiKey) {
      return res.status(400).json({
        error: 'API key is required',
        valid: false
      });
    }

    console.log('🔑 Validating API key...');
    
    const response = await axios.get(createVastAiUrl('/users/current/', apiKey), {
      headers: createVastAiHeaders(),
      timeout: 10000
    });

    console.log('✅ API key validation successful');
    
    res.json({
      valid: true,
      details: {
        userId: response.data.id,
        email: response.data.email
      }
    });
  } catch (error) {
    console.error('❌ API key validation failed');
    
    if (error.response?.status === 401) {
      return res.status(401).json({
        valid: false,
        error: 'Invalid API key. Please check your Vast.ai API key.'
      });
    }
    
    handleVastAiError(error, res);
  }
});

// Search container instances endpoint (Docker-based deployment)
app.post('/api/vast/search', async (req, res) => {
  try {
    const { apiKey, gpuType, maxPrice, minReliability } = req.body;
    
    if (!apiKey) {
      return res.status(400).json({ error: 'API key is required' });
    }

    console.log(`🐳 Searching for ${gpuType || 'available'} container instances...`);

    // Search for container instances (Docker-based)
    const searchResults = await searchContainerInstances(apiKey, gpuType, maxPrice, minReliability);
    
    res.json(searchResults);
    
  } catch (error) {
    console.error('🚨 Container instance search failed');
    handleVastAiError(error, res);
  }
});

// Comprehensive search function supporting both VM and Docker deployment
async function searchInstances(apiKey, gpuType, deploymentMode) {
  const results = {
    vmInstances: [],
    dockerInstances: [],
    total: 0,
    vmAvailable: 0,
    dockerAvailable: 0,
    recommendedMode: 'docker',
    instances: [],
    gpuTypesFound: []
  };

  try {
    // 1. Search for VM instances first
    if (deploymentMode === 'auto' || deploymentMode === 'vm') {
      console.log('🖥️ Searching for VM-capable instances...');
      const vmParams = new URLSearchParams({
        reliability_min: '0.70',  // Reduced from 0.90
        verified: 'false',        // Allow unverified hosts
        inet_up_min: '10',        // Reduced from 25
        inet_down_min: '25',      // Reduced from 50
        cpu_arch: 'amd64',
        has_avx: 'true',
        vms_enabled: 'true',
        order: 'dph_total+'       // Order by price (cheapest first)
      });

      const vmResponse = await axios.get(createVastAiUrl('/bundles', apiKey, {
        ...Object.fromEntries(vmParams),
        gpu_name: gpuType
      }), {
        headers: createVastAiHeaders(),
        timeout: 15000
      });

      console.log(`🔍 VM API Response status: ${vmResponse.status}`);
      console.log(`🔍 VM API Response data structure:`, Object.keys(vmResponse.data || {}));
      console.log(`🔍 VM API Response sample:`, JSON.stringify(vmResponse.data, null, 2).substring(0, 500));

      const vmInstances = (vmResponse.data.offers || []).filter(i =>
        i.vms_enabled === true &&
        (!gpuType || i.gpu_name.toLowerCase().includes(gpuType.toLowerCase()))
      );

      results.vmInstances = vmInstances.slice(0, 10);
      results.vmAvailable = vmInstances.length;
      
      console.log(`🖥️ Found ${vmInstances.length} VM-capable instances`);
      if (vmInstances.length > 0) {
        console.log(`🔍 Sample VM instance fields:`, Object.keys(vmInstances[0]));
        console.log(`🔍 Sample VM instance ID: ${vmInstances[0].id}`);
      } else {
        console.log(`🔍 No VM instances found. Total offers in response: ${vmResponse.data.offers?.length || 0}`);
        if (vmResponse.data.offers?.length > 0) {
          console.log(`🔍 Sample offer structure:`, Object.keys(vmResponse.data.offers[0]));
          console.log(`🔍 Sample offer vms_enabled:`, vmResponse.data.offers[0].vms_enabled);
        }
      }
    }

    // 2. Search for Docker instances with progressive relaxation
    if (deploymentMode === 'auto' || deploymentMode === 'docker') {
      console.log('🐳 Searching for Docker-capable instances...');
      
      // Try multiple search strategies with increasing flexibility
      const searchStrategies = [
        {
          name: 'strict',
          params: {
            reliability_min: '0.85',
            verified: 'true',
            inet_up_min: '25',
            inet_down_min: '50',
            cpu_arch: 'amd64',
            has_avx: 'true',
            order: 'reliability-'
          }
        },
        {
          name: 'relaxed',
          params: {
            reliability_min: '0.70',
            verified: 'false',
            inet_up_min: '10',
            inet_down_min: '25',
            cpu_arch: 'amd64',
            has_avx: 'true',
            order: 'dph_total+'
          }
        },
        {
          name: 'flexible',
          params: {
            reliability_min: '0.50',
            verified: 'false',
            inet_up_min: '5',
            inet_down_min: '10',
            cpu_arch: 'amd64',
            order: 'dph_total+'
          }
        }
      ];

      let dockerInstances = [];
      
      for (const strategy of searchStrategies) {
        console.log(`🔍 Trying ${strategy.name} search strategy...`);
        
        const dockerParams = new URLSearchParams(strategy.params);
        
        try {
          const dockerResponse = await axios.get(createVastAiUrl('/bundles', apiKey, {
            ...Object.fromEntries(dockerParams),
            gpu_name: gpuType
          }), {
            headers: createVastAiHeaders(),
            timeout: 15000
          });

          console.log(`🔍 Docker API Response status: ${dockerResponse.status}`);
          console.log(`🔍 Docker API Response data structure:`, Object.keys(dockerResponse.data || {}));
          console.log(`🔍 Docker API Response sample:`, JSON.stringify(dockerResponse.data, null, 2).substring(0, 500));

          const strategyInstances = (dockerResponse.data.offers || []).filter(i =>
            (!gpuType || i.gpu_name.toLowerCase().includes(gpuType.toLowerCase()))
          );

          console.log(`🔍 Strategy ${strategy.name}: Found ${strategyInstances.length} instances`);
          if (strategyInstances.length > 0) {
            console.log(`🔍 Sample instance fields:`, Object.keys(strategyInstances[0]));
            dockerInstances = strategyInstances;
            break; // Found instances, stop trying other strategies
          } else {
            console.log(`🔍 No instances found with ${strategy.name} strategy. Total offers: ${dockerResponse.data.offers?.length || 0}`);
            if (dockerResponse.data.offers?.length > 0) {
              console.log(`🔍 Sample offer GPU name:`, dockerResponse.data.offers[0].gpu_name);
              console.log(`🔍 Looking for GPU type:`, gpuType);
            }
          }
        } catch (strategyError) {
          console.log(`❌ ${strategy.name} search failed: ${strategyError.message}`);
        }
      }

      results.dockerInstances = dockerInstances.slice(0, 10);
      results.dockerAvailable = dockerInstances.length;
      
      console.log(`🐳 Found ${dockerInstances.length} Docker-capable instances total`);
    }

    // 3. If no instances found for specific GPU, try broader search
    if (results.vmAvailable === 0 && results.dockerAvailable === 0 && gpuType) {
      console.log('🔄 No instances found for specific GPU, trying broader search...');
      
      // Try searching for any GPU instances
      const broadParams = new URLSearchParams({
        reliability_min: '0.50',
        verified: 'false',
        inet_up_min: '5',
        inet_down_min: '10',
        cpu_arch: 'amd64',
        order: 'dph_total+'
      });

      try {
        const broadResponse = await axios.get(createVastAiUrl('/bundles', apiKey, 
          Object.fromEntries(broadParams)
        ), {
          headers: createVastAiHeaders(),
          timeout: 15000
        });

        const broadInstances = (broadResponse.data.offers || []);
        
        if (broadInstances.length > 0) {
          console.log(`🌐 Found ${broadInstances.length} instances with any GPU type`);
          results.dockerInstances = broadInstances.slice(0, 10);
          results.dockerAvailable = broadInstances.length;
          results.gpuTypesFound = [...new Set(broadInstances.map(i => i.gpu_name))].slice(0, 5);
          
          // Debug: Log the first few instance IDs to see what we're working with
          console.log(`🔍 Sample instance IDs:`, broadInstances.slice(0, 3).map(i => ({
            id: i.id,
            ask_id: i.ask_id,
            gpu_name: i.gpu_name,
            rentable: i.rentable
          })));
        }
      } catch (broadError) {
        console.log(`❌ Broad search failed: ${broadError.message}`);
      }
    }

    // 4. Determine recommendation and combined results
    if (results.vmAvailable > 0) {
      results.recommendedMode = 'vm';
      results.instances = results.vmInstances;
      console.log('✅ Recommending VM deployment (better performance, full system access)');
    } else if (results.dockerAvailable > 0) {
      results.recommendedMode = 'docker';
      results.instances = results.dockerInstances;
      console.log('✅ Recommending Docker deployment (VMs not available, Docker is reliable)');
    } else {
      console.log('❌ No suitable instances found with all search strategies');
      return {
        ...results,
        error: 'No suitable instances found',
        userFriendlyMessage: `No instances available for ${gpuType || 'any GPU type'}. The market is currently very tight. Try again in a few minutes or consider different GPU types.`
      };
    }

    results.total = results.vmAvailable + results.dockerAvailable;
    if (results.gpuTypesFound.length === 0) {
      results.gpuTypesFound = [...new Set(results.instances.map(i => i.gpu_name))].slice(0, 5);
    }

    return results;

  } catch (error) {
    console.error('🚨 Search failed:', error.message);
    throw error;
  }
}

// Simplified VM-only search function
async function searchVMInstances(apiKey, gpuType) {
  try {
    // Demo mode for testing
    if (apiKey === 'test-api-key' || apiKey.startsWith('demo-')) {
      console.log('🧪 Using demo VM instance data for testing');
      return {
        instances: [
          {
            id: 'demo-vm-12345',
            asks: [{ id: 'demo-ask-12345' }],
            gpu_name: gpuType ? gpuType.toUpperCase() : 'RTX3090',
            reliability: 0.95,
            rentable: true,
            dph_total: 0.30,
            cpu_cores: 8,
            ram: 32,
            public_ipaddr: '203.0.113.1',
            ssh_port: 22,
            vms_enabled: true
          },
          {
            id: 'demo-vm-67890',
            asks: [{ id: 'demo-ask-67890' }],
            gpu_name: gpuType ? gpuType.toUpperCase() : 'RTX4090',
            reliability: 0.98,
            rentable: true,
            dph_total: 0.25,
            cpu_cores: 16,
            ram: 64,
            public_ipaddr: '203.0.113.2',
            ssh_port: 22,
            vms_enabled: true
          }
        ],
        total: 2,
        filtered: 2,
        searchSummary: [`Demo VM: 2 available`],
        gpuTypesFound: [gpuType ? gpuType.toUpperCase() : 'RTX3090', 'RTX4090']
      };
    }
    
    console.log('🖥️ Searching for VM-capable instances...');
    
    // Build search parameters that match the official CLI
    const searchParams = {
      order: 'dph_total+'       // Order by price (cheapest first)
    };
    
    // Add GPU type filter if specified - use proper query format
    if (gpuType) {
      searchParams.query = gpuType.toLowerCase();
    }
    
    const response = await axios.get(createVastAiUrl('/bundles/', apiKey, searchParams), {
      headers: createVastAiHeaders(),
      timeout: 15000
    });

    console.log(`🔍 VM API Response status: ${response.status}`);
    
    // Filter instances - MUST support VMs and match GPU requirements
    const vmInstances = (response.data.offers || []).filter(i => {
      // Check if instance is rentable
      if (i.rentable === false) return false;
      
      // CRITICAL: Must support VMs for our use case
      if (i.vms_enabled !== true) return false;
      
      // If no GPU type specified, include all VM-capable instances
      if (!gpuType) return true;
      
      // Check GPU name match (case insensitive)
      const instanceGpu = (i.gpu_name || '').toLowerCase();
      const searchGpu = gpuType.toLowerCase();
      
      return instanceGpu.includes(searchGpu) || 
             instanceGpu.replace(/\s+/g, '').includes(searchGpu.replace(/\s+/g, ''));
    });

    console.log(`🖥️ Found ${vmInstances.length} VM-capable instances`);
    
    if (vmInstances.length === 0) {
      console.log('❌ No VM instances found');
      return {
        instances: [],
        total: 0,
        filtered: 0,
        error: 'No suitable VM instances found',
        userFriendlyMessage: `No VM instances available for ${gpuType || 'any GPU type'}. The market is currently very tight. Try again in a few minutes or consider different GPU types.`,
        gpuTypesFound: []
      };
    }

    const instances = vmInstances.slice(0, 10);
    const gpuTypesFound = [...new Set(instances.map(i => i.gpu_name))].slice(0, 5);

    return {
      instances,
      total: vmInstances.length,
      filtered: instances.length,
      gpuTypesFound,
      searchSummary: [`VM: ${vmInstances.length} available`]
    };

  } catch (error) {
    console.error('🚨 VM search failed:', error.message);
    throw error;
  }
}

// Container instance search function (Docker-based deployment)
async function searchContainerInstances(apiKey, gpuType, maxPrice = 1.0, minReliability = 0.7) {
  try {
    console.log('🐳 Searching for container-capable instances...');
    
    // Build search parameters optimized for container deployment
    const searchParams = {
      order: 'dph_total+',       // Order by price (cheapest first)
      verified: 'false'          // Allow unverified hosts for better availability
    };
    
    // Add GPU type filter if specified
    if (gpuType) {
      searchParams.gpu_name = gpuType.toLowerCase();
    }
    
    const response = await axios.get(createVastAiUrl('/bundles/', apiKey, searchParams), {
      headers: createVastAiHeaders(),
      timeout: 15000
    });

    console.log(`🔍 Container API Response status: ${response.status}`);
    
    // Filter instances - Focus on container-capable instances (include VM-capable for Docker)
    const containerInstances = (response.data.offers || []).filter(i => {
      // Check if instance is rentable
      if (i.rentable === false) return false;
      
      // NOTE: We include both VM-capable and container-only instances
      // VM-capable instances can also run Docker containers
      
      // Price filtering
      if (maxPrice && i.dph_total > maxPrice) return false;
      
      // Reliability filtering
      if (minReliability && i.reliability2 < minReliability) return false;
      
      // Basic hardware requirements for Docker deployment
      if (i.cpu_cores < 4) return false;           // Minimum 4 CPU cores
      if (i.cpu_ram < 8192) return false;          // Minimum 8GB RAM (in MB)
      
      // GPU filtering if specified
      if (gpuType) {
        const instanceGpu = (i.gpu_name || '').toLowerCase();
        const searchGpu = gpuType.toLowerCase();
        
        const gpuMatch = instanceGpu.includes(searchGpu) || 
                        instanceGpu.replace(/\s+/g, '').includes(searchGpu.replace(/\s+/g, ''));
        
        if (!gpuMatch) return false;
      }
      
      return true;
    });

    console.log(`🐳 Found ${containerInstances.length} container-capable instances`);
    
    if (containerInstances.length === 0) {
      console.log('❌ No container instances found');
      return {
        instances: [],
        total: 0,
        filtered: 0,
        error: 'No suitable container instances found',
        userFriendlyMessage: `No container instances available for ${gpuType || 'any GPU type'} within price range $${maxPrice}/hr. Try adjusting your filters or check back later.`,
        gpuTypesFound: []
      };
    }

    // Sort by price (cheapest first) and take top 20
    const sortedInstances = containerInstances
      .sort((a, b) => a.dph_total - b.dph_total)
      .slice(0, 20);
    
    const gpuTypesFound = [...new Set(sortedInstances.map(i => i.gpu_name))].slice(0, 10);
    
    // Find recommended instance (best price/performance ratio)
    const recommendedInstance = sortedInstances.find(i => 
      i.reliability2 > 0.8 && i.dph_total < 0.5
    ) || sortedInstances[0];

    return {
      instances: sortedInstances,
      total: containerInstances.length,
      filtered: sortedInstances.length,
      gpuTypesFound,
      searchSummary: [`Container: ${containerInstances.length} available`],
      recommendedInstance: recommendedInstance?.id,
      priceRange: {
        min: Math.min(...sortedInstances.map(i => i.dph_total)),
        max: Math.max(...sortedInstances.map(i => i.dph_total))
      }
    };

  } catch (error) {
    console.error('🚨 Container search failed:', error.message);
    throw error;
  }
}

// ====== RETRY DEPLOYMENT SYSTEM ======

// Check instance logs for success/failure patterns
async function checkInstanceLogs(apiKey, instanceId) {
  try {
    console.log(`📋 Checking logs for instance ${instanceId}...`);
    
    // Request logs from Vast.ai
    const requestResponse = await axios.put(
      `https://console.vast.ai/api/v0/instances/request_logs/${instanceId}/`,
      {},
      { 
        headers: { 
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000 
      }
    );
    
    if (!requestResponse.data || !requestResponse.data.success) {
      return { status: 'unknown', reason: 'Log request failed' };
    }
    
    // Wait for logs to be generated
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Fetch actual logs from S3
    const logUrl = requestResponse.data.result_url || requestResponse.data.temp_download_url || requestResponse.data.url;
    if (!logUrl) {
      return { status: 'unknown', reason: 'No log URL provided' };
    }
    
    const logResponse = await axios.get(logUrl, { timeout: 10000 });
    const logs = logResponse.data;
    
    console.log(`📝 Analyzing logs (${logs.length} chars)...`);
    
    // SUCCESS PATTERNS - CPU prover mode working
    const successPatterns = [
      'no CUDA support detected, using CPU prover',
      'Starting Node on Succinct Network',
      'Found one unassigned request to bid on',
      'Submitting a bid'
    ];
    
    // FAILURE PATTERNS - Error loops and crashes  
    const failurePatterns = [
      'Docker is not available or you don\'t have the necessary permissions',
      'permission denied',
      'manifest for public.ecr.aws/succinct-labs/spn-node:latest not found',
      'Error response from daemon',
      'No such container',
      'Container exited with code',
      'OCI runtime create failed'
    ];
    
    // Check for failure patterns first
    for (const pattern of failurePatterns) {
      if (logs.includes(pattern)) {
        console.log(`❌ Failure detected: ${pattern}`);
        return { 
          status: 'failed', 
          reason: pattern,
          logs: logs.slice(-500) // Last 500 chars for debugging
        };
      }
    }
    
    // Check for success patterns
    const successCount = successPatterns.filter(pattern => logs.includes(pattern)).length;
    if (successCount >= 2) {
      console.log(`✅ Success detected! Found ${successCount} success indicators`);
      return { 
        status: 'success', 
        reason: `CPU prover mode active with ${successCount} success indicators`,
        logs: logs.slice(-500)
      };
    }
    
    // If no clear patterns, check if it's still starting up
    if (logs.length < 100) {
      return { status: 'starting', reason: 'Container still initializing' };
    }
    
    return { 
      status: 'unknown', 
      reason: 'No clear success or failure patterns detected',
      logs: logs.slice(-500)
    };
    
  } catch (error) {
    console.error('🚨 Log checking failed:', error.message);
    return { status: 'unknown', reason: `Log check error: ${error.message}` };
  }
}

// Cleanup failed instance
async function cleanupFailedInstance(apiKey, instanceId, reason) {
  try {
    console.log(`🗑️ Cleaning up failed instance ${instanceId}: ${reason}`);
    
    const response = await axios.delete(
      createVastAiUrl(`/instances/${instanceId}/`, apiKey),
      { headers: createVastAiHeaders(), timeout: 15000 }
    );
    
    if (response.data && response.data.success) {
      console.log(`✅ Successfully destroyed instance ${instanceId}`);
      return true;
    } else {
      console.log(`⚠️ Destroy request sent for ${instanceId} - response: ${JSON.stringify(response.data)}`);
      return true; // Consider it successful even if response is unclear
    }
    
  } catch (error) {
    console.error(`🚨 Failed to cleanup instance ${instanceId}:`, error.message);
    return false; // Don't fail the whole process, just log the cleanup failure
  }
}

// Main retry deployment function with log-based monitoring
async function deployWithRetry(apiKey, offers, proverAddress, privateKey, gpuType) {
  const maxRetries = Math.min(5, offers.length);
  console.log(`🔄 Starting retry deployment - will try ${maxRetries} offers if needed`);
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const offer = offers[attempt - 1];
    console.log(`\n🚀 Attempt ${attempt}/${maxRetries} - Trying offer ${offer.id} on host ${offer.host_id}`);
    
    try {
      // Deploy instance
      const deployResult = await deployDockerContainer(apiKey, offer.id, proverAddress, privateKey, gpuType);
      const instanceId = deployResult.instanceId;
      
      console.log(`⏳ Waiting 45 seconds for instance ${instanceId} to start up...`);
      await new Promise(resolve => setTimeout(resolve, 45000));
      
      // Check logs for success/failure
      const logResult = await checkInstanceLogs(apiKey, instanceId);
      
      if (logResult.status === 'success') {
        console.log(`🎉 SUCCESS! Instance ${instanceId} is working with CPU prover mode`);
        return {
          ...deployResult,
          attempt: attempt,
          totalAttempts: maxRetries,
          logStatus: logResult,
          retryHistory: `Succeeded on attempt ${attempt}/${maxRetries}`
        };
      }
      
      if (logResult.status === 'failed') {
        console.log(`❌ Instance ${instanceId} failed: ${logResult.reason}`);
        await cleanupFailedInstance(apiKey, instanceId, logResult.reason);
        
        if (attempt < maxRetries) {
          console.log(`🔄 Retrying with next offer...`);
          continue;
        }
      }
      
      if (logResult.status === 'starting' || logResult.status === 'unknown') {
        console.log(`❌ Instance ${instanceId} not ready after 45 seconds: ${logResult.reason}`);
        console.log(`🗑️ Destroying instance and trying next offer...`);
        await cleanupFailedInstance(apiKey, instanceId, `Timeout after 45 seconds: ${logResult.reason}`);
        
        if (attempt < maxRetries) {
          console.log(`🔄 Retrying with next offer...`);
          continue;
        }
      }
      
    } catch (error) {
      console.error(`🚨 Attempt ${attempt} failed:`, error.message);
      
      if (attempt < maxRetries) {
        console.log(`🔄 Retrying with next offer...`);
        continue;
      }
    }
  }
  
  throw new Error(`❌ All ${maxRetries} deployment attempts failed. No working instance found.`);
}

// Docker container deployment function
async function deployDockerContainer(apiKey, offerId, proverAddress, privateKey, gpuType) {
  try {
    console.log(`🐳 Deploying Docker container for prover: ${proverAddress}`);
    
    // Deploy direct Docker container using official Succinct image (following Docker.md)
    const payload = {
      image: 'public.ecr.aws/succinct-labs/spn-node:latest-gpu',  // Official Succinct prover image
      disk: 100,  // 100GB storage
      runtype: 'docker',  // Direct Docker container deployment
      args: [
        'prove',
        '--rpc-url', 'https://rpc.sepolia.succinct.xyz',
        '--throughput', '10485606',
        '--bid', '1.01',
        '--private-key', privateKey || 'PLACEHOLDER_MANUAL_SETUP',
        '--prover', proverAddress
      ],
      env: {
        NETWORK_PRIVATE_KEY: privateKey || 'PLACEHOLDER_MANUAL_SETUP',
        PROVER_ADDRESS: proverAddress,
        SUCCINCT_RPC_URL: 'https://rpc.sepolia.succinct.xyz',
        PGUS_PER_SECOND: '10485606',
        PROVE_PER_BPGU: '1.01',
      },
      gpu_required: true,  // Ensure GPU access
      gpu_count: 1,        // Single GPU requirement
      docker_options: '--gpus all --network host --restart unless-stopped'  // Docker runtime options
    };

    console.log(`🚀 Creating container instance with offer ID: ${offerId}`);
    
    // Create container instance via Vast.ai API
    const response = await axios.put(
      createVastAiUrl(`/asks/${offerId}/`, apiKey),
      payload,
      { headers: createVastAiHeaders(), timeout: 30000 }
    );

    if (response.data && (response.data.success || response.data.new_contract)) {
      const instanceId = response.data.new_contract || response.data.id;
      
      console.log(`✅ Container instance created successfully: ${instanceId}`);
      
      return {
        success: true,
        instanceId: instanceId,
        message: 'Docker container deployed successfully using official Succinct image',
        mode: 'docker',
        image: payload.image,
        proverAddress: proverAddress,
        deploymentType: 'container',
        estimatedStartupTime: '30-60 seconds',
        dockerCommand: `docker run --gpus all --network host --restart unless-stopped -e NETWORK_PRIVATE_KEY="***" public.ecr.aws/succinct-labs/spn-node:latest-gpu prove --rpc-url https://rpc.sepolia.succinct.xyz --throughput 10485606 --bid 1.01 --private-key *** --prover ${proverAddress}`,
        nextSteps: [
          '🐳 Official Succinct Docker container is starting',
          '🎮 GPU access configured with --gpus all',
          '🌐 Network connectivity via --network host',
          '⚡ Prover starting with your configuration',
          '📊 Monitor via docker logs and nvidia-smi'
        ]
      };
    } else {
      throw new Error(`Container deployment failed - Response: ${JSON.stringify(response.data)}`);
    }
    
  } catch (error) {
    console.error('🚨 Docker container deployment failed:', error.message);
    throw error;
  }
}

// Create Docker container instance endpoint with automatic retry system
app.post('/api/vast/create', async (req, res) => {
  try {
    const { apiKey, offerId, proverAddress, privateKey, gpuType, enableRetry = true } = req.body;
    
    if (!apiKey || !proverAddress) {
      return res.status(400).json({
        error: 'apiKey and proverAddress are required'
      });
    }

    // If retry is disabled or specific offerId provided, use legacy single deployment
    if (!enableRetry || offerId) {
      if (!offerId) {
        return res.status(400).json({
          error: 'offerId is required when retry is disabled'
        });
      }
      
      console.log(`🐳 Starting single Docker container deployment with offer ID: ${offerId}...`);
      const deploymentResult = await deployDockerContainer(apiKey, offerId, proverAddress, privateKey, gpuType);
      res.json(deploymentResult);
      return;
    }

    // RETRY SYSTEM: Search for multiple offers and deploy with automatic retry
    console.log(`🔄 Starting automatic retry deployment for prover: ${proverAddress}`);
    console.log(`🎯 Target GPU: ${gpuType || 'any available'}`);
    
    // Search for available offers
    const searchResult = await searchContainerInstances(apiKey, gpuType, 1.0, 0.5);
    
    if (!searchResult.instances || searchResult.instances.length === 0) {
      return res.status(404).json({
        error: 'No suitable instances found',
        message: searchResult.userFriendlyMessage || 'No container instances available',
        retryHistory: 'Failed at search phase - no offers found',
        searchResult: searchResult
      });
    }
    
    console.log(`🎯 Found ${searchResult.instances.length} potential offers to try`);
    
    // Convert search results to offers format expected by retry system
    const offers = searchResult.instances.map(instance => ({
      id: instance.id,
      host_id: instance.host_id,
      gpu_name: instance.gpu_name,
      dph_total: instance.dph_total,
      reliability2: instance.reliability2
    }));
    
    // Deploy with retry system
    const deploymentResult = await deployWithRetry(apiKey, offers, proverAddress, privateKey, gpuType);
    
    // Add search metadata to result
    deploymentResult.searchResult = {
      totalOffers: searchResult.total,
      triableOffers: offers.length,
      gpuTypesFound: searchResult.gpuTypesFound
    };
    
    console.log(`🎉 Retry deployment completed successfully!`);
    res.json(deploymentResult);
    
  } catch (error) {
    console.error('🚨 Retry deployment failed:', error.message);
    
    // Enhanced error response with retry information
    const errorResponse = {
      error: error.message,
      retryHistory: error.retryHistory || 'Failed during retry process',
      timestamp: new Date().toISOString()
    };
    
    // Try to extract status code from error
    if (error.response?.status) {
      res.status(error.response.status).json(errorResponse);
    } else if (error.message.includes('No working instance found')) {
      res.status(503).json(errorResponse);
    } else {
      handleVastAiError(error, res);
    }
  }
});

// Legacy deployment function removed - logic now integrated directly into endpoint

// Legacy VM and Docker deployment functions removed - logic integrated into main endpoint

// Get instance status endpoint
app.post('/api/vast/status', async (req, res) => {
  try {
    console.log('📊 Status endpoint called with body:', JSON.stringify(req.body, null, 2));
    
    const { apiKey, instanceId } = req.body;
    
    if (!apiKey || !instanceId) {
      console.log('❌ Missing required parameters:', { 
        hasApiKey: !!apiKey, 
        apiKeyLength: apiKey?.length,
        hasInstanceId: !!instanceId,
        instanceId 
      });
      return res.status(400).json({
        error: 'API key and instance ID are required'
      });
    }

    console.log(`📊 Getting status for instance ${instanceId}`);
    
    const response = await axios.get(createVastAiUrl('/instances/', apiKey, { owner: 'me' }), {
      headers: createVastAiHeaders(),
      timeout: 15000 // Increased timeout
    });

    console.log(`📋 Fetched ${response.data.instances?.length || 0} instances from Vast.ai`);

    const instance = response.data.instances?.find((inst) => {
      // Try multiple ways to match the instance
      const instId = inst.id.toString();
      const searchId = instanceId.toString();
      
      return instId === searchId || 
             inst.original_id?.toString() === searchId ||
             inst.ask_id?.toString() === searchId;
    });

    if (!instance) {
      console.log(`❓ Instance ${instanceId} not found among ${response.data.instances?.length || 0} instances`);
      
      // Log available instance IDs for debugging
      if (response.data.instances?.length > 0) {
        const availableIds = response.data.instances.slice(0, 3).map(i => i.id);
        console.log(`🔍 Available instance IDs: ${availableIds.join(', ')}${response.data.instances.length > 3 ? '...' : ''}`);
      }
      
      return res.status(404).json({
        error: 'Instance not found',
        instanceId,
        details: `Instance ${instanceId} not found in your Vast.ai account. It may still be initializing.`
      });
    }

    console.log(`✅ Instance ${instanceId} found with status: ${instance.actual_status}`);
    
    res.json({
      id: instance.id.toString(),
      status: instance.actual_status || instance.status,
      gpu_name: instance.gpu_name,
      cpu_cores: instance.cpu_cores,
      ram_gb: instance.ram,
      disk_gb: instance.disk,
      hourly_rate: instance.dph_total,
      ssh_host: instance.ssh_host,
      ssh_port: instance.ssh_port,
      public_ipaddr: instance.public_ipaddr
    });
  } catch (error) {
    console.error('🚨 Status check failed');
    handleVastAiError(error, res);
  }
});

// Verify GPU access endpoint  
app.post('/api/vast/verify-gpu', async (req, res) => {
  try {
    const { apiKey, instanceId } = req.body;
    
    if (!apiKey || !instanceId) {
      return res.status(400).json({
        error: 'API key and instance ID are required'
      });
    }

    console.log(`🔍 Verifying GPU access for instance ${instanceId}`);
    
    // Execute nvidia-smi test via SSH
    const testCommand = 'docker run --rm --runtime=nvidia ubuntu:24.04 nvidia-smi';
    
    try {
      const response = await axios.post(createVastAiUrl(`/instances/${instanceId}/`, apiKey), {
        command: testCommand
      }, {
        headers: createVastAiHeaders(),
        timeout: 30000
      });
      
      if (response.data && response.data.includes('Tesla') || response.data.includes('RTX') || response.data.includes('GTX')) {
        console.log('✅ GPU verification successful - nvidia-smi returned GPU table');
        res.json({
          success: true,
          gpuAccessible: true,
          output: response.data,
          message: 'GPU access verified successfully'
        });
      } else {
        console.log('❌ GPU verification failed - nvidia-smi did not return expected output');
        res.json({
          success: false,
          gpuAccessible: false,
          output: response.data,
          message: 'GPU not accessible or nvidia-smi failed'
        });
      }
    } catch (cmdError) {
      console.error('❌ GPU verification command failed:', cmdError.message);
      res.json({
        success: false,
        gpuAccessible: false,
        error: cmdError.message,
        message: 'Failed to execute nvidia-smi verification'
      });
    }
  } catch (error) {
    console.error('🚨 GPU verification failed');
    handleVastAiError(error, res);
  }
});

// Get available templates endpoint
app.get('/api/vast/templates', async (req, res) => {
  try {
    const { apiKey } = req.query;
    
    if (!apiKey) {
      return res.status(400).json({
        error: 'API key is required as query parameter'
      });
    }

    console.log('📋 Fetching Ubuntu templates using query parameter...');
    
    // Use the correct query parameter approach for Ubuntu templates
    const response = await axios.get(createVastAiUrl('/template/', apiKey, { query: 'ubuntu' }), {
      headers: createVastAiHeaders(),
      timeout: 15000
    });

    console.log('📊 Template API response structure:', Object.keys(response.data || {}));
    console.log(`📊 Found ${response.data.templates?.length || 0} Ubuntu templates`);
    
    // Ensure we have the templates array
    if (!response.data.success) {
      throw new Error(`Template API failed: ${response.data.error || 'Unknown error'}`);
    }
    
    const templates = response.data.templates || [];
    if (!Array.isArray(templates)) {
      throw new Error(`Expected templates array, got ${typeof templates}`);
    }
    
    // Filter for suitable Ubuntu templates (prefer Ubuntu 22.04/24.04 with CUDA)
    const ubuntuCudaTemplates = templates.filter(template => 
      template.name && template.image && (
        (template.name.toLowerCase().includes('ubuntu') || template.image.toLowerCase().includes('ubuntu')) &&
        (template.name.toLowerCase().includes('cuda') || template.image.toLowerCase().includes('cuda'))
      )
    );

    console.log(`🎯 Found ${ubuntuCudaTemplates.length} suitable Ubuntu CUDA templates`);
    
    res.json({
      success: true,
      templates: ubuntuCudaTemplates,
      total: templates.length,
      filtered: ubuntuCudaTemplates.length,
      recommended: ubuntuCudaTemplates.find(t => t.name && t.name.toLowerCase().includes('ubuntu')) || ubuntuCudaTemplates[0]
    });
  } catch (error) {
    console.error('🚨 Template fetch failed');
    handleVastAiError(error, res);
  }
});

// Destroy instance endpoint
app.post('/api/vast/destroy', async (req, res) => {
  try {
    const { apiKey, instanceId } = req.body;
    
    if (!apiKey || !instanceId) {
      return res.status(400).json({
        error: 'API key and instance ID are required'
      });
    }

    console.log(`🗑️ Destroying instance ${instanceId}`);
    
    const response = await axios.delete(createVastAiUrl(`/instances/${instanceId}/`, apiKey), {
      headers: createVastAiHeaders(),
      timeout: 10000
    });

    console.log('✅ Instance destroyed successfully');
    
    res.json({
      success: true,
      message: 'Instance destroyed successfully'
    });
  } catch (error) {
    console.error('🚨 Instance destruction failed');
    handleVastAiError(error, res);
  }
});

// Ghost-key SSH management function
async function ensureSshKey(apiKey) {
  console.log('🔑 Ensuring SSH key for VM deployment...');
  
  try {
    const headers = createVastAiHeaders();
    
    // 1. Check if account already has SSH keys
    console.log('📋 Checking existing SSH keys...');
    const { data: sshData } = await axios.get(createVastAiUrl('/ssh/', apiKey), { 
      headers,
      timeout: 10000 
    });
    
    if (sshData && sshData.ssh_keys && sshData.ssh_keys.length > 0) {
      console.log(`✅ Found existing SSH key (ID: ${sshData.ssh_keys[0].id})`);
      return sshData.ssh_keys[0].id;
    }
    
    // 2. Generate ephemeral ED25519 key pair
    console.log('🔐 Generating ephemeral SSH key pair...');
    const timestamp = Date.now();
    const keyPath = `/tmp/ghost_${timestamp}`;
    
    try {
      // Generate key pair
      await execAsync(`ssh-keygen -t ed25519 -N "" -f ${keyPath} -C "ghost-key-${timestamp}"`);
      
      // Read public key
      const { stdout: pubKey } = await execAsync(`cat ${keyPath}.pub`);
      
      // 3. Upload public key to Vast.ai
      console.log('📤 Uploading public key to Vast.ai...');
      const uploadResponse = await axios.post(createVastAiUrl('/ssh/', apiKey), {
        ssh_key: pubKey.trim()
      }, { 
        headers,
        timeout: 10000 
      });
      
      // 4. Immediately destroy private key (security)
      console.log('🗑️ Destroying private key for security...');
      await execAsync(`shred -u ${keyPath} ${keyPath}.pub 2>/dev/null || rm -f ${keyPath} ${keyPath}.pub`);
      
      // Extract key ID from response - try multiple possible response structures
      const keyId = uploadResponse.data?.id ??
                   uploadResponse.data?.key?.id ??
                   uploadResponse.data?.ssh_key?.id ??
                   uploadResponse.data?.ssh_keys?.[0]?.id;
      
      if (!keyId) {
        console.error('❌ Could not extract SSH key ID from response');
        console.log(`🔍 Full response:`, JSON.stringify(uploadResponse.data, null, 2));
        throw new Error('SSH key ID could not be parsed');
      }
      
      console.log(`✅ Ghost SSH key created and uploaded (ID: ${keyId})`);
      
      return keyId;
      
    } catch (keyGenError) {
      // Cleanup on error
      try {
        await execAsync(`shred -u ${keyPath} ${keyPath}.pub 2>/dev/null || rm -f ${keyPath} ${keyPath}.pub`);
      } catch (cleanupError) {
        // Ignore cleanup errors
      }
      throw keyGenError;
    }
    
  } catch (error) {
    console.error('❌ SSH key management error:', error.response?.data || error.message);
    
    // If SSH key management fails, we can still try to proceed
    // Some accounts might have SSH keys configured outside our detection
    console.log('⚠️ Continuing without ghost-key (user may have existing SSH setup)');
    return null;
  }
}

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: error.message
  });
});

// SSH key endpoint for frontend ensureSshKey method
app.post('/api/vast/ssh-key', async (req, res) => {
  try {
    const { apiKey } = req.body;
    
    if (!apiKey) {
      return res.status(400).json({
        error: 'API key is required'
      });
    }

    console.log('🔑 Ensuring SSH key exists...');
    const sshKeyId = await ensureSshKey(apiKey);
    
    if (!sshKeyId) {
      return res.status(400).json({
        error: 'Failed to create or retrieve SSH key'
      });
    }

    res.json({
      success: true,
      keyId: sshKeyId,
      message: 'SSH key ready for deployment'
    });
    
  } catch (error) {
    console.error('🚨 SSH key creation/retrieval failed:', error.message);
    handleVastAiError(error, res);
  }
});

// Fetch instance logs
app.post('/api/vast/logs', async (req, res) => {
  try {
    console.log('📋 Logs endpoint called with body:', JSON.stringify(req.body, null, 2));
    
    const { apiKey, instanceId } = req.body;
    
    if (!apiKey || !instanceId) {
      console.log('❌ Missing required parameters for logs:', { 
        hasApiKey: !!apiKey, 
        apiKeyLength: apiKey?.length,
        hasInstanceId: !!instanceId,
        instanceId 
      });
      return res.status(400).json({
        error: 'API key and instance ID are required'
      });
    }

    console.log(`📋 Requesting logs for instance ${instanceId} using proper Vast.ai API`);
    
    // Step 1: Request logs generation (PUT request)
    console.log(`📋 Step 1: Requesting log generation...`);
    const requestResponse = await axios.put(`${VAST_AI_BASE_URL}/instances/request_logs/${instanceId}`, {}, {
      headers: createVastAiHeaders(),
      params: { api_key: apiKey },
      timeout: 30000
    });
    
    console.log(`📋 Log request response status: ${requestResponse.status}`);
    
    // Step 2: Wait a moment, then get the logs URL
    console.log(`📋 Step 2: Waiting 3 seconds for log generation...`);
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    console.log(`📋 Step 3: Fetching logs URL...`);
    const logsResponse = await axios.get(`${VAST_AI_BASE_URL}/instances/logs/${instanceId}`, {
      headers: createVastAiHeaders(),
      params: { api_key: apiKey },
      timeout: 30000
    });
    
    console.log(`📋 Logs URL response status: ${logsResponse.status}`);
    console.log(`📋 Logs response data:`, logsResponse.data);
    
    if (logsResponse.data && logsResponse.data.logs_url) {
      // Step 3: Download the actual logs from S3
      console.log('📋 Step 4: Downloading logs from S3 URL...');
      const s3Response = await axios.get(logsResponse.data.logs_url, {
        timeout: 30000
      });
      
      res.json({
        success: true,
        logs: s3Response.data,
        result_url: logsResponse.data.logs_url,
        method: 'vast_api_proper',
        expires_in: logsResponse.data.expires_in
      });
    } else {
      res.json({
        success: false,
        error: 'No logs URL provided by Vast.ai',
        raw_response: logsResponse.data,
        method: 'vast_api_proper'
      });
    }
    
  } catch (error) {
    console.error('🚨 Failed to fetch logs via proper Vast.ai API:', error.message);
    if (error.response) {
      console.error('📋 Vast.ai logs API error details:', error.response.data);
    }
    
    // Fallback: Try the old method if the new one fails
    try {
      console.log('📋 Trying fallback method...');
      const fallbackResponse = await axios.put(`${VAST_AI_BASE_URL}/instances/request_logs/${instanceId}`, {}, {
        headers: createVastAiHeaders(),
        params: { api_key: req.body.apiKey },
        timeout: 30000
      });
      
      if (fallbackResponse.data && fallbackResponse.data.result_url) {
        const fallbackLogs = await axios.get(fallbackResponse.data.result_url, {
          timeout: 30000
        });
        
        res.json({
          success: true,
          logs: fallbackLogs.data,
          result_url: fallbackResponse.data.result_url,
          method: 'vast_api_fallback'
        });
      } else {
        throw new Error('Fallback method also failed');
      }
    } catch (fallbackError) {
      console.error('🚨 Fallback method also failed:', fallbackError.message);
      handleVastAiError(error, res);
    }
  }
});

// Save instance tracking data
app.post('/api/track-instance', async (req, res) => {
  try {
    console.log('📊 Track instance endpoint called with body:', JSON.stringify(req.body, null, 2));
    
    const { trackingData } = req.body;
    
    if (!trackingData || !trackingData.instanceId) {
      console.log('❌ Missing tracking data or instanceId:', { 
        hasTrackingData: !!trackingData, 
        instanceId: trackingData?.instanceId 
      });
      return res.status(400).json({
        error: 'Tracking data with instanceId is required'
      });
    }

    console.log(`📊 Saving tracking data for instance ${trackingData.instanceId}`);
    
    // Generate markdown content
    const markdown = generateInstanceMarkdown(trackingData);
    
    // Create filename with timestamp and instance ID
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `instance-${trackingData.instanceId}-${timestamp}.md`;
    const filepath = path.join(__dirname, 'instance-logs', filename);
    
    // Ensure directory exists
    const dir = path.dirname(filepath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    // Write to file
    fs.writeFileSync(filepath, markdown, 'utf8');
    
    console.log(`✅ Instance tracking data saved to: ${filepath}`);
    
    res.json({
      success: true,
      filename,
      filepath,
      message: 'Instance tracking data saved successfully'
    });
    
  } catch (error) {
    console.error('🚨 Failed to save tracking data:', error.message);
    res.status(500).json({
      error: 'Failed to save tracking data',
      details: error.message
    });
  }
});

// Generate markdown for instance tracking
function generateInstanceMarkdown(data) {
  return `# Instance ${data.instanceId}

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
**Method Used:** ${data.vastaiLogs?.method || 'N/A'}

${data.vastaiLogs?.logs ? `### Raw Logs\n\`\`\`\n${data.vastaiLogs.logs}\n\`\`\`` : ''}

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
*Generated at: ${new Date().toISOString()}*
`;
}

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.path
  });
});

// Start server
// Function to generate VM startup script with bootstrap
function generateVMStartupScript(proverAddress, privateKey) {
  return `#!/bin/bash
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

# Install required packages
apt-get update -y
apt-get install -y wget tmux

# Download setup script from guide
wget -O /root/setup.sh https://gist.githubusercontent.com/0xCRASHOUT/6656b9418018c3657e612c34ae1546fd/raw/setup.sh
chmod +x /root/setup.sh

# Run setup with inputs
printf '%s\n%s\n' \"${proverAddress}\" \"${privateKey}\" | sudo bash /root/setup.sh

# Note: Script may require reboot; handle automatically if possible
echo \"Prover setup completed. If reboot required, rerun sudo bash /root/setup.sh after reboot.\"
`;
}

// Function to generate Docker startup script based on Docker.md documentation
// Docker startup script function removed - now using direct Docker container deployment
// Following Docker.md approach: deploy official Succinct image directly via runtype: 'docker'

// Docker startup script function removed - VM-only deployment

app.listen(PORT, () => {
  console.log(`🚀 ProverSim Backend Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 CORS enabled for localhost and configured domains`);
  console.log(`🛡️ Security middleware active`);
});

module.exports = app; 