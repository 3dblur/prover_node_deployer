# Instance 23240959 - Manual Fetch

**Fetch Date:** 2025-07-16T11:36:00.000Z
**Status:** ✅ Successfully Fetched from Vast.ai API
**Instance Status:** 🟢 Running

## Instance Overview
- **Instance ID:** 23240959
- **Current Status:** running
- **Intended Status:** running
- **Location:** Trinidad and Tobago, TT
- **Public IP:** 45.237.91.245
- **Host ID:** 50967

## Hardware Specifications
- **GPU:** RTX 3090 (24GB VRAM)
- **GPU Utilization:** 0.0%
- **GPU Temperature:** 35.0°C
- **CPU:** Xeon® E5-2690 v4 (56 cores, 14 effective)
- **CPU Utilization:** 0.0%
- **RAM:** 128.7 GB
- **Storage:** 100.0 GB NVMe
- **Storage Usage:** 0.06%

## Cost Information
- **GPU Cost per Hour:** $0.0333
- **Storage Cost per Hour:** $0.0278
- **Total Cost per Hour:** $0.0611
- **Internet Down Cost:** $0.00267/TB
- **Internet Up Cost:** $0.004/TB

## Deployment Configuration
- **Image:** `public.ecr.aws/succinct-labs/spn-node:latest-gpu`
- **Run Type:** docker
- **Prover Address:** `0xE3D612754f23Bc4bae09C407EcA73f2B0B271208`
- **Private Key:** `90457365e48abe7645c50bce828e62d2d388e727ab7b3815be1036ba02e7d415`

## Docker Command Arguments
```bash
prove --rpc-url https://rpc.sepolia.succinct.xyz --throughput 10485606 --bid 1.01 --private-key 90457365e48abe7645c50bce828e62d2d388e727ab7b3815be1036ba02e7d415 --prover 0xE3D612754f23Bc4bae09C407EcA73f2B0B271208
```

## Environment Variables
- **NETWORK_PRIVATE_KEY:** `90457365e48abe7645c50bce828e62d2d388e727ab7b3815be1036ba02e7d415`
- **PROVER_ADDRESS:** `0xE3D612754f23Bc4bae09C407EcA73f2B0B271208`
- **SUCCINCT_RPC_URL:** `https://rpc.sepolia.succinct.xyz`
- **PGUS_PER_SECOND:** `10485606`
- **PROVE_PER_BPGU:** `1.01`

## Runtime Information
- **Start Date:** 2024-07-16T07:27:38.581Z (Unix: 1752666458.5806515)
- **End Date:** 2026-01-10T02:01:40.000Z (Unix: 1768272500.0)
- **Duration:** 15,604,749.97 seconds
- **Client Run Time:** 1.1 seconds
- **Host Run Time:** 2,592,000.0 seconds (30 days)
- **Status Message:** "success, running public.ecr.aws/succinct-labs/spn-node:latest-gpu"

## Network & Performance
- **Internet Down:** 445.2 Mbps (billed: 90.0)
- **Internet Up:** 449.8 Mbps (billed: 1.47)
- **Disk Bandwidth:** 1,178.0 MB/s
- **GPU Memory Bandwidth:** 803.6 GB/s
- **PCIe Generation:** 3.0
- **PCIe Bandwidth:** 10.9 GB/s

## System Details
- **OS Version:** 20.04
- **Driver Version:** 535.171.04
- **CUDA Max:** 12.2
- **CPU Architecture:** amd64
- **Motherboard:** X99-D8 MAX
- **Has AVX:** Yes
- **Verification Status:** unverified
- **Reliability Score:** 97.64%

## Port Configuration
- **Direct Port Count:** 62
- **SSH Port:** Not assigned
- **Machine Directory SSH Port:** 41499
- **Jupyter Token:** `39bdda383c1ba37586fd20f2566fdd03aca12ecbefbea9b8d2873a2beea64e4c`

