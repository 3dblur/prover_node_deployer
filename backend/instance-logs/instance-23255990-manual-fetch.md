# Instance Analysis: 23255990 - 🚨 CONTAINER STARTUP FAILURE

## Instance Overview
- **Instance ID**: 23255990
- **Status**: running (but container failed to start)
- **Actual Status**: created
- **Start Date**: 2025-01-16T15:33:12.088Z
- **Runtime**: 4.3 hours
- **API Fetch Date**: 2025-07-16T11:47:00.000Z

## 🚨 CRITICAL DISCOVERY: CONTAINER STARTUP FAILURE
**THIS INSTANCE SHOWS A NEW FAILURE MODE!** Unlike previous instances that either crashed with Docker permissions or succeeded with CPU mode, this instance **failed to start the container entirely**.

**Status Message**: `"Error: failed to start containers: C.23255990"`

## Hardware Specifications
- **GPU**: RTX 3090 (24GB VRAM, utilization: null - never started)
- **CPU**: Xeon® E5-2690 v4 (56 cores, 28 effective)
- **RAM**: 128GB (0GB used - never started)
- **Storage**: 100GB NVMe
- **Compute Capability**: 8.6
- **PCIe**: Gen 3.0, 10.9 GB/s bandwidth

## Cost Analysis
- **GPU Cost**: $0.067/hour
- **Storage Cost**: $0.028/hour
- **Total Cost**: $0.094/hour
- **Network**: Down 445.2 Mbps, Up 449.8 Mbps

## Location & Host Details
- **Location**: Trinidad and Tobago, TT
- **Host ID**: 50967 ⚠️ **SAME PROBLEMATIC HOST**
- **Machine ID**: 25011 ⚠️ **SAME FAILED MACHINE** (as instances 23240959 & 23242549)
- **Public IP**: 45.237.91.245
- **SSH Port**: 41499
- **Reliability**: 97.64%

## Deployment Configuration
- **Image**: `public.ecr.aws/succinct-labs/spn-node:latest-gpu`
- **Prover Address**: `0xE3D612754f23Bc4bae09C407EcA73f2B0B271208`
- **Private Key**: `90457365e48abe7645c50bce828e62d2d388e727ab7b3815be1036ba02e7d415`
- **RPC URL**: `https://rpc.sepolia.succinct.xyz`
- **Throughput**: 10485606 PGUS_PER_SECOND
- **Bid**: 1.01 PROVE_PER_BPGU

## Environment Variables (WITH CUDA FIX)
```
NETWORK_PRIVATE_KEY=90457365e48abe7645c50bce828e62d2d388e727ab7b3815be1036ba02e7d415
PROVER_ADDRESS=0xE3D612754f23Bc4bae09C407EcA73f2B0B271208
SUCCINCT_RPC_URL=https://rpc.sepolia.succinct.xyz
PGUS_PER_SECOND=10485606
PROVE_PER_BPGU=1.01
CUDA_VISIBLE_DEVICES=  // 🆕 NEW: Force CPU prover mode
```

## Docker Command Arguments
```bash
prove --rpc-url https://rpc.sepolia.succinct.xyz --throughput 10485606 --bid 1.01 --private-key 90457365e48abe7645c50bce828e62d2d388e727ab7b3815be1036ba02e7d415 --prover 0xE3D612754f23Bc4bae09C407EcA73f2B0B271208
```

## Log Analysis - COMPLETE STARTUP FAILURE

### Container Logs: EMPTY
The log file is completely empty, indicating the container **never successfully started**. This is different from previous failure modes:

- **Instances 23240959 & 23242549**: Container started but crashed with Docker permissions errors
- **Instances 23252449 & 23254310**: Container started successfully and ran CPU prover
- **Instance 23255990**: **Container failed to start entirely**

### Failure Pattern Analysis

| Instance | Host ID | Machine ID | CUDA_VISIBLE_DEVICES | Outcome | Behavior |
|----------|---------|------------|----------------------|---------|----------|
| 23240959 | 50967 | 25011 | ❌ Not Set | ❌ Failed | Docker crash loop |
| 23242549 | 50967 | 25134 | ❌ Not Set | ❌ Failed | Docker crash loop |
| 23252449 | 50967 | 25134 | ❌ Not Set | ✅ Success | CPU prover mode |
| 23254310 | 50967 | 25134 | ❌ Not Set | ✅ Success | CPU prover mode |
| **23255990** | **50967** | **25011** | **✅ Set to ''** | **❌ Failed** | **Container won't start** |

## 🔍 CRITICAL PATTERN IDENTIFIED

### Machine-Specific Failure Pattern
```
Host ID 50967:
├── Machine ID 25011 ❌ PROBLEMATIC
│   ├── 23240959: Docker crash loop
│   ├── 23242549: Docker crash loop  
│   └── 23255990: Container startup failure (with CUDA fix)
│
└── Machine ID 25134 ✅ WORKING
    ├── 23252449: CPU prover success
    └── 23254310: CPU prover success
```

### Root Cause Analysis

**The issue is NOT just CUDA detection** - it's **machine-specific container runtime problems**:

1. **Machine 25011**: Has fundamental container runtime issues
   - Cannot start containers properly
   - Docker permissions problems
   - Likely missing container runtime components

2. **Machine 25134**: Has working container runtime
   - Containers start successfully
   - Falls back to CPU prover when CUDA hidden
   - Operates normally

## 🚨 SOLUTION IMPLICATIONS

### Current Status
❌ **CUDA_VISIBLE_DEVICES fix alone is insufficient**
- Still fails on problematic Machine ID 25011
- Need machine-level filtering, not just CUDA masking

### Required Solution
🎯 **Need to filter out Machine ID 25011** from deployment targets:
1. **Blacklist Machine 25011** in instance selection logic
2. **Only allow Machine 25134** on Host 50967
3. **Add machine-level health checks** before deployment

### Deployment Strategy Update
```javascript
// In backend/server.js - need to add machine filtering
const problematicMachines = [25011]; // Blacklist known bad machines
const filteredOffers = offers.filter(offer => 
  !problematicMachines.includes(offer.machine_id)
);
```

## 📊 Success Rate Analysis

### By Machine ID
- **Machine 25011**: 0% success rate (0/3 attempts)
- **Machine 25134**: 100% success rate (2/2 attempts)

### By CUDA Configuration
- **Without CUDA_VISIBLE_DEVICES**: 40% success rate (2/5 attempts)
- **With CUDA_VISIBLE_DEVICES**: 0% success rate (0/1 attempts) - but sample size too small

## 🎯 **RECOMMENDED NEXT STEPS**

1. **Add Machine ID Filtering**: Block Machine 25011 in deployment logic
2. **Test More Instances**: Deploy to Machine 25134 with CUDA_VISIBLE_DEVICES to confirm CPU mode works
3. **Expand Host Coverage**: Test other Host IDs to reduce dependency on Host 50967
4. **Add Health Checks**: Pre-deployment container runtime validation

## Summary

Instance 23255990 reveals that **machine-level filtering is more critical than CUDA masking**. The solution requires:
- ✅ Keep CUDA_VISIBLE_DEVICES (good for CPU forcing)
- 🆕 Add Machine ID blacklisting (critical for reliability)
- 🆕 Implement pre-deployment health checks 