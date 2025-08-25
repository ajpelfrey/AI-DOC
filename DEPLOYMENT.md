# AI Doctor Deployment Guide

This guide provides step-by-step instructions for deploying the AI Doctor application to various platforms.

## 🚀 Quick Deployment Options

### Option 1: Local Development (Recommended for testing)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment**
   ```bash
   npm run setup
   ```

3. **Start PostgreSQL (Docker)**
   ```bash
   docker run --name ai_doctor_db -e POSTGRES_DB=ai_doctor_db -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15-alpine
   ```

4. **Update API keys in `.env.local`**
   - Get OpenAI API key from: https://platform.openai.com/api-keys
   - Update the `OPENAI_API_KEY` in `.env.local`

5. **Start the application**
   ```bash
   npm run dev:full
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001

### Option 2: Docker Compose (Recommended for production-like setup)

1. **Start all services**
   ```bash
   docker-compose up -d
   ```

2. **Set environment variables**
   ```bash
   export OPENAI_API_KEY=your_openai_api_key_here
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:3001
   - Database: localhost:5432

## 🌐 Production Deployment

### Frontend: Vercel Deployment

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

4. **Set environment variables in Vercel dashboard**
   - `OPENAI_API_KEY`
   - `DATABASE_URL`
   - `NEXT_PUBLIC_API_URL` (your backend URL)

### Backend: AWS EC2 Deployment

1. **Launch EC2 instance**
   - Use Ubuntu 22.04 LTS
   - t3.medium or larger
   - Configure security groups for port 3001

2. **Install Docker on EC2**
   ```bash
   sudo apt update
   sudo apt install docker.io docker-compose
   sudo usermod -aG docker $USER
   ```

3. **Deploy using the provided script**
   ```bash
   # Set environment variables
   export EC2_INSTANCE_ID=i-1234567890abcdef0
   export AWS_REGION=us-east-1
   export AWS_ACCOUNT_ID=123456789012
   
   # Run deployment
   chmod +x scripts/deploy-aws.sh
   ./scripts/deploy-aws.sh
   ```

### Database: AWS RDS PostgreSQL

1. **Create RDS instance**
   - Engine: PostgreSQL 15
   - Instance: db.t3.micro (free tier) or larger
   - Storage: 20GB minimum
   - Multi-AZ: Disabled (for cost savings)

2. **Configure security groups**
   - Allow inbound traffic on port 5432 from your EC2 instance

3. **Update environment variables**
   ```bash
   DATABASE_URL=postgresql://username:password@your-rds-endpoint:5432/ai_doctor_db
   ```

## 🔧 Environment Configuration

### Required Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `OPENAI_API_KEY` | OpenAI API key for GPT-4 | `sk-...` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/db` |
| `JWT_SECRET` | Secret for JWT tokens | `your-secret-key` |
| `NODE_ENV` | Environment mode | `production` |

### Optional Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `ELEVENLABS_API_KEY` | ElevenLabs TTS API key | `your-elevenlabs-key` |
| `AWS_ACCESS_KEY_ID` | AWS access key for Polly TTS | `AKIA...` |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key for Polly TTS | `...` |
| `PORT` | Backend server port | `3001` |

## 🔒 Security Considerations

### Production Security Checklist

- [ ] Use HTTPS for all communications
- [ ] Set up proper CORS configuration
- [ ] Implement rate limiting
- [ ] Use environment variables for secrets
- [ ] Set up database backups
- [ ] Configure firewall rules
- [ ] Use strong passwords
- [ ] Enable database encryption
- [ ] Set up monitoring and logging

### SSL/TLS Configuration

1. **For Vercel**: Automatic SSL with custom domain
2. **For EC2**: Use AWS Certificate Manager or Let's Encrypt
3. **For RDS**: Enable SSL connections

## 📊 Monitoring and Logging

### Application Monitoring

1. **Set up AWS CloudWatch**
   ```bash
   # Install CloudWatch agent
   sudo apt install amazon-cloudwatch-agent
   ```

2. **Configure log monitoring**
   ```bash
   # Create CloudWatch config
   sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-config-wizard
   ```

3. **Set up alarms**
   - CPU utilization > 80%
   - Memory usage > 85%
   - Disk space > 90%

### Database Monitoring

1. **Enable RDS Performance Insights**
2. **Set up slow query monitoring**
3. **Configure backup alerts**

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy AI Doctor

on:
  push:
    branches: [main]

jobs:
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm install
      - run: npm run build
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}

  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v1
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1
      - name: Deploy to EC2
        run: |
          chmod +x scripts/deploy-aws.sh
          ./scripts/deploy-aws.sh
```

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check DATABASE_URL format
   - Verify network connectivity
   - Ensure database is running

2. **OpenAI API Errors**
   - Verify API key is correct
   - Check API quota and billing
   - Ensure proper rate limiting

3. **Port Already in Use**
   - Kill existing processes: `lsof -ti:3000 | xargs kill -9`
   - Use different ports in configuration

4. **Docker Issues**
   - Restart Docker service: `sudo systemctl restart docker`
   - Clean up containers: `docker system prune -a`

### Performance Optimization

1. **Database Optimization**
   - Add indexes for frequently queried columns
   - Optimize query performance
   - Use connection pooling

2. **Application Optimization**
   - Enable gzip compression
   - Use CDN for static assets
   - Implement caching strategies

3. **Infrastructure Optimization**
   - Use auto-scaling groups
   - Implement load balancing
   - Use read replicas for database

## 📞 Support

For deployment issues:
1. Check the logs: `docker logs container_name`
2. Verify environment variables
3. Test connectivity between services
4. Review security group configurations

For application issues:
1. Check browser console for errors
2. Review server logs
3. Test API endpoints directly
4. Verify database connectivity
