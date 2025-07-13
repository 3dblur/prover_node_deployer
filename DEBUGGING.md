# 🔧 One-Click Prover Setup - Debugging Guide

## 🧪 Testing Mode

To test the deployment system without using real API keys or creating actual instances:

1. Navigate to `/one-click-setup`
2. Enter `test-api-key` as your API key
3. Enter any valid Ethereum address (e.g., `0x1234567890123456789012345678901234567890`)
4. Select any GPU type
5. Click "Deploy Prover Now"

The system will simulate the entire deployment process with demo data.

## 🔍 Debugging Real Deployments

### API Key Issues

**Error**: "Invalid Vast.ai API key"
- **Check**: API key format (should be a long alphanumeric string, typically 32+ characters)
- **Verify**: Copy the full API key from Vast.ai console without extra spaces
- **Test**: Use `test-api-key` first to ensure the UI works

**Error**: "API key does not have sufficient permissions"
- **Solution**: Ensure your Vast.ai account has billing set up
- **Check**: Visit Vast.ai console → Account → Billing

### Network Issues

**Error**: "Unable to connect to Vast.ai API" or "Network error: Load failed"
- **Cause**: CORS restrictions when calling API from browser (CONFIRMED ISSUE)
- **Note**: This is expected in development - production deployments need a backend proxy
- **Immediate Solution**: Use `test-api-key` for complete demo mode testing
- **Temporary Workaround**: Disable browser CORS (see Browser CORS Bypass section below)

### Console Debugging

Open your browser's developer console (F12) to see detailed logs:

- 🔑 API key validation steps
- 🌐 Network requests and responses
- 🏗️ Instance creation process
- 📊 Status polling updates
- ✅ Success confirmations
- 🚨 Error details with specific codes

### Common Error Codes

- **401**: Invalid API key - check your key
- **403**: Insufficient permissions - check billing setup
- **429**: Rate limited - wait and try again
- **500+**: Vast.ai service issues - try again later

### Instance Status Issues

**Instance stuck in "creating" status**:
- Wait 2-3 minutes for actual deployment
- Check Vast.ai dashboard for instance status
- Demo mode shows "running" immediately

**SSH connection issues**:
- Only relevant for real deployments
- Demo mode shows placeholder SSH details

## 📊 Monitoring

### Real-time Status
- Progress bar shows current deployment step
- Instance details appear once created
- Logs show timestamped deployment actions

### Vast.ai Dashboard
- Click "View in Vast.ai" button after successful deployment
- Monitor actual instance status and resource usage
- Manage billing and instance lifecycle

## 🆘 Troubleshooting Checklist

1. **Test with demo mode first** (`test-api-key`)
2. **Check browser console** for detailed error logs
3. **Verify API key format** (32+ character string)
4. **Confirm billing setup** in Vast.ai account
5. **Try different GPU types** if none available
6. **Wait for rate limits** if getting 429 errors
7. **Check network connectivity** for API access

## 🚀 Production Notes

For production deployment:
- Implement backend proxy for API calls
- Add proper API key encryption/storage
- Handle CORS restrictions server-side
- Add monitoring and alerting
- Implement proper error recovery mechanisms

## 📝 Logging Details

The system logs all operations with emoji indicators:
- 🔑 Authentication
- 🌐 Network requests
- 🧪 Demo/test operations
- 🏗️ Instance operations
- 📊 Status checks
- ✅ Success operations
- ❌ Failed operations
- 🚨 Critical errors

Check browser console for the complete debugging trail. 