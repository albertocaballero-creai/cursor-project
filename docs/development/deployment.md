# Deployment Guide

## Overview

El proyecto soporta múltiples estrategias de deployment, desde desarrollo local hasta producción en AWS.

## Deployment Options

### 1. Local Development

**Using Docker Compose:**

```bash
docker-compose up -d
```

**Manual:**
- Backend: `python main.py`
- Frontend: `pnpm dev`

### 2. Docker Production

**Build and run:**

```bash
# Build images
docker-compose -f docker-compose.prod.yml build

# Start services
docker-compose -f docker-compose.prod.yml up -d
```

### 3. AWS ECS (Production)

**Using Terraform:**

```bash
cd infra/terraform

# Initialize
terraform init

# Plan
terraform plan

# Apply
terraform apply
```

## Pre-Deployment Checklist

### Backend

- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] Tests passing
- [ ] Security scan passed
- [ ] Docker image built and tested
- [ ] Health check endpoint working

### Frontend

- [ ] Environment variables configured
- [ ] Build successful (`pnpm build`)
- [ ] Linter passing
- [ ] Tests passing (if any)
- [ ] Lighthouse score acceptable
- [ ] Docker image built and tested

### Infrastructure

- [ ] Terraform plan reviewed
- [ ] Secrets configured
- [ ] IAM roles created
- [ ] Security groups configured
- [ ] Monitoring enabled

## Deployment Process

### Development Environment

1. **Push to develop branch**
   ```bash
   git push origin develop
   ```

2. **CI/CD Pipeline**
   - Tests run automatically
   - Docker images built
   - Deployed to staging (if configured)

### Production Environment

1. **Create release branch**
   ```bash
   git checkout -b release/v1.0.0
   ```

2. **Merge to main**
   ```bash
   git checkout main
   git merge release/v1.0.0
   git push origin main
   ```

3. **CI/CD Pipeline**
   - Full test suite
   - Security scanning
   - Docker images built and pushed to GHCR
   - Terraform applies infrastructure changes
   - ECS services updated
   - Health checks verified

## Environment Variables

### Backend Production

```env
DATABASE_URL=postgresql://user:pass@host:5432/db
JWT_SECRET_KEY=<from-secrets-manager>
DEBUG=false
REDIS_URL=redis://host:6379/0
```

### Frontend Production

```env
VITE_API_BASE_URL=https://api.example.com
```

## Database Migrations

### Running Migrations

**Development:**
```bash
python -c "from src.shared.database import init_db; init_db()"
```

**Production:**
- Migrations run automatically on ECS task startup
- Or manually via ECS Exec:
  ```bash
  aws ecs execute-command \
    --cluster ecommerce-cluster \
    --task <task-id> \
    --container backend \
    --command "python -c 'from src.shared.database import init_db; init_db()'"
  ```

## Rollback Procedure

### Application Rollback

1. **Revert to previous image:**
   ```bash
   aws ecs update-service \
     --cluster ecommerce-cluster \
     --service backend-service \
     --task-definition backend:previous-version \
     --force-new-deployment
   ```

2. **Or via Terraform:**
   ```bash
   terraform apply -var="backend_image=ghcr.io/org/repo/backend:previous-tag"
   ```

### Infrastructure Rollback

```bash
cd infra/terraform
terraform plan -out=rollback.tfplan
terraform apply rollback.tfplan
```

## Monitoring Deployment

### Health Checks

**Backend:**
```bash
curl https://api.example.com/health
```

**Frontend:**
```bash
curl https://app.example.com/health
```

### CloudWatch Metrics

- **ECS Service**: Task count, CPU, memory
- **ALB**: Request count, error rate, latency
- **RDS**: Connections, CPU, storage

### Logs

```bash
# ECS Logs
aws logs tail /ecs/ecommerce-backend-prod --follow

# ALB Logs
aws s3 cp s3://alb-logs-bucket/alb/ --recursive
```

## Blue-Green Deployment

### Strategy

1. Deploy new version to green environment
2. Run smoke tests
3. Switch traffic from blue to green
4. Monitor for issues
5. Keep blue as backup

### Implementation

```bash
# Deploy green
terraform apply -var="environment=green"

# Test green
curl https://green-api.example.com/health

# Switch ALB target
aws elbv2 modify-listener \
  --listener-arn <listener-arn> \
  --default-actions Type=forward,TargetGroupArn=<green-tg-arn>
```

## Canary Deployment

### Strategy

1. Deploy new version to 10% of traffic
2. Monitor metrics
3. Gradually increase to 50%, then 100%
4. Rollback if issues detected

### Implementation

Use AWS ECS with weighted target groups or AWS App Mesh.

## Post-Deployment

### Verification

1. **Smoke Tests:**
   ```bash
   # Health check
   curl https://api.example.com/health
   
   # API endpoint
   curl https://api.example.com/api/products?limit=1
   
   # Frontend
   curl https://app.example.com
   ```

2. **Monitor Metrics:**
   - Error rate
   - Response time
   - CPU/Memory usage

3. **Check Logs:**
   - No errors in CloudWatch
   - No security warnings

### Communication

- Notify team of deployment
- Update status page
- Document any issues

## Troubleshooting

### Deployment Fails

1. Check CloudWatch logs
2. Verify task definition
3. Check security groups
4. Verify environment variables
5. Check resource limits

### Service Unhealthy

1. Check health check endpoint
2. Review application logs
3. Verify database connectivity
4. Check ALB target group health

### High Error Rate

1. Check application logs
2. Review recent changes
3. Check database performance
4. Verify external dependencies

## Best Practices

1. **Always test in staging first**
2. **Use feature flags for risky changes**
3. **Monitor during and after deployment**
4. **Have rollback plan ready**
5. **Document deployment process**
6. **Use infrastructure as code**
7. **Automate as much as possible**
8. **Keep deployments small and frequent**

## Resources

- [AWS ECS Deployment Best Practices](https://docs.aws.amazon.com/AmazonECS/latest/bestpracticesguide/)
- [Terraform Documentation](https://www.terraform.io/docs)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)

