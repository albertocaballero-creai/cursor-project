# Performance Tuning Guide

## Overview

Esta guía cubre optimizaciones de performance para el e-commerce.

## Backend Performance

### Database Optimization

**Indexes:**
```sql
-- Add indexes for frequent queries
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_products_rating ON products(rating);
CREATE INDEX idx_products_active ON products(is_active);
```

**Query Optimization:**
```python
# ✅ Good - Use indexes
products = repository.find_all(
    filters=ProductFilters(category="Electronics")
)

# ❌ Bad - Full table scan
products = [p for p in all_products if p.category == "Electronics"]
```

**Connection Pooling:**
```python
# Use connection pool
from sqlalchemy import create_engine
engine = create_engine(
    DATABASE_URL,
    pool_size=10,
    max_overflow=20
)
```

### Caching

**Redis Caching:**
```python
import redis

redis_client = redis.Redis(host='localhost', port=6379)

def get_product(product_id: int):
    # Check cache first
    cached = redis_client.get(f"product:{product_id}")
    if cached:
        return json.loads(cached)
    
    # Fetch from database
    product = repository.find_by_id(product_id)
    
    # Cache for 1 hour
    redis_client.setex(
        f"product:{product_id}",
        3600,
        json.dumps(product.dict())
    )
    
    return product
```

### Async Operations

**Use async/await:**
```python
@router.get("/products")
async def get_products():
    # Non-blocking database call
    products = await repository.find_all_async()
    return products
```

### Response Compression

**Enable gzip:**
```python
from fastapi.middleware.gzip import GZipMiddleware

app.add_middleware(GZipMiddleware, minimum_size=1000)
```

## Frontend Performance

### Code Splitting

**Lazy loading:**
```typescript
// App.tsx
const AdminDashboard = lazy(() => import('@features/Admin/pages/AdminDashboard'));

<Suspense fallback={<Spin />}>
  <AdminDashboard />
</Suspense>
```

### Image Optimization

**Lazy load images:**
```typescript
<img 
  src={product.image} 
  loading="lazy"
  alt={product.name}
/>
```

**Use WebP format:**
```typescript
const imageUrl = product.image.replace('.jpg', '.webp');
```

### Memoization

**React.memo:**
```typescript
export const ProductCard = React.memo(({ product }: Props) => {
  // Component implementation
});
```

**useMemo:**
```typescript
const filteredProducts = useMemo(() => {
  return products.filter(p => p.category === selectedCategory);
}, [products, selectedCategory]);
```

**useCallback:**
```typescript
const handleAddToCart = useCallback((product: Product) => {
  addToCart(product);
}, [addToCart]);
```

### Virtual Scrolling

**For long lists:**
```typescript
import { FixedSizeList } from 'react-window';

<FixedSizeList
  height={600}
  itemCount={products.length}
  itemSize={200}
  width="100%"
>
  {({ index, style }) => (
    <div style={style}>
      <ProductCard product={products[index]} />
    </div>
  )}
</FixedSizeList>
```

## API Performance

### Pagination

**Always paginate:**
```python
@router.get("/products")
async def get_products(
    page: int = 1,
    limit: int = 20
):
    offset = (page - 1) * limit
    return repository.find_all(limit=limit, offset=offset)
```

### Filtering

**Filter at database level:**
```python
# ✅ Good
products = repository.find_all(
    filters=ProductFilters(
        category="Electronics",
        min_price=100,
        max_price=1000
    )
)

# ❌ Bad
all_products = repository.find_all()
products = [
    p for p in all_products
    if p.category == "Electronics" and 100 <= p.price <= 1000
]
```

### Response Size

**Return only needed fields:**
```python
# ✅ Good
return ProductDTO(
    id=product.id,
    name=product.name,
    price=product.price.value
)

# ❌ Bad
return product.dict()  # Includes all fields
```

## Infrastructure Performance

### ECS Optimization

**Right-sizing tasks:**
```hcl
# terraform
backend_cpu    = 512   # 0.5 vCPU
backend_memory = 1024  # 1 GB
```

**Auto-scaling:**
```hcl
backend_min_capacity = 2
backend_max_capacity = 10
```

### Database Optimization

**Connection pooling:**
```python
# Use connection pool
pool_size = 10
max_overflow = 20
```

**Read replicas (future):**
```python
# Use read replica for queries
read_db = create_engine(READ_REPLICA_URL)
write_db = create_engine(WRITE_DB_URL)
```

### CDN for Static Assets

**CloudFront:**
- Cache static assets
- Reduce latency
- Lower origin load

## Monitoring Performance

### Key Metrics

**Backend:**
- Request rate
- Response time (p50, p95, p99)
- Error rate
- CPU/Memory usage

**Frontend:**
- Page load time
- Time to interactive
- Lighthouse scores
- Bundle size

**Database:**
- Query time
- Connection count
- Cache hit rate
- Slow queries

### CloudWatch Alarms

```hcl
resource "aws_cloudwatch_metric_alarm" "high_cpu" {
  alarm_name          = "high-cpu-utilization"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "CPUUtilization"
  namespace           = "AWS/ECS"
  period              = 300
  statistic           = "Average"
  threshold           = 80
  alarm_description   = "This metric monitors ecs cpu utilization"
}
```

## Performance Testing

### Load Testing

**Using Locust:**
```python
from locust import HttpUser, task

class EcommerceUser(HttpUser):
    @task
    def get_products(self):
        self.client.get("/api/products")
    
    @task(3)
    def get_product(self):
        self.client.get("/api/products/1")
```

**Run:**
```bash
locust -f load_test.py --host=http://localhost:8000
```

### Lighthouse CI

**Automated performance testing:**
```yaml
# .github/workflows/frontend-ci-cd.yml
- name: Lighthouse CI
  uses: treosh/lighthouse-ci-action@v11
  with:
    configPath: './.lighthouserc.json'
```

## Best Practices

1. **Measure first**: Profile before optimizing
2. **Optimize bottlenecks**: Focus on biggest impact
3. **Cache aggressively**: Cache at multiple levels
4. **Minimize round trips**: Batch requests
5. **Use CDN**: For static assets
6. **Monitor continuously**: Set up alerts
7. **Test regularly**: Performance regression tests

## Quick Wins

1. **Add database indexes**
2. **Enable response compression**
3. **Implement caching**
4. **Optimize images**
5. **Code splitting**
6. **Lazy loading**
7. **Connection pooling**

## Resources

- [FastAPI Performance](https://fastapi.tiangolo.com/advanced/performance/)
- [React Performance](https://react.dev/learn/render-and-commit)
- [AWS Performance](https://aws.amazon.com/blogs/architecture/category/performance/)
- [Web.dev Performance](https://web.dev/performance/)

