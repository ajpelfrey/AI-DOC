#!/bin/bash

# AI Doctor AWS Deployment Script
# This script deploys the backend to AWS EC2

set -e

echo "🚀 AI Doctor AWS Deployment"
echo "=========================="

# Configuration
EC2_INSTANCE_ID=${EC2_INSTANCE_ID:-""}
AWS_REGION=${AWS_REGION:-"us-east-1"}
DOCKER_IMAGE_NAME="ai-doctor-backend"
EC2_USER=${EC2_USER:-"ec2-user"}

# Check if EC2_INSTANCE_ID is provided
if [ -z "$EC2_INSTANCE_ID" ]; then
    echo "❌ Error: EC2_INSTANCE_ID environment variable is required"
    echo "Usage: EC2_INSTANCE_ID=i-1234567890abcdef0 ./scripts/deploy-aws.sh"
    exit 1
fi

echo "📦 Building Docker image..."
docker build -t $DOCKER_IMAGE_NAME .

echo "🏷️  Tagging image for ECR..."
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com

# Create ECR repository if it doesn't exist
aws ecr describe-repositories --repository-names $DOCKER_IMAGE_NAME --region $AWS_REGION 2>/dev/null || \
aws ecr create-repository --repository-name $DOCKER_IMAGE_NAME --region $AWS_REGION

# Tag and push to ECR
docker tag $DOCKER_IMAGE_NAME:latest $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$DOCKER_IMAGE_NAME:latest
docker push $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$DOCKER_IMAGE_NAME:latest

echo "🔄 Deploying to EC2 instance $EC2_INSTANCE_ID..."

# Create deployment script
cat > deploy.sh << 'EOF'
#!/bin/bash
set -e

# Pull latest image
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com
docker pull $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/ai-doctor-backend:latest

# Stop existing container
docker stop ai-doctor-backend || true
docker rm ai-doctor-backend || true

# Start new container
docker run -d \
  --name ai-doctor-backend \
  --restart unless-stopped \
  -p 3001:3001 \
  --env-file .env \
  $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/ai-doctor-backend:latest

echo "✅ Deployment complete!"
EOF

# Copy deployment script to EC2
scp -i ~/.ssh/your-key.pem deploy.sh $EC2_USER@$EC2_INSTANCE_ID:~/
scp -i ~/.ssh/your-key.pem .env $EC2_USER@$EC2_INSTANCE_ID:~/

# Execute deployment on EC2
ssh -i ~/.ssh/your-key.pem $EC2_USER@$EC2_INSTANCE_ID "chmod +x deploy.sh && ./deploy.sh"

# Clean up
rm deploy.sh

echo "✅ Deployment completed successfully!"
echo "🌐 Your AI Doctor backend is now running on EC2 instance $EC2_INSTANCE_ID"
echo "📝 Don't forget to update your frontend configuration to point to the new backend URL"