## Complete Raw Data
```json
{
  "instances": {
    "actual_status": "running",
    "bundle_id": null,
    "bw_nvlink": 0.0,
    "client_run_time": 1.1,
    "compute_cap": 860,
    "cpu_arch": "amd64",
    "cpu_cores": 56,
    "cpu_cores_effective": 14.0,
    "cpu_name": "Xeon® E5-2690 v4 ",
    "cpu_ram": 128703,
    "cpu_util": 0.0,
    "credit_balance": null,
    "credit_discount": null,
    "credit_discount_max": 0.0,
    "cuda_max_good": 12.2,
    "cur_state": "running",
    "direct_port_count": 62,
    "direct_port_end": -1,
    "direct_port_start": 65535,
    "disk_bw": 1178.0,
    "disk_name": "nvme",
    "disk_space": 100.0,
    "disk_usage": 0.000615999975707382,
    "disk_util": 0.000615999975707382,
    "dlperf": null,
    "dlperf_per_dphtotal": null,
    "dph_base": 0.03333333333333333,
    "dph_total": 0.06111111111111111,
    "driver_version": "535.171.04",
    "duration": 15604749.969212055,
    "end_date": 1768272500.0,
    "external": false,
    "extra_env": [
      ["NETWORK_PRIVATE_KEY", "90457365e48abe7645c50bce828e62d2d388e727ab7b3815be1036ba02e7d415"],
      ["PROVER_ADDRESS", "0xE3D612754f23Bc4bae09C407EcA73f2B0B271208"],
      ["SUCCINCT_RPC_URL", "https://rpc.sepolia.succinct.xyz"],
      ["PGUS_PER_SECOND", "10485606"],
      ["PROVE_PER_BPGU", "1.01"]
    ],
    "flops_per_dphtotal": 577.0891636363637,
    "geolocation": "Trinidad and Tobago, TT",
    "gpu_arch": "nvidia",
    "gpu_display_active": false,
    "gpu_frac": 0.25,
    "gpu_lanes": 16,
    "gpu_mem_bw": 803.6,
    "gpu_name": "RTX 3090",
    "gpu_ram": 24576,
    "gpu_temp": 34.999966,
    "gpu_totalram": 24576,
    "gpu_util": 0.0,
    "has_avx": 1,
    "host_id": 50967,
    "host_run_time": 2592000.0,
    "hosting_type": null,
    "id": 23240959,
    "image_args": [
      "prove",
      "--rpc-url",
      "https://rpc.sepolia.succinct.xyz",
      "--throughput",
      "10485606",
      "--bid",
      "1.01",
      "--private-key",
      "90457365e48abe7645c50bce828e62d2d388e727ab7b3815be1036ba02e7d415",
      "--prover",
      "0xE3D612754f23Bc4bae09C407EcA73f2B0B271208"
    ],
    "image_runtype": "docker",
    "image_uuid": "public.ecr.aws/succinct-labs/spn-node:latest-gpu",
    "inet_down": 445.2,
    "inet_down_billed": 90.0,
    "inet_down_cost": 2.6041666666666666e-06,
    "inet_up": 449.8,
    "inet_up_billed": 1.47,
    "inet_up_cost": 3.90625e-06,
    "instance": {
      "gpuCostPerHour": 0.03333333333333333,
      "diskHour": 0.027777777777777776,
      "totalHour": 0.06111111111111111,
      "discountTotalHour": 0,
      "discountedTotalPerHour": 0
    },
    "intended_status": "running",
    "internet_down_cost_per_tb": 0.0026666666666666666,
    "internet_up_cost_per_tb": 0.004,
    "is_bid": false,
    "jupyter_token": "39bdda383c1ba37586fd20f2566fdd03aca12ecbefbea9b8d2873a2beea64e4c",
    "label": null,
    "local_ipaddrs": "192.168.1.42 172.17.0.1 ",
    "logo": "/static/logos/vastai_small2.png",
    "machine_dir_ssh_port": 41499,
    "machine_id": 25011,
    "mem_limit": 0.0,
    "mem_usage": 0.0,
    "min_bid": 0.02666667,
    "mobo_name": "X99-D8 MAX",
    "next_state": "running",
    "num_gpus": 1,
    "onstart": null,
    "os_version": "20.04",
    "pci_gen": 3.0,
    "pcie_bw": 10.9,
    "public_ipaddr": "45.237.91.245",
    "reliability2": 0.9764057,
    "rentable": true,
    "score": null,
    "search": {
      "gpuCostPerHour": 0.03333333333333333,
      "diskHour": 0.027777777777777776,
      "totalHour": 0.06111111111111111,
      "discountTotalHour": 0,
      "discountedTotalPerHour": 0.06111111111111111
    },
    "ssh_host": null,
    "ssh_idx": null,
    "ssh_port": null,
    "start_date": 1752666458.5806515,
    "static_ip": false,
    "status_msg": "success, running public.ecr.aws/succinct-labs/spn-node:latest-gpu",
    "storage_cost": 0.19999999999999998,
    "storage_total_cost": 0.027777777777777776,
    "template_hash_id": null,
    "template_id": null,
    "time_remaining": "Unlimited",
    "time_remaining_isbid": "Unlimited",
    "total_flops": 35.26656,
    "uptime_mins": -221.94881027142208,
    "verification": "unverified",
    "vmem_usage": 0.319336,
    "vram_costperhour": 2.4866174768518516e-06,
    "webpage": null,
    "template_name": null
  }
}
```

