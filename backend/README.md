# ProverSim Backend - Vast.ai API Proxy

Backend proxy server for ProverSim that handles Vast.ai API calls and resolves CORS issues for production deployment.

## 🎯 Purpose

This backend server acts as a secure proxy between the ProverSim frontend and the Vast.ai API, solving CORS (Cross-Origin Resource Sharing) restrictions that prevent direct API calls from the browser.

## 🚀 Quick Start

### Prerequisites

- Node.js 18.0.0 or higher
- npm or yarn
- Valid Vast.ai account and API key (for testing real deployments)

### Installation

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment** (optional):
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Start development server**:
   ```bash
   npm run dev
   ```

5. **Or start production server**:
   ```bash
   npm start
   ```

The server will start on `http://localhost:3001` by default.

## 📡 API Endpoints

### Health Check
- **GET** `/health` - Server health status

### Vast.ai API Proxy Endpoints
- **POST** `/api/vast/validate` - Validate API key
- **POST** `/api/vast/search` - Search GPU instances
- **POST** `/api/vast/create` - Create instance
- **POST** `/api/vast/status` - Get instance status
- **POST** `/api/vast/destroy` - Destroy instance

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the backend directory:

```bash
# Server Configuration
PORT=3001
NODE_ENV=development

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:5176,http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Security
SESSION_SECRET=your-secret-key-here
```

### CORS Settings

The server automatically allows:
- All localhost ports (for development)
- Configured production domains
- No-origin requests (mobile apps, curl)

For production, update `ALLOWED_ORIGINS` with your actual frontend domains.

## 🛡️ Security Features

- **Helmet.js**: Security headers
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS Protection**: Configurable origin allowlist
- **Request Validation**: Input sanitization
- **Error Handling**: Safe error responses
- **Compression**: Gzip compression for responses

## 📊 Monitoring & Logging

- **Morgan**: HTTP request logging
- **Console Logging**: Emoji-coded operation logs
- **Error Tracking**: Comprehensive error logging
- **Health Endpoint**: `/health` for monitoring

## 🚀 Production Deployment

### Docker Deployment

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3001
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t prover-sim-backend .
docker run -p 3001:3001 -e NODE_ENV=production prover-sim-backend
```

### Vercel Deployment

Create `vercel.json`:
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

Deploy:
```bash
vercel --prod
```

### Railway/Heroku Deployment

1. Set environment variables in your platform
2. Deploy directly from Git repository
3. Platform will automatically detect Node.js and run `npm start`

## 🔍 Testing

### Test with Demo Mode
```bash
curl -X POST http://localhost:3001/api/vast/validate \
  -H "Content-Type: application/json" \
  -d '{"apiKey": "test-api-key"}'
```

### Test with Real API Key
```bash
curl -X POST http://localhost:3001/api/vast/validate \
  -H "Content-Type: application/json" \
  -d '{"apiKey": "your-real-vast-ai-api-key"}'
```

### Health Check
```bash
curl http://localhost:3001/health
```

## 🐛 Troubleshooting

### Common Issues

**Port already in use**:
```bash
# Kill process using port 3001
lsof -ti:3001 | xargs kill -9
```

**CORS errors**:
- Check `ALLOWED_ORIGINS` in environment
- Ensure frontend is making requests to correct backend URL

**API validation failures**:
- Verify Vast.ai API key permissions
- Check network connectivity to Vast.ai
- Review backend logs for detailed error messages

**Network errors**:
- Ensure backend server is running
- Check firewall settings
- Verify frontend is connecting to correct backend URL

### Debug Logging

The server provides detailed emoji-coded logs:
- 🔑 Authentication operations
- 🌐 Network requests
- 🏗️ Instance operations
- ✅ Successful operations
- ❌ Failed operations
- 🚨 Critical errors

## 📚 API Documentation

### Validate API Key
```bash
POST /api/vast/validate
Content-Type: application/json

{
  "apiKey": "your-vast-ai-api-key"
}
```

**Response**:
```json
{
  "valid": true,
  "details": {
    "userId": "user123",
    "email": "user@example.com"
  }
}
```

### Search Instances
```bash
POST /api/vast/search
Content-Type: application/json

{
  "apiKey": "your-vast-ai-api-key",
  "gpuType": "rtx3090"
}
```

### Create Instance
```bash
POST /api/vast/create
Content-Type: application/json

{
  "apiKey": "your-vast-ai-api-key",
  "instanceId": "12345",
  "image": "nvidia/cuda:12.2-devel-ubuntu22.04",
  "disk": 50,
  "onstart": "#!/bin/bash\necho 'Instance started'"
}
```

## 🔄 Development Workflow

1. **Start backend server**: `npm run dev`
2. **Start frontend**: `cd .. && npm run dev`
3. **Test end-to-end**: Use demo API key first
4. **Test with real API**: Use actual Vast.ai API key
5. **Monitor logs**: Check console for detailed debugging

## 📈 Performance Notes

- **Rate Limiting**: 100 requests/15min per IP
- **Timeout**: 10-20 second timeouts for API calls
- **Compression**: Gzip enabled for better performance
- **Error Handling**: Graceful degradation on failures

## 🤝 Contributing

1. Follow existing code style and patterns
2. Add proper error handling for new endpoints
3. Include logging for debugging
4. Test both demo and real API integration
5. Update documentation for new features 