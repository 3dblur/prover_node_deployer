# 🚀 Production Setup Guide - ProverSim with Real Vast.ai Integration

This guide explains how to set up ProverSim for production deployment with real Vast.ai API integration, solving CORS issues and enabling actual prover deployment.

## 🎯 Overview

**Problem**: Direct API calls from browser to Vast.ai are blocked by CORS policy  
**Solution**: Backend proxy server that handles API calls securely  
**Result**: Full production deployment with real Vast.ai integration  

## 📋 Prerequisites

- Node.js 18.0.0 or higher
- Valid Vast.ai account with API key
- Billing configured in Vast.ai account
- Production hosting (Vercel, Railway, Heroku, etc.)

## 🏗️ Architecture

```
Frontend (React/Vite)  →  Backend Proxy (Node.js/Express)  →  Vast.ai API
     ↓                            ↓                              ↓
User Interface            CORS Resolution                 Real GPU Instances
                         Security & Rate Limiting         Prover Deployment
```

## 🚀 Quick Start (Development)

### 1. Start Backend Server

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Start development server
npm run dev
```

Backend runs on `http://localhost:3001`

### 2. Start Frontend

```bash
# Navigate to frontend (root directory)
cd ..

# Start frontend development server
npm run dev
```

Frontend runs on `http://localhost:5176`

### 3. Test Integration

1. Go to `http://localhost:5176/one-click-setup`
2. Use `test-api-key` for demo mode testing
3. Use your real Vast.ai API key for actual deployment

## 🌐 Production Deployment

### Backend Deployment Options

#### Option 1: Vercel (Recommended)

1. **Create `backend/vercel.json`**:
```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/server.js"
    }
  ]
}
```

2. **Deploy**:
```bash
cd backend
vercel --prod
```

3. **Note your backend URL**: `https://your-backend.vercel.app`

#### Option 2: Railway

1. **Connect Git repository** to Railway
2. **Set environment variables**:
   - `NODE_ENV=production`
   - `PORT=3001`
   - `ALLOWED_ORIGINS=https://your-frontend-domain.com`
3. **Deploy** automatically from Git

#### Option 3: Heroku

1. **Create Heroku app**:
```bash
cd backend
heroku create your-backend-name
```

2. **Set environment variables**:
```bash
heroku config:set NODE_ENV=production
heroku config:set ALLOWED_ORIGINS=https://your-frontend-domain.com
```

3. **Deploy**:
```bash
git push heroku main
```

### Frontend Deployment

#### Option 1: Vercel

1. **Update backend URL** in `src/services/vastai-proxy.ts`:
```typescript
private backendUrl = 'https://your-backend.vercel.app/api/vast'
```

2. **Deploy**:
```bash
vercel --prod
```

#### Option 2: Netlify

1. **Update backend URL** (same as above)
2. **Build and deploy**:
```bash
npm run build
# Deploy dist/ folder to Netlify
```

## 🔧 Configuration

### Backend Environment Variables

Create `.env` in backend directory:

```bash
# Server Configuration
PORT=3001
NODE_ENV=production

# CORS Configuration - Add your frontend domains
ALLOWED_ORIGINS=https://your-frontend-domain.com,https://your-app.vercel.app

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Security
SESSION_SECRET=your-secure-random-secret-here
```

### Frontend Configuration

Update `src/services/vastai-proxy.ts`:

```typescript
class VastAIProxyService {
  private backendUrl = process.env.NODE_ENV === 'production' 
    ? 'https://your-backend-domain.com/api/vast'
    : 'http://localhost:3001/api/vast'
```

## 🛡️ Security Considerations

### Backend Security
- ✅ **Rate limiting**: 100 requests/15min per IP
- ✅ **CORS protection**: Configurable origin allowlist
- ✅ **Security headers**: Helmet.js integration
- ✅ **Input validation**: Request sanitization
- ✅ **Error handling**: Safe error responses

### API Key Security
- ⚠️ **Client-side storage**: API keys stored in browser memory only
- ⚠️ **Transit security**: HTTPS encryption for all requests
- ⚠️ **No server storage**: Backend doesn't store API keys
- ⚠️ **User responsibility**: Users manage their own API keys