## Analysis Notes
- ✅ Instance is **successfully running** the Succinct prover
- ✅ Using official **Succinct Docker image** (latest-gpu)
- ✅ Properly configured with **environment variables**
- ✅ **RTX 3090** with good specs (24GB VRAM)
- ✅ **High reliability** (97.64%)
- ⚠️ **Zero GPU utilization** - might indicate prover is idle or waiting
- ⚠️ **SSH not configured** - no direct access for debugging
- 💰 **Cost-effective** at ~$0.061/hour for RTX 3090
- ❌ **CRITICAL ISSUE**: Docker permissions error preventing prover from working

## Vast.ai Logs Retrieved
**Logs Successfully Retrieved:** ✅ Yes  
**S3 URL:** https://s3.amazonaws.com/public.vast.ai/instance_logs/2ecf95ba798ca23d6fd88b13c301cbf8.log

### Critical Error Pattern Found
The prover is **failing repeatedly** with the same Docker permissions error:

```
Failed to initialize CUDA prover: "Docker is not available or you don't have the necessary permissions. Please ensure Docker is installed and you are part of the docker group."
```

### Raw Instance Logs
```
Welcome to the Succinct Prover Node CLI! You're about to start your proving journey.

Fire up your machine and join a global network of provers where your compute helps prove the world's software.

Learn more: https://docs.succinct.xyz

  2025-07-16T12:01:24.978449Z  INFO  CUDA support detected, using GPU prover

thread 'main' panicked at /usr/local/cargo/git/checkouts/sp1-9091391fc1cd5ab7/3b61ab0/crates/sdk/src/cuda/mod.rs:32:38:
Failed to initialize CUDA prover: "Docker is not available or you don't have the necessary permissions. Please ensure Docker is installed and you are part of the docker group."
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace

[PATTERN REPEATS EVERY ~8 SECONDS...]

Welcome to the Succinct Prover Node CLI! You're about to start your proving journey.
  2025-07-16T12:01:32.418867Z  INFO  CUDA support detected, using GPU prover
thread 'main' panicked at /usr/local/cargo/git/checkouts/sp1-9091391fc1cd5ab7/3b61ab0/crates/sdk/src/cuda/mod.rs:32:38:
Failed to initialize CUDA prover: "Docker is not available or you don't have the necessary permissions. Please ensure Docker is installed and you are part of the docker group."

[CONTINUES REPEATING UNTIL 2025-07-16T12:10:28...]
```

## 🚨 Root Cause Analysis

**DEPLOYMENT ISSUE IDENTIFIED:** This instance is **NOT WORKING** due to Docker permissions.

### Problem Details:
1. **CUDA detected correctly** - GPU access works
2. **Docker permissions missing** - The container can't access Docker socket
3. **Continuous restart loop** - Prover crashes and restarts every ~8 seconds
4. **Zero actual proving work** - Explains 0% GPU utilization

### Why This Deployment Failed:
- **Vast.ai Docker-in-Docker issue** - Running Docker inside Docker container
- **Missing /var/run/docker.sock mount** - Docker socket not properly mounted
- **Wrong deployment method** - Should be using direct container deployment, not nested Docker

### Lessons for Future Deployments:
- ❌ **This deployment pattern FAILS** - Docker-in-Docker with CUDA doesn't work
- ❌ **RTX 3090 host in Trinidad** has Docker configuration issues  
- ❌ **Need different deployment approach** - Direct container without nested Docker
- ❌ **Host ID 50967 problematic** - Avoid this host for future deployments 
Fire up your machine and join a global network of provers where your compute helps prove the world's software. 

Learn more: https://docs.succinct.xyz

  [2m2025-07-16T12:10:28.440245Z[0m [32m INFO[0m  [32mCUDA support detected, using GPU prover[0m


thread 'main' panicked at /usr/local/cargo/git/checkouts/sp1-9091391fc1cd5ab7/3b61ab0/crates/sdk/src/cuda/mod.rs:32:38:
Failed to initialize CUDA prover: "Docker is not available or you don't have the necessary permissions. Please ensure Docker is installed and you are part of the docker group."
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace

---
*Fetched manually from Vast.ai API at: 2025-07-16T11:36:00.000Z* 


