# Debugging Guide

## Overview

Esta guía cubre técnicas y herramientas para debugging efectivo en el proyecto.

## Backend Debugging

### Python Debugger (pdb)

**Set breakpoint:**
```python
import pdb; pdb.set_trace()

# Or use breakpoint() in Python 3.7+
breakpoint()
```

**Common commands:**
- `n` - Next line
- `s` - Step into
- `c` - Continue
- `l` - List code
- `p variable` - Print variable
- `pp variable` - Pretty print
- `q` - Quit

### VS Code Debugging

**`.vscode/launch.json`:**
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Python: FastAPI",
      "type": "python",
      "request": "launch",
      "program": "${workspaceFolder}/backend/main.py",
      "console": "integratedTerminal",
      "env": {
        "PYTHONPATH": "${workspaceFolder}/backend"
      }
    }
  ]
}
```

### Logging

**Structured logging:**
```python
import logging

logger = logging.getLogger(__name__)

def create_product(product_data):
    logger.info("Creating product", extra={
        "product_name": product_data.name,
        "category": product_data.category
    })
    
    try:
        # ...
    except Exception as e:
        logger.error("Failed to create product", exc_info=True)
        raise
```

**Log levels:**
- `DEBUG`: Detailed information
- `INFO`: General information
- `WARNING`: Warning messages
- `ERROR`: Error messages
- `CRITICAL`: Critical errors

### Database Debugging

**Enable SQL logging:**
```python
import logging

logging.basicConfig()
logging.getLogger('sqlalchemy.engine').setLevel(logging.INFO)
```

**Query debugging:**
```python
# Print query
print(query)

# Explain query (PostgreSQL)
cursor.execute("EXPLAIN ANALYZE " + query)
print(cursor.fetchall())
```

## Frontend Debugging

### React DevTools

1. Install browser extension
2. Open DevTools → React tab
3. Inspect component tree
4. View props and state

### Browser DevTools

**Console:**
```javascript
// Log state
console.log('State:', state);

// Log with context
console.log('Product:', product, { category, price });

// Group logs
console.group('API Call');
console.log('Request:', request);
console.log('Response:', response);
console.groupEnd();
```

**Network Tab:**
- Monitor API calls
- Check request/response
- Verify headers
- Check timing

**Application Tab:**
- View localStorage
- Check cookies
- Inspect service workers

### React Query DevTools

```typescript
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

function App() {
  return (
    <>
      <AppContent />
      <ReactQueryDevtools initialIsOpen={false} />
    </>
  );
}
```

### Source Maps

**Enable in production:**
```typescript
// vite.config.ts
export default {
  build: {
    sourcemap: true
  }
}
```

## Docker Debugging

### Container Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend

# Last 100 lines
docker-compose logs --tail=100 backend
```

### Exec into Container

```bash
# Backend
docker-compose exec backend bash

# Run Python shell
docker-compose exec backend python

# Run command
docker-compose exec backend python -c "from src.shared.database import init_db; init_db()"
```

### Inspect Container

```bash
# Container info
docker inspect <container-id>

# Network
docker network inspect <network>

# Volume
docker volume inspect <volume>
```

## AWS Debugging

### ECS Debugging

**View task logs:**
```bash
aws logs tail /ecs/ecommerce-backend-prod --follow
```

**Exec into task:**
```bash
aws ecs execute-command \
  --cluster ecommerce-cluster \
  --task <task-id> \
  --container backend \
  --interactive \
  --command "/bin/bash"
```

**Describe service:**
```bash
aws ecs describe-services \
  --cluster ecommerce-cluster \
  --services backend-service
```

### CloudWatch Insights

**Query logs:**
```sql
fields @timestamp, @message
| filter @message like /ERROR/
| sort @timestamp desc
| limit 100
```

**Metrics:**
```bash
aws cloudwatch get-metric-statistics \
  --namespace AWS/ECS \
  --metric-name CPUUtilization \
  --dimensions Name=ServiceName,Value=backend-service \
  --start-time 2024-01-01T00:00:00Z \
  --end-time 2024-01-02T00:00:00Z \
  --period 3600 \
  --statistics Average
```

## Performance Debugging

### Profiling

**Python profiling:**
```python
import cProfile
import pstats

profiler = cProfile.Profile()
profiler.enable()

# Your code here
create_product(product_data)

profiler.disable()
stats = pstats.Stats(profiler)
stats.sort_stats('cumulative')
stats.print_stats(10)  # Top 10
```

**React profiling:**
```typescript
import { Profiler } from 'react';

function onRenderCallback(id, phase, actualDuration) {
  console.log('Component:', id);
  console.log('Phase:', phase);
  console.log('Duration:', actualDuration);
}

<Profiler id="ProductList" onRender={onRenderCallback}>
  <ProductList />
</Profiler>
```

### Memory Leaks

**Python:**
```python
import tracemalloc

tracemalloc.start()

# Your code
current, peak = tracemalloc.get_traced_memory()
print(f"Current: {current / 1024 / 1024} MB")
print(f"Peak: {peak / 1024 / 1024} MB")

snapshot = tracemalloc.take_snapshot()
top_stats = snapshot.statistics('lineno')
for stat in top_stats[:10]:
    print(stat)
```

**React:**
- Use React DevTools Profiler
- Check for event listeners not cleaned up
- Verify useEffect cleanup functions

## Common Debugging Scenarios

### API Returns 500

1. Check backend logs
2. Verify database connection
3. Check input validation
4. Review recent changes

### Component Not Rendering

1. Check console for errors
2. Verify props passed correctly
3. Check conditional rendering logic
4. Use React DevTools

### Database Query Slow

1. Enable query logging
2. Check for missing indexes
3. Review query plan
4. Check for N+1 queries

### Authentication Fails

1. Verify token format
2. Check token expiry
3. Verify secret key
4. Check CORS headers

## Debugging Tools

### Backend

- **pdb**: Python debugger
- **ipdb**: Enhanced pdb
- **pytest**: Test debugging
- **logging**: Structured logging

### Frontend

- **React DevTools**: Component inspection
- **Redux DevTools**: State inspection (if used)
- **React Query DevTools**: Query inspection
- **Browser DevTools**: Network, console, etc.

### Infrastructure

- **Docker**: Container debugging
- **CloudWatch**: AWS logs and metrics
- **Terraform**: Infrastructure debugging
- **AWS CLI**: Service inspection

## Best Practices

1. **Reproduce locally first**
2. **Use logging strategically**
3. **Isolate the problem**
4. **Check recent changes**
5. **Use version control**
6. **Document findings**
7. **Fix root cause, not symptoms**

## Resources

- [Python Debugging](https://docs.python.org/3/library/pdb.html)
- [React Debugging](https://react.dev/learn/react-developer-tools)
- [Docker Debugging](https://docs.docker.com/config/containers/logging/)
- [AWS Debugging](https://docs.aws.amazon.com/toolkit-for-vscode/latest/userguide/debugging-lambda.html)

