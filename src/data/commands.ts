// Simplified Command Structure for Local and Cloud Succinct Prover Setup

export type CommandStep = 
  // Local Mode Steps
  | 'local-requirements-check'
  | 'local-create-stake-prover' 
  | 'local-setup-run-prover'
  // Cloud Mode Steps (3 main steps + substeps)
  | 'cloud-setup-billing'
  | 'cloud-create-instance'
  | 'cloud-open-instance'
  | 'cloud-requirements-check'
  | 'cloud-stake-prover'
  | 'cloud-vastai-account'
  | 'cloud-vastai-billing'
  | 'cloud-browse-instances'
  | 'cloud-select-instance'
  | 'cloud-configure-instance'
  | 'cloud-launch-instance'
  | 'cloud-connect-ssh'
  | 'cloud-install-dependencies'
  | 'cloud-setup-prover'

export interface Command {
  id: string
  command: string
  description: string
  output: string[]
  timing: number
  shouldFail?: boolean
  isInteractive?: boolean
}

// LOCAL MODE COMMANDS

// Step 1: Local Requirements Check (Hardware verification)
const localRequirementsCheckCommands: Command[] = [
  {
    id: 'check-hardware',
    command: 'nvidia-smi',
    description: 'Check GPU availability and VRAM',
    output: [
      'GPU 0: NVIDIA RTX 4090 (UUID: GPU-xxxxx-xxxx)',
      '  Temperature: 42C',
      '  Performance State: P8',
      '  Memory Usage: 1024MiB / 24576MiB',
      '',
      'Driver Version: 535.86.10    CUDA Version: 12.2'
    ],
    timing: 1500
  },
  {
    id: 'check-memory', 
    command: 'free -h',
    description: 'Verify system memory',
    output: [
      '              total        used        free      shared  buff/cache   available',
      'Mem:           31Gi       2.1Gi        26Gi       1.0Mi       3.1Gi        28Gi',
      'Swap:         2.0Gi          0B       2.0Gi'
    ],
    timing: 800
  },
  {
    id: 'check-disk',
    command: 'df -h /',
    description: 'Check available disk space',
    output: [
      'Filesystem      Size  Used Avail Use% Mounted on',
      '/dev/sda1       200G   45G  145G  24% /'
    ],
    timing: 600
  }
]

// Step 2: Local Create & Stake Prover Commands (CLI Option)
const localCreateStakeProverCommands: Command[] = [
  {
    id: 'install-cast',
    command: 'curl -L https://foundry.paradigm.xyz | bash && source ~/.bashrc && foundryup',
    description: 'Install Foundry toolkit with cast',
    output: [
      'Installing Foundry...',
      '✅ Foundry installed successfully',
      '✅ cast, forge, anvil, and chisel are now available'
    ],
    timing: 3000
  },
  {
    id: 'create-wallet',
    command: 'cast wallet new',
    description: 'Generate fresh Ethereum wallet for prover',
    output: [
      'Successfully created new keypair.',
      'Address:     0xa1b2c3d4e5f6789012345678901234567890abcd',
      'Private key: 0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef12'
    ],
    timing: 2000
  },
  {
    id: 'fund-wallet',
    command: 'echo "Visit https://faucet.succinct.xyz and request tokens for: 0xa1b2c3d4e5f6789012345678901234567890abcd"',
    description: 'Get testnet tokens from faucet',
    output: [
      '🚰 Please visit the Succinct testnet faucet:',
      '   https://faucet.succinct.xyz',
      '',
      '📋 Request tokens for address: 0xa1b2c3d4e5f6789012345678901234567890abcd',
      '💰 Request minimum 1000 testPROVE tokens',
      '⏱️  Wait 2-5 minutes for tokens to arrive'
    ],
    timing: 1000
  },
  {
    id: 'check-balance',
    command: 'cast balance 0xa1b2c3d4e5f6789012345678901234567890abcd --rpc-url https://sepolia.succinct.xyz',
    description: 'Verify token balance',
    output: [
      '1000000000000000000000',
      '✅ Balance: 1000 testPROVE tokens'
    ],
    timing: 1500
  },
  {
    id: 'create-prover',
    command: 'cast send 0x123...staking_contract "createProver(uint256)" 100 --private-key 0x1234...your_key --rpc-url https://sepolia.succinct.xyz',
    description: 'Create prover on Succinct network',
    output: [
      'Transaction hash: 0xabcd1234...',
      '✅ Prover created successfully!',
      '📋 Your prover address: 0xef567890abcdef1234567890abcdef1234567890',
      '💾 Save this address - you\'ll need it for configuration!'
    ],
    timing: 3000
  },
  {
    id: 'stake-tokens',
    command: 'cast send 0x123...staking_contract "stake(uint256)" 1000000000000000000000 --private-key 0x1234...your_key --rpc-url https://sepolia.succinct.xyz',
    description: 'Stake 1000 testPROVE tokens to prover',
    output: [
      'Transaction hash: 0x9876fedc...',
      '✅ Successfully staked 1000 testPROVE tokens!',
      '🎯 Your prover is now eligible to receive proof requests',
      '📊 Stake Status: Active'
    ],
    timing: 3500
  }
]