### Production Enhancements (Optional)
- 🔐 **API key encryption**: Encrypt API keys before transmission
- 🔑 **Authentication**: Add user authentication system
- 📊 **Usage tracking**: Monitor API usage per user
- 🗂️ **Database integration**: Store deployment history

## 📊 Monitoring & Debugging

### Backend Monitoring

1. **Health check endpoint**: `GET /health`
2. **Log monitoring**: Check server logs for errors
3. **Rate limit monitoring**: Monitor for excessive requests

### Frontend Debugging

1. **Console logs**: Detailed emoji-coded operation logs
2. **Network tab**: Monitor API requests in browser DevTools
3. **Error handling**: Comprehensive error messages with troubleshooting

## 🔍 Testing Production Setup

### 1. Test Backend Health
```bash
curl https://your-backend-domain.com/health
```

### 2. Test API Validation
```bash
curl -X POST https://your-backend-domain.com/api/vast/validate \
  -H "Content-Type: application/json" \
  -d '{"apiKey": "test-api-key"}'
```

### 3. Test Frontend Integration
1. Visit your frontend URL
2. Navigate to `/one-click-setup`
3. Test with `test-api-key` first
4. Test with real Vast.ai API key

## 🐛 Troubleshooting

### Common Issues

**CORS Errors**:
- ❌ Frontend calls wrong backend URL
- ✅ Update `backendUrl` in `vastai-proxy.ts`
- ✅ Add frontend domain to `ALLOWED_ORIGINS`

**Backend Connection Failed**:
- ❌ Backend server not running
- ✅ Check backend deployment status
- ✅ Verify backend URL is accessible

**API Validation Failures**:
- ❌ Invalid Vast.ai API key
- ✅ Check API key permissions in Vast.ai console
- ✅ Ensure billing is configured in Vast.ai

**Rate Limiting**:
- ❌ Too many requests from same IP
- ✅ Wait 15 minutes or adjust rate limits
- ✅ Implement user-specific rate limiting

### Debug Steps

1. **Check backend logs** for detailed error messages
2. **Monitor network requests** in browser DevTools
3. **Test API endpoints** directly with curl/Postman
4. **Verify environment variables** are set correctly
5. **Check CORS configuration** matches frontend domain

## 📈 Performance Optimization

### Backend Performance
- ✅ **Compression**: Gzip enabled for responses
- ✅ **Timeouts**: Appropriate timeouts for API calls
- ✅ **Error handling**: Graceful degradation on failures
- ✅ **Rate limiting**: Prevent abuse and ensure stability

### Frontend Performance
- ✅ **Code splitting**: Lazy load deployment components
- ✅ **Caching**: Cache successful API validations
- ✅ **Error boundaries**: Prevent crashes from API failures
- ✅ **Loading states**: Clear feedback during operations

## 🚀 Deployment Checklist

### Pre-Deployment
- [ ] Backend tests passing
- [ ] Frontend builds successfully
- [ ] Environment variables configured
- [ ] CORS settings updated for production domains
- [ ] API endpoints tested with real Vast.ai API key

### Post-Deployment
- [ ] Health check endpoints responding
- [ ] CORS working for frontend domain
- [ ] API validation working with test key
- [ ] Real Vast.ai integration functional
- [ ] Error handling working correctly
- [ ] Rate limiting active and appropriate

## 🎯 Next Steps

After successful deployment:

1. **Monitor usage**: Track API calls and error rates
2. **User feedback**: Gather feedback on deployment experience
3. **Performance optimization**: Monitor and optimize response times
4. **Feature enhancement**: Add user authentication, deployment history
5. **Scale planning**: Prepare for increased usage and demand

## 🤝 Support

For issues with production deployment:

1. **Check logs**: Backend and frontend error logs
2. **Review documentation**: Backend README and API docs
3. **Test endpoints**: Verify each API endpoint individually
4. **Monitor metrics**: Check rate limits, response times, error rates

The production setup provides a robust, secure, and scalable foundation for real Vast.ai prover deployment while maintaining the excellent user experience of the original simulator. 