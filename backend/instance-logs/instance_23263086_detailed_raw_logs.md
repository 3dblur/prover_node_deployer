# Instance 23263086 - Detailed Raw Logs

**Instance ID**: 23263086  
**Log Request Time**: 2025-07-16T23:18:21+05:30  
**Log File Size**: 90,893 bytes  
**S3 URL**: https://s3.amazonaws.com/public.vast.ai/instance_logs/51505046b02d101d7226820a2b1b8d35.log  
**Status**: ⚠️ STARTUP LOGS MISSING - Only operational logs available

## Time Range Available
- **First Log**: 2025-07-16T17:50:09 (prover already running)
- **Last Log**: 2025-07-16T17:53:23 (3 minutes of operation)
- **Missing**: Container startup, CUDA detection, network initialization

## Issue Analysis
❌ **Missing Critical Startup Logs**:
- No "no CUDA support detected, using CPU prover" message
- No "Starting Node on Succinct Network" initialization  
- No container/Docker startup sequence
- No GPU detection process

⚠️ **Available Logs Show**: Prover in steady-state operation doing health checks and bidding attempts

## Full Raw Logs (Available 3-minute window)

```