// Step 3: Local Setup & Run Prover Commands
const localSetupRunProverCommands: Command[] = [
  {
    id: 'download-prover',
    command: 'curl -L https://github.com/succinctlabs/sp1-beta/releases/latest/download/sp1-beta-linux-amd64.tar.gz -o sp1-beta.tar.gz',
    description: 'Download latest Succinct prover binary',
    output: [
      '  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current',
      '                                 Dload  Upload   Total   Spent    Left  Speed',
      '100  342M  100  342M    0     0  15.2M      0  0:00:22  0:00:22 --:--:-- 18.1M',
      '✅ Prover binary downloaded successfully'
    ],
    timing: 4000
  },
  {
    id: 'extract-prover',
    command: 'tar -xzf sp1-beta.tar.gz && chmod +x sp1-beta',
    description: 'Extract and make prover executable',
    output: [
      '✅ Prover extracted to ./sp1-beta',
      '✅ Execute permissions set'
    ],
    timing: 1500
  },
  {
    id: 'init-prover',
    command: './sp1-beta init',
    description: 'Initialize prover configuration',
    output: [
      '🔧 Initializing Succinct Prover...',
      '📁 Creating config directory: ~/.sp1',
      '📄 Generated default configuration file',
      '✅ Prover initialized successfully'
    ],
    timing: 2000
  },
  {
    id: 'configure-prover',
    command: 'cat > ~/.sp1/config.toml << EOF\n[prover]\nprover_address = "0xef567890abcdef1234567890abcdef1234567890"\nprivate_key = "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef12"\nrpc_url = "https://sepolia.succinct.xyz"\nEOF',
    description: 'Configure prover with staked address and keys',
    output: [
      '📝 Writing configuration...',
      '✅ Prover configured with:',
      '   🏠 Prover Address: 0xef567890abcdef1234567890abcdef1234567890',
      '   🌐 RPC URL: https://sepolia.succinct.xyz',
      '   🔐 Private key: [HIDDEN]'
    ],
    timing: 1000
  },
  {
    id: 'test-connection',
    command: './sp1-beta test-connection',
    description: 'Test connection to Succinct network',
    output: [
      '🌐 Testing connection to Succinct network...',
      '✅ RPC connection: OK',
      '✅ Prover registration: VERIFIED',
      '✅ Stake status: ACTIVE (1000 testPROVE)',
      '🎯 Ready to receive proof requests!'
    ],
    timing: 2500
  },
  {
    id: 'calibrate-hardware',
    command: './sp1-beta calibrate',
    description: 'Calibrate hardware for optimal performance',
    output: [
      '🔧 Calibrating hardware performance...',
      '🎮 GPU: NVIDIA RTX 4090 - Detected',
      '⚡ Memory: 24GB VRAM - Optimal',
      '🧮 CUDA Cores: 16384 - Excellent',
      '📊 Benchmark Score: 9.2/10',
      '✅ Hardware calibration complete'
    ],
    timing: 3000
  },
  {
    id: 'start-prover',
    command: './sp1-beta start',
    description: 'Start prover service and join network',
    output: [
      '🚀 Starting Succinct Prover...',
      '📡 Connecting to network...',
      '✅ Connected to Succinct Sepolia Testnet',
      '🎯 Listening for proof requests...',
      '📊 Status: ONLINE',
      '💰 Stake: 1000 testPROVE (Active)',
      '🏃‍♂️ Prover is now running and ready!',
      '',
      '📝 Logs will continue below. Press Ctrl+C to stop.'
    ],
    timing: 2000
  },
  {
    id: 'monitor-status',
    command: 'watch -n 5 "./sp1-beta status"',
    description: 'Monitor prover status and performance',
    output: [
      'Every 5.0s: ./sp1-beta status',
      '',
      '===== SUCCINCT PROVER STATUS =====',
      '🟢 Status: ONLINE & ACTIVE',
      '📡 Network: Sepolia Testnet',
      '🎯 Prover Address: 0xef567890abcdef1234567890abcdef1234567890',
      '💰 Staked: 1000 testPROVE',
      '📊 Proofs Completed: 0',
      '⏱️  Uptime: 00:05:23',
      '🔥 Success Rate: N/A (No proofs yet)',
      '🎮 GPU Utilization: 12%',
      '💾 Memory Usage: 2.1GB / 24GB',
      '',
      '💡 Waiting for proof requests...'
    ],
    timing: 1000
  }
]

