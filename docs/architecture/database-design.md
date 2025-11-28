# Database Design

## Overview

El sistema utiliza **PostgreSQL** en producción y **SQLite** en desarrollo. El diseño sigue principios de normalización y está optimizado para performance.

## Schema Overview

### Products Table

```sql
CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    rating REAL DEFAULT 0.0,
    is_active BOOLEAN DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Índices:**
- `PRIMARY KEY (id)`
- `INDEX idx_category (category)`
- `INDEX idx_price (price)`
- `INDEX idx_rating (rating)`
- `INDEX idx_is_active (is_active)`

### Users Table

```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    is_active BOOLEAN DEFAULT 1,
    is_admin BOOLEAN DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Índices:**
- `PRIMARY KEY (id)`
- `UNIQUE INDEX idx_email (email)`
- `INDEX idx_is_active (is_active)`

## Relaciones

### Current State

Actualmente el sistema tiene:
- **Products**: Tabla independiente
- **Users**: Tabla independiente

### Future Relations

```
users
  ├── orders (1:N)
  │     ├── order_items (1:N)
  │     │     └── products (N:1)
  │     └── payments (1:N)
  ├── cart_items (1:N)
  │     └── products (N:1)
  └── wishlist_items (1:N)
        └── products (N:1)
```

## Value Objects

### Price

```python
class Price:
    value: Decimal
    currency: str = "USD"
    
    def __init__(self, value: Decimal):
        if value < 0:
            raise ValueError("Price cannot be negative")
        self.value = value
```

### Stock

```python
class Stock:
    value: int
    
    def __init__(self, value: int):
        if value < 0:
            raise ValueError("Stock cannot be negative")
        self.value = value
```

### Email

```python
class Email:
    value: str
    
    def __init__(self, value: str):
        if not self._is_valid(value):
            raise ValueError("Invalid email")
        self.value = value
```

## Migrations

### Migration: Add Rating Column

```python
# backend/src/products/infrastructure/database/migrations/add_rating_column.py

def add_rating_column():
    cursor.execute("""
        ALTER TABLE products 
        ADD COLUMN rating REAL DEFAULT 0.0
    """)
```

## Database Access Patterns

### Repository Pattern

```python
class ProductRepository(ABC):
    @abstractmethod
    def find_all(self, filters: ProductFilters) -> List[Product]:
        pass
    
    @abstractmethod
    def find_by_id(self, product_id: int) -> Optional[Product]:
        pass
    
    @abstractmethod
    def save(self, product: Product) -> Product:
        pass
```

### Query Optimization

1. **Indexing**: Índices en campos de búsqueda frecuente
2. **Pagination**: LIMIT/OFFSET para grandes datasets
3. **Filtering**: Filtros aplicados en la base de datos
4. **Connection Pooling**: Reutilización de conexiones

## Backup Strategy

### Automated Backups

- **Frequency**: Diario
- **Retention**: 7 días
- **Window**: 03:00-04:00 UTC
- **Encryption**: Habilitada

### Manual Backups

```bash
# PostgreSQL
pg_dump -h <host> -U <user> -d ecommerce > backup.sql

# SQLite
cp ecommerce.db backup_$(date +%Y%m%d).db
```

## Performance Considerations

### Query Optimization

1. **Use indexes**: Para búsquedas frecuentes
2. **Avoid N+1 queries**: Usar JOINs cuando sea posible
3. **Limit results**: Siempre usar paginación
4. **Connection pooling**: Reutilizar conexiones

### Monitoring

- **Slow queries**: Monitorear queries > 1 segundo
- **Connection count**: Monitorear conexiones activas
- **Table size**: Monitorear crecimiento de tablas

## Security

### Data Protection

1. **Encryption at rest**: RDS con encriptación habilitada
2. **Encryption in transit**: SSL/TLS para conexiones
3. **Access control**: Security groups restrictivos
4. **Password hashing**: bcrypt con salt

### Best Practices

- **Parameterized queries**: Prevenir SQL injection
- **Least privilege**: Usuarios con permisos mínimos
- **Audit logging**: Log de operaciones sensibles
- **Regular updates**: Mantener PostgreSQL actualizado

