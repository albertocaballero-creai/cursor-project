# Coding Standards

## Overview

Este documento define los estándares de código para mantener consistencia y calidad en el proyecto.

## General Principles

1. **Readability**: El código debe ser fácil de leer y entender
2. **Consistency**: Seguir convenciones establecidas
3. **Simplicity**: Preferir soluciones simples
4. **Documentation**: Documentar código complejo
5. **Testing**: Escribir tests para código nuevo

## Python (Backend)

### Style Guide

**PEP 8 Compliance:**
- Maximum line length: 100 characters
- Use 4 spaces for indentation
- Use snake_case for functions and variables
- Use PascalCase for classes
- Use UPPER_CASE for constants

**Example:**
```python
# ✅ Good
class ProductRepository:
    def find_by_id(self, product_id: int) -> Optional[Product]:
        """Find product by ID."""
        pass

MAX_RETRIES = 3
api_base_url = "https://api.example.com"

# ❌ Bad
class productRepository:
    def FindById(self, productId: int):
        pass
```

### Type Hints

**Always use type hints:**
```python
# ✅ Good
def calculate_total(items: List[CartItem]) -> Decimal:
    return sum(item.price for item in items)

# ❌ Bad
def calculate_total(items):
    return sum(item.price for item in items)
```

### Docstrings

**Use Google-style docstrings:**
```python
def create_product(product_data: ProductCreateDTO) -> Product:
    """
    Create a new product.
    
    Args:
        product_data: Product creation data
        
    Returns:
        Created product entity
        
    Raises:
        ValueError: If product data is invalid
    """
    pass
```

### Error Handling

**Use specific exceptions:**
```python
# ✅ Good
if not product:
    raise ProductNotFoundError(f"Product {product_id} not found")

# ❌ Bad
if not product:
    raise Exception("Not found")
```

### Clean Architecture

**Follow layer separation:**
```python
# Domain Layer - Pure business logic
class Product:
    def __init__(self, name: str, price: Price):
        self.name = name
        self.price = price

# Application Layer - Use cases
class CreateProductUseCase:
    def execute(self, dto: ProductCreateDTO) -> Product:
        # Business logic here
        pass

# Infrastructure Layer - External concerns
class SQLiteProductRepository:
    def save(self, product: Product) -> Product:
        # Database operations
        pass
```

## TypeScript (Frontend)

### Style Guide

**Follow Airbnb TypeScript Style Guide:**
- Use 2 spaces for indentation
- Use camelCase for variables and functions
- Use PascalCase for components and types
- Use UPPER_CASE for constants

**Example:**
```typescript
// ✅ Good
interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const MAX_DESCRIPTION_LENGTH = 100;
  // ...
};

// ❌ Bad
interface productCardProps {
  Product: Product;
}

function productCard(props: productCardProps) {
  // ...
}
```

### Type Safety

**Always use types:**
```typescript
// ✅ Good
function calculateTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}

// ❌ Bad
function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}
```

### Component Structure

**Follow consistent component structure:**
```typescript
// ✅ Good
import React, { useState, useCallback } from 'react';
import { Button } from 'antd';

interface ComponentProps {
  title: string;
}

export const Component: React.FC<ComponentProps> = ({ title }) => {
  const [count, setCount] = useState(0);

  const handleClick = useCallback(() => {
    setCount(prev => prev + 1);
  }, []);

  return (
    <div>
      <h1>{title}</h1>
      <Button onClick={handleClick}>Count: {count}</Button>
    </div>
  );
};
```

### File Organization

**Organize by feature:**
```
features/
  Products/
    components/
      ProductCard.tsx
      ProductList.tsx
    hooks/
      useProducts.ts
    types/
      product.types.ts
    index.ts
```

## Naming Conventions

### Files and Directories

- **Python**: `snake_case.py`
- **TypeScript**: `PascalCase.tsx` for components, `camelCase.ts` for utilities
- **Directories**: `kebab-case` or `snake_case`

### Variables and Functions

- **Python**: `snake_case`
- **TypeScript**: `camelCase`

### Classes and Types

- **Python**: `PascalCase`
- **TypeScript**: `PascalCase`

### Constants

- **Both**: `UPPER_SNAKE_CASE`

## Comments

### When to Comment

1. **Complex logic**: Explain why, not what
2. **Business rules**: Document domain logic
3. **TODOs**: Mark incomplete work
4. **Hacks**: Document workarounds

### Comment Style

```python
# ✅ Good - Explains why
# Use batch insert for performance with large datasets
products = repository.batch_insert(product_list)

# ❌ Bad - States the obvious
# Insert products into database
products = repository.insert(products)
```

## Code Organization

### Import Order

**Python:**
```python
# 1. Standard library
import os
from typing import List, Optional

# 2. Third-party
from fastapi import FastAPI
from pydantic import BaseModel

# 3. Local
from src.products.domain.entities import Product
from src.products.application.use_cases import CreateProductUseCase
```

**TypeScript:**
```typescript
// 1. React
import React, { useState } from 'react';

// 2. Third-party
import { Button } from 'antd';
import axios from 'axios';

// 3. Local
import { ProductCard } from '@features/Products';
import { useCart } from '@features/Cart';
```

## Testing Standards

### Test Naming

```python
# ✅ Good
def test_create_product_with_valid_data_should_succeed():
    pass

def test_create_product_with_invalid_price_should_raise_error():
    pass

# ❌ Bad
def test1():
    pass

def test_product():
    pass
```

### Test Structure

```python
def test_create_product():
    # Arrange
    product_data = ProductCreateDTO(
        name="Test Product",
        price=Decimal("99.99"),
        stock=10,
        category="Electronics"
    )
    
    # Act
    product = use_case.execute(product_data)
    
    # Assert
    assert product.id is not None
    assert product.name == "Test Product"
```

## Git Commit Messages

**Follow Conventional Commits:**

```
feat: add product search functionality
fix: resolve authentication token refresh issue
docs: update API documentation
refactor: reorganize product repository
test: add integration tests for cart
chore: update dependencies
```

## Code Review Checklist

- [ ] Code follows style guide
- [ ] Tests written and passing
- [ ] Documentation updated
- [ ] No hardcoded values
- [ ] Error handling implemented
- [ ] Security considerations addressed
- [ ] Performance optimized
- [ ] No commented-out code
- [ ] No console.logs (use proper logging)

## Tools

### Linters

**Backend:**
- `pylint` or `flake8`
- `mypy` for type checking
- `black` for formatting

**Frontend:**
- `eslint` for linting
- `prettier` for formatting
- `typescript` compiler for type checking

### Pre-commit Hooks

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/psf/black
    rev: 23.3.0
    hooks:
      - id: black
  - repo: https://github.com/pre-commit/mirrors-mypy
    rev: v1.3.0
    hooks:
      - id: mypy
```

## Resources

- [PEP 8](https://pep8.org/)
- [Google Python Style Guide](https://google.github.io/styleguide/pyguide.html)
- [Airbnb TypeScript Style Guide](https://github.com/airbnb/javascript)
- [Clean Code](https://www.amazon.com/Clean-Code-Handbook-Software-Craftsmanship/dp/0132350882)