// CLOUD MODE COMMANDS (3 main steps + substeps with Vast.ai integration)

// Main Steps (no commands - they contain substeps)
const cloudSetupBillingCommands: Command[] = []
const cloudCreateInstanceCommands: Command[] = []
const cloudOpenInstanceCommands: Command[] = []

// Substep 1.1: Cloud Requirements Check
const cloudRequirementsCheckCommands: Command[] = [
  {
    id: 'check-wallet',
    command: 'echo "Checking wallet and testPROVE balance..."',
    description: 'Verify you have a wallet with testPROVE tokens',
    output: [
      '💳 Wallet Prerequisites:',
      '   ✅ MetaMask or compatible wallet installed',
      '   ✅ Minimum 1000 testPROVE tokens required',
      '   ✅ Connected to Sepolia testnet',
      '',
      '💡 If you need testPROVE tokens, visit: https://faucet.succinct.xyz'
    ],
    timing: 1000
  },
  {
    id: 'check-ssh',
    command: 'ssh -V',
    description: 'Verify SSH client is available',
    output: [
      'OpenSSH_8.9p1 Ubuntu-3ubuntu0.3, OpenSSL 3.0.2 15 Mar 2022',
      '✅ SSH client is ready for cloud instance connection'
    ],
    timing: 800
  }
]

// Step 2: Cloud Stake Prover (Website only - no CLI commands)
const cloudStakeProverCommands: Command[] = []

// Step 3: Create Vast.ai Account (Website only - no CLI commands)
const cloudVastaiAccountCommands: Command[] = []

// Step 4: Setup Vast.ai Billing & API Key (Website only - no CLI commands)
const cloudVastaiBillingCommands: Command[] = []

// Step 5: Browse GPU Instances (Vast.ai API simulation)
const cloudBrowseInstancesCommands: Command[] = [
  {
    id: 'search-instances',
    command: 'curl -s "https://console.vast.ai/api/v0/instances?sort=score&order=desc&extra=true&limit=20" | jq .',
    description: 'Search for available GPU instances',
    output: [
      '🔍 Searching Vast.ai marketplace...',
      '',
      '📊 Found 156 available GPU instances:',
      '',
      '💎 RTX 4090 (24GB) - $0.25/hr - Score: 9.8',
      '⚡ RTX 4080 (16GB) - $0.18/hr - Score: 9.2', 
      '🏆 A100 (40GB) - $0.45/hr - Score: 9.9',
      '💪 RTX 3090 (24GB) - $0.15/hr - Score: 8.7',
      '',
      '✅ Recommended: RTX 4090 for optimal price/performance'
    ],
    timing: 2000
  }
]

