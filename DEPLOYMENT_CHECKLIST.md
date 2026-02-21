# Deployment Checklist - Smart EMR Assistant

## ✅ Pre-Deployment Checklist

### 1. Environment Setup
- [ ] Python 3.8+ installed
- [ ] pip package manager available
- [ ] Virtual environment created (recommended)
- [ ] All dependencies installed from requirements.txt

### 2. API Configuration
- [ ] Gemini API key obtained from Google AI Studio
- [ ] .env file created from .env.example
- [ ] GEMINI_API_KEY added to .env file
- [ ] .env file added to .gitignore (already done)

### 3. Code Verification
- [ ] All Python files have no syntax errors
- [ ] Import statements are correct
- [ ] Models are properly defined
- [ ] System prompt is complete

### 4. Testing
- [ ] Health endpoint responds correctly
- [ ] Extract EMR endpoint works with sample data
- [ ] Negation handling verified
- [ ] Error handling tested
- [ ] test_example.py runs successfully

### 5. Documentation
- [ ] README.md reviewed
- [ ] SETUP_GUIDE.md available
- [ ] API documentation accessible at /docs
- [ ] Postman collection available

## 🚀 Deployment Steps

### Local Development

```bash
# 1. Navigate to backend
cd backend

# 2. Create virtual environment (optional but recommended)
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# 3. Install dependencies
pip install -r requirements.txt

# 4. Configure environment
copy .env.example .env
# Edit .env and add GEMINI_API_KEY

# 5. Start server
python run.py
# OR
start.bat  # Windows shortcut

# 6. Verify
curl http://localhost:8000/health
python test_example.py
```

### Production Deployment (Cloud)

#### Option 1: Docker (Recommended)

Create `Dockerfile`:
```dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ .

ENV GEMINI_API_KEY=""

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:
```bash
docker build -t smart-emr-assistant .
docker run -p 8000:8000 -e GEMINI_API_KEY=your_key smart-emr-assistant
```

#### Option 2: Cloud Platform (Heroku, AWS, GCP, Azure)

**Heroku:**
```bash
# Create Procfile
echo "web: uvicorn main:app --host 0.0.0.0 --port $PORT" > Procfile

# Deploy
heroku create smart-emr-assistant
heroku config:set GEMINI_API_KEY=your_key
git push heroku main
```

**AWS Elastic Beanstalk:**
```bash
# Install EB CLI
pip install awsebcli

# Initialize
eb init -p python-3.9 smart-emr-assistant

# Create environment
eb create smart-emr-env

# Set environment variable
eb setenv GEMINI_API_KEY=your_key

# Deploy
eb deploy
```

**Google Cloud Run:**
```bash
# Build container
gcloud builds submit --tag gcr.io/PROJECT_ID/smart-emr-assistant

# Deploy
gcloud run deploy smart-emr-assistant \
  --image gcr.io/PROJECT_ID/smart-emr-assistant \
  --platform managed \
  --set-env-vars GEMINI_API_KEY=your_key
```

## 🔒 Security Checklist

### Before Going Live
- [ ] API key stored securely (environment variables)
- [ ] .env file not committed to git
- [ ] CORS configured appropriately (not allow all in production)
- [ ] Rate limiting implemented
- [ ] Input validation enabled (Pydantic)
- [ ] Error messages don't expose sensitive info
- [ ] HTTPS enabled
- [ ] Authentication added (if needed)
- [ ] Logging configured
- [ ] Monitoring set up

### Production Security Updates

Update `main.py` CORS for production:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend-domain.com"],  # Specific origins
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
```

Add rate limiting:
```python
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter

@app.post("/api/v1/extract-emr")
@limiter.limit("10/minute")
async def extract_emr(request: Request, data: TranscriptRequest):
    # ... existing code
```

## 📊 Monitoring Checklist

### Metrics to Track
- [ ] API response times
- [ ] Error rates
- [ ] Gemini API usage/costs
- [ ] Request volume
- [ ] Success/failure rates

### Logging
- [ ] Request logging enabled
- [ ] Error logging configured
- [ ] Gemini API call logging
- [ ] Performance metrics logged

### Health Checks
- [ ] /health endpoint monitored
- [ ] Gemini API connectivity checked
- [ ] Uptime monitoring configured

## 🧪 Testing Checklist

### Unit Tests
- [ ] Model validation tests
- [ ] Service layer tests
- [ ] Negation handling tests
- [ ] JSON parsing tests

### Integration Tests
- [ ] End-to-end API tests
- [ ] Gemini API integration tests
- [ ] Error handling tests

### Load Tests
- [ ] Concurrent request handling
- [ ] Response time under load
- [ ] Memory usage monitoring

## 📝 Post-Deployment Checklist

### Immediate
- [ ] Health check passes
- [ ] Sample requests work
- [ ] Error handling works
- [ ] Logs are being generated
- [ ] Monitoring is active

### Within 24 Hours
- [ ] Review error logs
- [ ] Check performance metrics
- [ ] Verify Gemini API usage
- [ ] Test all endpoints
- [ ] Verify documentation accuracy

### Within 1 Week
- [ ] Analyze usage patterns
- [ ] Review and optimize costs
- [ ] Gather user feedback
- [ ] Plan improvements
- [ ] Update documentation if needed

## 🔧 Maintenance Checklist

### Daily
- [ ] Check error logs
- [ ] Monitor API usage
- [ ] Verify uptime

### Weekly
- [ ] Review performance metrics
- [ ] Check for dependency updates
- [ ] Analyze usage patterns
- [ ] Review costs

### Monthly
- [ ] Update dependencies
- [ ] Security audit
- [ ] Performance optimization
- [ ] Documentation updates
- [ ] Backup verification

## 📞 Support Checklist

### Documentation
- [ ] API documentation up to date
- [ ] Error codes documented
- [ ] Example requests provided
- [ ] Troubleshooting guide available

### Contact
- [ ] Support email configured
- [ ] Issue tracking set up
- [ ] FAQ created
- [ ] User guide available

## 🎯 Hackathon Specific

### Demo Preparation
- [ ] Sample transcripts prepared
- [ ] Demo script ready
- [ ] Postman collection tested
- [ ] Presentation slides prepared
- [ ] Video demo recorded (if needed)

### Submission
- [ ] GitHub repository public/accessible
- [ ] README.md complete
- [ ] Documentation comprehensive
- [ ] Demo video uploaded
- [ ] Submission form completed

## ✨ Final Verification

Run this command to verify everything:
```bash
# Health check
curl http://localhost:8000/health

# Test extraction
curl -X POST http://localhost:8000/api/v1/extract-emr \
  -H "Content-Type: application/json" \
  -d '{"transcript": "Patient has fever for 3 days, denies cough, BP 140/90"}'

# Check documentation
# Visit: http://localhost:8000/docs
```

Expected results:
- ✅ Health check returns {"status": "healthy", "gemini_configured": true}
- ✅ Extraction returns structured EMR data
- ✅ Documentation loads correctly
- ✅ No errors in logs

---

**Ready for deployment!** 🚀

For issues, refer to:
- QUICK_REFERENCE.md
- SETUP_GUIDE.md
- TROUBLESHOOTING section in README.md
