# Common Issues & Solutions

## Backend Issues

### Database Connection Errors

**Problem:** `sqlite3.OperationalError: unable to open database file`

**Solutions:**
1. Check file permissions:
   ```bash
   chmod 644 backend/ecommerce.db
   ```

2. Verify database file exists:
   ```bash
   ls -la backend/ecommerce.db
   ```

3. Check working directory:
   ```python
   import os
   print(os.getcwd())  # Should be backend/
   ```

### Import Errors

**Problem:** `ModuleNotFoundError: No module named 'src'`

**Solutions:**
1. Run from project root:
   ```bash
   cd backend
   python main.py
   ```

2. Add to PYTHONPATH:
   ```bash
   export PYTHONPATH="${PYTHONPATH}:$(pwd)"
   ```

3. Use relative imports correctly

### Port Already in Use

**Problem:** `Address already in use: 8000`

**Solutions:**
1. Find and kill process:
   ```bash
   # Windows
   netstat -ano | findstr :8000
   taskkill /PID <pid> /F
   
   # Linux/Mac
   lsof -ti:8000 | xargs kill
   ```

2. Use different port:
   ```python
   uvicorn.run("main:app", port=8001)
   ```

### JWT Token Errors

**Problem:** `Invalid token` or `Token expired`

**Solutions:**
1. Check token expiry:
   ```python
   import jwt
   decoded = jwt.decode(token, secret, algorithms=["HS256"])
   print(decoded['exp'])  # Check expiration
   ```

2. Verify secret key matches:
   ```python
   # Backend and frontend must use same secret
   ```

3. Refresh token:
   ```bash
   curl -X POST /api/auth/refresh \
     -H "Content-Type: application/json" \
     -d '{"refresh_token": "..."}'
   ```

## Frontend Issues

### API Connection Errors

**Problem:** `Network Error` or `CORS Error`

**Solutions:**
1. Verify backend is running:
   ```bash
   curl http://localhost:8000/health
   ```

2. Check API base URL:
   ```typescript
   // .env
   VITE_API_BASE_URL=http://localhost:8000
   ```

3. Check CORS configuration:
   ```python
   # backend/main.py
   allow_origins=["http://localhost:5173"]
   ```

### Build Errors

**Problem:** `Type errors` or `Build fails`

**Solutions:**
1. Check TypeScript errors:
   ```bash
   pnpm run build
   ```

2. Clear cache:
   ```bash
   rm -rf node_modules dist
   pnpm install
   ```

3. Check dependencies:
   ```bash
   pnpm outdated
   pnpm update
   ```

### State Not Persisting

**Problem:** Cart/Wishlist data lost on refresh

**Solutions:**
1. Check localStorage:
   ```javascript
   console.log(localStorage.getItem('cart'))
   ```

2. Verify Context Provider:
   ```typescript
   // App.tsx
   <CartProvider>
     <App />
   </CartProvider>
   ```

## Docker Issues

### Container Won't Start

**Problem:** Container exits immediately

**Solutions:**
1. Check logs:
   ```bash
   docker-compose logs backend
   ```

2. Verify Dockerfile:
   ```bash
   docker build -t test ./backend
   docker run test
   ```

3. Check health check:
   ```bash
   docker inspect <container> | grep Health
   ```

### Database Not Accessible

**Problem:** `Connection refused` from container

**Solutions:**
1. Check network:
   ```bash
   docker network ls
   docker network inspect <network>
   ```

2. Verify service name:
   ```python
   # Use service name, not localhost
   DATABASE_URL=postgresql://user:pass@postgres:5432/db
   ```

3. Check security groups (AWS):
   ```bash
   aws ec2 describe-security-groups --group-ids <sg-id>
   ```

### Image Build Fails

**Problem:** `Build failed` or `Layer not found`

**Solutions:**
1. Clear build cache:
   ```bash
   docker-compose build --no-cache
   ```

2. Check Dockerfile syntax:
   ```bash
   docker build -t test -f backend/Dockerfile backend/
   ```

3. Verify base image:
   ```dockerfile
   FROM python:3.11-slim  # Verify tag exists
   ```

## AWS/Infrastructure Issues

### ECS Service Won't Start

**Problem:** Tasks keep stopping

**Solutions:**
1. Check task logs:
   ```bash
   aws logs tail /ecs/ecommerce-backend-prod --follow
   ```

2. Verify task definition:
   ```bash
   aws ecs describe-task-definition --task-definition backend
   ```

3. Check resource limits:
   ```bash
   # CPU/Memory must match task definition
   ```

### RDS Connection Issues

**Problem:** `Connection timeout` or `Access denied`

**Solutions:**
1. Verify security group:
   ```bash
   # Backend SG must allow outbound to RDS SG
   ```

2. Check endpoint:
   ```bash
   aws rds describe-db-instances --db-instance-identifier ecommerce-db
   ```

3. Verify credentials:
   ```python
   # Check username/password in secrets
   ```

### ALB Health Check Failing

**Problem:** Targets unhealthy

**Solutions:**
1. Check health endpoint:
   ```bash
   curl http://<private-ip>:8000/health
   ```

2. Verify security group:
   ```bash
   # ALB SG must allow traffic to backend SG
   ```

3. Check target group:
   ```bash
   aws elbv2 describe-target-health --target-group-arn <tg-arn>
   ```

## Performance Issues

### Slow API Responses

**Solutions:**
1. Check database queries:
   ```python
   # Add indexes
   CREATE INDEX idx_category ON products(category);
   ```

2. Enable query logging:
   ```python
   import logging
   logging.basicConfig(level=logging.DEBUG)
   ```

3. Review N+1 queries:
   ```python
   # Use eager loading
   ```

### High Memory Usage

**Solutions:**
1. Check for memory leaks:
   ```bash
   # Monitor memory over time
   docker stats
   ```

2. Optimize images:
   ```dockerfile
   # Use multi-stage builds
   # Remove unnecessary packages
   ```

3. Adjust ECS task memory:
   ```hcl
   memory = 2048  # Increase if needed
   ```

## General Troubleshooting Steps

1. **Check Logs:**
   ```bash
   # Application logs
   docker-compose logs -f
   
   # CloudWatch logs (AWS)
   aws logs tail /ecs/ecommerce-backend-prod
   ```

2. **Verify Configuration:**
   ```bash
   # Environment variables
   env | grep DATABASE
   
   # Docker compose
   docker-compose config
   ```

3. **Test Connectivity:**
   ```bash
   # Backend health
   curl http://localhost:8000/health
   
   # Database
   psql -h <host> -U <user> -d ecommerce
   ```

4. **Review Recent Changes:**
   ```bash
   git log --oneline -10
   git diff HEAD~1
   ```

5. **Check Resources:**
   ```bash
   # Disk space
   df -h
   
   # Memory
   free -h
   
   # CPU
   top
   ```

## Getting Help

1. **Check Documentation:**
   - `docs/` directory
   - README files
   - API documentation

2. **Search Issues:**
   - GitHub Issues
   - Stack Overflow
   - Documentation

3. **Create Issue:**
   - Include error messages
   - Steps to reproduce
   - Environment details
   - Logs (sanitized)

4. **Ask Team:**
   - Slack/Discord
   - Code review
   - Pair programming