// Step 6: Select GPU Instance (Interactive selection)
const cloudSelectInstanceCommands: Command[] = [
  {
    id: 'filter-instances',
    command: 'echo "Filtering instances by requirements..."',
    description: 'Filter instances by GPU type and specifications',
    output: [
      '🎯 Filtering by requirements:',
      '   • GPU: RTX 4090 or A100 (16GB+ VRAM)',
      '   • RAM: 16GB minimum',
      '   • Storage: 50GB+ available',
      '   • CUDA: 11.8+ compatible',
      '',
      '✅ Found 24 matching instances',
      '💰 Price range: $0.20 - $0.50/hour'
    ],
    timing: 1500
  }
]

// Step 7: Configure Instance Settings
const cloudConfigureInstanceCommands: Command[] = [
  {
    id: 'select-image',
    command: 'echo "Selecting Ubuntu 22.04 with CUDA image..."',
    description: 'Choose instance image and configuration',
    output: [
      '🖼️ Instance Configuration:',
      '   • Image: Ubuntu 22.04 LTS + CUDA 12.2',
      '   • SSH Keys: Auto-generated',
      '   • Storage: 100GB SSD',
      '   • Network: Public IP assigned',
      '',
      '✅ Configuration ready for deployment'
    ],
    timing: 1000
  }
]

// Step 8: Launch Instance 
const cloudLaunchInstanceCommands: Command[] = [
  {
    id: 'create-instance',
    command: 'echo "Launching Vast.ai instance..."',
    description: 'Create and start your GPU instance',
    output: [
      '🚀 Launching instance on Vast.ai...',
      '⏳ Allocating RTX 4090 instance...',
      '🔧 Setting up Ubuntu 22.04 environment...',
      '📡 Assigning public IP address...',
      '🔑 Generating SSH credentials...',
      '',
      '✅ Instance launched successfully!',
      '📋 Instance ID: 12345678',
      '🌐 IP Address: 203.0.113.42',
      '👤 Username: ubuntu',
      '🔐 SSH Key: ~/.ssh/vast_12345678_rsa',
      '',
      '⏱️ Instance will be ready in ~2 minutes'
    ],
    timing: 3000
  }
]

// Step 9: Connect via SSH
const cloudConnectSshCommands: Command[] = [
  {
    id: 'test-connection',
    command: 'ping -c 3 203.0.113.42',
    description: 'Test network connectivity to instance',
    output: [
      'PING 203.0.113.42 (203.0.113.42) 56(84) bytes of data.',
      '64 bytes from 203.0.113.42: icmp_seq=1 ttl=54 time=12.3 ms',
      '64 bytes from 203.0.113.42: icmp_seq=2 ttl=54 time=11.8 ms',
      '64 bytes from 203.0.113.42: icmp_seq=3 ttl=54 time=12.1 ms',
      '',
      '✅ Instance is reachable'
    ],
    timing: 2000
  },
  {
    id: 'connect-ssh',
    command: 'ssh ubuntu@203.0.113.42',
    description: 'Connect to your cloud instance via SSH',
    output: [
      'The authenticity of host \'203.0.113.42\' can\'t be established.',
      'ECDSA key fingerprint is SHA256:abc123...',
      'Are you sure you want to continue connecting (yes/no)? yes',
      'Warning: Permanently added \'203.0.113.42\' (ECDSA) to the list of known hosts.',
      'Welcome to Ubuntu 22.04.3 LTS (GNU/Linux 5.15.0-78-generic x86_64)',
      '',
      '🎉 Successfully connected to Vast.ai instance!',
      '📋 You are now logged in as: ubuntu@vast-instance'
    ],
    timing: 2000
  }
]

// Step 10: Install Dependencies on Cloud Instance
const cloudInstallDependenciesCommands: Command[] = [
  {
    id: 'update-system',
    command: 'sudo apt update && sudo apt upgrade -y',
    description: 'Update system packages',
    output: [
      'Hit:1 http://archive.ubuntu.com/ubuntu jammy InRelease',
      'Reading package lists... Done',
      'Building dependency tree... Done',
      'Reading state information... Done',
      'All packages are up to date.',
      '✅ System updated successfully'
    ],
    timing: 3000
  },
  {
    id: 'check-gpu',
    command: 'nvidia-smi',
    description: 'Verify GPU is available and drivers work',
    output: [
      'Wed Nov 15 10:30:42 2023',
      '+-----------------------------------------------------------------------------+',
      '| NVIDIA-SMI 535.86.10    Driver Version: 535.86.10    CUDA Version: 12.2  |',
      '|-------------------------------+----------------------+----------------------+',
      '| GPU  Name        Persistence-M| Bus-Id        Disp.A | Volatile Uncorr. ECC |',
      '| Fan  Temp  Perf  Pwr:Usage/Cap|         Memory-Usage | GPU-Util  Compute M. |',
      '|===============================+======================+======================|',
      '|   0  NVIDIA RTX 4090     Off  | 00000000:01:00.0 Off |                  Off |',
      '| 30%   42C    P8    15W / 450W |      0MiB / 24564MiB |      0%      Default |',
      '+-------------------------------+----------------------+----------------------+',
      '✅ RTX 4090 detected with 24GB VRAM'
    ],
    timing: 1500
  },
  {
    id: 'install-foundry',
    command: 'curl -L https://foundry.paradigm.xyz | bash && source ~/.bashrc && foundryup',
    description: 'Install Foundry toolkit for Ethereum interactions',
    output: [
      'Installing Foundry...',
      'Detected your preferred shell is bash and added Foundry to PATH.',
      'Run \'source ~/.bashrc\' or start a new terminal session to use Foundry.',
      'foundryup: installing foundry (version nightly)',
      '✅ Foundry installed successfully',
      '✅ cast, forge, anvil, and chisel are now available'
    ],
    timing: 3000
  }
]

// Step 11: Setup & Run Prover on Cloud Instance
const cloudSetupProverCommands: Command[] = [
  {
    id: 'connect-instance',
    command: 'ssh ubuntu@<your-instance-ip>',
    description: 'Connect to your cloud instance',
    output: [
      'The authenticity of host \'<your-instance-ip>\' can\'t be established.',
      'ECDSA key fingerprint is SHA256:...',
      'Are you sure you want to continue connecting (yes/no/[fingerprint])? yes',
      'Welcome to Ubuntu 22.04.3 LTS (GNU/Linux 5.15.0-78-generic x86_64)',
      '',
      '🎉 Successfully connected to your cloud instance!',
      '📋 You are now logged in as: ubuntu'
    ],
    timing: 2000
  },
  {
    id: 'update-system',
    command: 'sudo apt update && sudo apt upgrade -y',
    description: 'Update system packages',
    output: [
      'Hit:1 http://archive.ubuntu.com/ubuntu jammy InRelease',
      'Reading package lists... Done',
      'Building dependency tree... Done',
      'Reading state information... Done',
      'All packages are up to date.',
      '✅ System updated successfully'
    ],
    timing: 3000
  },
  {
    id: 'install-nvidia-drivers',
    command: 'sudo apt install -y nvidia-driver-535 nvidia-utils-535',
    description: 'Install NVIDIA drivers',
    output: [
      'Reading package lists... Done',
      'Building dependency tree... Done',
      'Setting up nvidia-driver-535... Done',
      '✅ NVIDIA drivers installed successfully',
      '⚠️  A reboot is required to activate the drivers'
    ],
    timing: 4000
  },
  {
    id: 'install-foundry',
    command: 'curl -L https://foundry.paradigm.xyz | bash && source ~/.bashrc && foundryup',
    description: 'Install Foundry toolkit',
    output: [
      'Installing Foundry...',
      '✅ Foundry installed successfully',
      '✅ cast, forge, anvil, and chisel are now available'
    ],
    timing: 3000
  },
  {
    id: 'download-prover',
    command: 'curl -L https://github.com/succinctlabs/sp1-beta/releases/latest/download/sp1-beta-linux-amd64.tar.gz -o sp1-beta.tar.gz',
    description: 'Download Succinct prover binary',
    output: [
      '  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current',
      '                                 Dload  Upload   Total   Spent    Left  Speed',
      '100  342M  100  342M    0     0  25.3M      0  0:00:13  0:00:13 --:--:-- 28.2M',
      '✅ Prover binary downloaded successfully'
    ],
    timing: 3000
  },
  {
    id: 'extract-configure',
    command: 'tar -xzf sp1-beta.tar.gz && chmod +x sp1-beta && ./sp1-beta init',
    description: 'Extract and initialize prover',
    output: [
      '✅ Prover extracted to ./sp1-beta',
      '✅ Execute permissions set',
      '🔧 Initializing Succinct Prover...',
      '📁 Creating config directory: ~/.sp1',
      '✅ Prover initialized successfully'
    ],
    timing: 2000
  },
  {
    id: 'configure-prover',
    command: 'cat > ~/.sp1/config.toml << EOF\n[prover]\nprover_address = "0xef567890abcdef1234567890abcdef1234567890"\nprivate_key = "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef12"\nrpc_url = "https://sepolia.succinct.xyz"\nEOF',
    description: 'Configure prover with your staked address',
    output: [
      '📝 Writing configuration...',
      '✅ Prover configured with:',
      '   🏠 Prover Address: 0xef567890abcdef1234567890abcdef1234567890',
      '   🌐 RPC URL: https://sepolia.succinct.xyz',
      '💡 Use the same wallet address you used for staking'
    ],
    timing: 1000
  },
  {
    id: 'start-prover',
    command: './sp1-beta start',
    description: 'Start prover on cloud instance',
    output: [
      '🚀 Starting Succinct Prover...',
      '📡 Connecting to network...',
      '✅ Connected to Succinct Sepolia Testnet',
      '🎯 Listening for proof requests...',
      '📊 Status: ONLINE',
      '💰 Stake: 1000 testPROVE (Active)',
      '☁️  Running on cloud instance!',
      '',
      '📝 Logs will continue below. Press Ctrl+C to stop.'
    ],
    timing: 2000
  }
]

// Command mapping for all step types
const COMMAND_MAP: Record<CommandStep, Command[]> = {
  // Local Mode
  'local-requirements-check': localRequirementsCheckCommands,
  'local-create-stake-prover': localCreateStakeProverCommands,
  'local-setup-run-prover': localSetupRunProverCommands,
  // Cloud Mode Main Steps
  'cloud-setup-billing': cloudSetupBillingCommands,
  'cloud-create-instance': cloudCreateInstanceCommands,
  'cloud-open-instance': cloudOpenInstanceCommands,
  // Cloud Mode Substeps
  'cloud-requirements-check': cloudRequirementsCheckCommands,
  'cloud-stake-prover': cloudStakeProverCommands,
  'cloud-vastai-account': cloudVastaiAccountCommands,
  'cloud-vastai-billing': cloudVastaiBillingCommands,
  'cloud-browse-instances': cloudBrowseInstancesCommands,
  'cloud-select-instance': cloudSelectInstanceCommands,
  'cloud-configure-instance': cloudConfigureInstanceCommands,
  'cloud-launch-instance': cloudLaunchInstanceCommands,
  'cloud-connect-ssh': cloudConnectSshCommands,
  'cloud-install-dependencies': cloudInstallDependenciesCommands,
  'cloud-setup-prover': cloudSetupProverCommands
}

export function getCommandsForStep(stepId: CommandStep): Command[] {
  return COMMAND_MAP[stepId] || []
}

// Export individual command arrays for direct access
export {
  localRequirementsCheckCommands,
  localCreateStakeProverCommands, 
  localSetupRunProverCommands,
  cloudSetupBillingCommands,
  cloudCreateInstanceCommands,
  cloudOpenInstanceCommands,
  cloudRequirementsCheckCommands,
  cloudStakeProverCommands,
  cloudVastaiAccountCommands,
  cloudVastaiBillingCommands,
  cloudBrowseInstancesCommands,
  cloudSelectInstanceCommands,
  cloudConfigureInstanceCommands,
  cloudLaunchInstanceCommands,
  cloudConnectSshCommands,
  cloudInstallDependenciesCommands,
  cloudSetupProverCommands
} 