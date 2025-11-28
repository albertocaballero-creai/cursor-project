# Testing Guide

## Overview

El proyecto utiliza una estrategia de testing en múltiples niveles para asegurar calidad y confiabilidad.

## Testing Pyramid

```
        /\
       /E2E\          ← Few, high-level tests
      /------\
     /Integration\    ← Some, medium-level tests
    /------------\
   /    Unit      \   ← Many, low-level tests
  /----------------\
```

## Unit Tests

### Backend Unit Tests

**Location**: `backend/tests/unit/`

**Structure:**
```
tests/unit/
├── domain/              # Domain entity tests
├── application/         # Use case tests
└── infrastructure/      # Repository tests
```

**Example:**
```python
import pytest
from src.products.domain.entities import Product
from src.products.domain.value_objects import Price, Stock

def test_product_creation_with_valid_data():
    # Arrange
    price = Price(Decimal("99.99"))
    stock = Stock(10)
    
    # Act
    product = Product(
        id=1,
        name="Test Product",
        price=price,
        stock=stock,
        category="Electronics"
    )
    
    # Assert
    assert product.name == "Test Product"
    assert product.price.value == Decimal("99.99")
    assert product.stock.value == 10
```

### Frontend Unit Tests

**Location**: `frontend/src/__tests__/` (to be created)

**Example:**
```typescript
import { render, screen } from '@testing-library/react';
import { ProductCard } from './ProductCard';

describe('ProductCard', () => {
  it('renders product information', () => {
    const product = {
      id: 1,
      name: 'Test Product',
      price: 99.99
    };
    
    render(<ProductCard product={product} />);
    
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('$99.99')).toBeInTheDocument();
  });
});
```

## Integration Tests

### Backend Integration Tests

**Location**: `backend/tests/integration/`

**Purpose**: Test interactions between layers

**Example:**
```python
def test_product_repository_save_and_retrieve():
    # Arrange
    repository = SQLiteProductRepository()
    product = Product(
        name="Integration Test Product",
        price=Price(Decimal("49.99")),
        stock=Stock(5),
        category="Test"
    )
    
    # Act
    saved_product = repository.save(product)
    retrieved_product = repository.find_by_id(saved_product.id)
    
    # Assert
    assert retrieved_product is not None
    assert retrieved_product.name == "Integration Test Product"
```

## E2E Tests

### Backend E2E Tests

**Location**: `backend/tests/e2e/`

**Purpose**: Test complete API workflows

**Example:**
```python
def test_create_and_get_product_e2e():
    # Register user
    response = client.post("/api/auth/register", json={
        "email": "test@example.com",
        "password": "password123",
        "first_name": "Test",
        "last_name": "User"
    })
    assert response.status_code == 201
    token = response.json()["access_token"]
    
    # Create product
    headers = {"Authorization": f"Bearer {token}"}
    response = client.post("/api/products", json={
        "name": "E2E Test Product",
        "price": 99.99,
        "stock": 10,
        "category": "Test"
    }, headers=headers)
    assert response.status_code == 201
    
    # Get product
    product_id = response.json()["id"]
    response = client.get(f"/api/products/{product_id}")
    assert response.status_code == 200
    assert response.json()["name"] == "E2E Test Product"
```

## Running Tests

### Backend

```bash
cd backend

# Run all tests
pytest

# Run with coverage
pytest --cov=src --cov-report=html

# Run specific category
pytest -m unit
pytest -m integration
pytest -m e2e

# Run specific file
pytest tests/unit/test_products.py

# Run with verbose output
pytest -v

# Run with output
pytest -s
```

### Frontend

```bash
cd frontend

# Run linter
pnpm lint

# Run tests (if configured)
pnpm test

# Run tests in watch mode
pnpm test:watch
```

## Test Coverage

### Target Coverage

- **Unit Tests**: > 90%
- **Integration Tests**: > 70%
- **E2E Tests**: Critical paths only

### Coverage Reports

```bash
# Generate HTML report
pytest --cov=src --cov-report=html

# View report
open htmlcov/index.html
```

## Test Data Management

### Fixtures

**Location**: `backend/tests/fixtures/`

```python
@pytest.fixture
def sample_product():
    return Product(
        id=1,
        name="Test Product",
        price=Price(Decimal("99.99")),
        stock=Stock(10),
        category="Electronics"
    )

@pytest.fixture
def sample_user():
    return User(
        id=1,
        email=Email("test@example.com"),
        password_hash="hashed_password"
    )
```

### Database Setup

```python
@pytest.fixture(scope="function")
def db_session():
    # Setup test database
    conn = sqlite3.connect(":memory:")
    init_test_db(conn)
    yield conn
    conn.close()
```

## Best Practices

### 1. Test Naming

```python
# ✅ Good
def test_create_product_with_valid_data_should_succeed():
    pass

def test_create_product_with_negative_price_should_raise_error():
    pass

# ❌ Bad
def test1():
    pass

def test_product():
    pass
```

### 2. Arrange-Act-Assert

```python
def test_example():
    # Arrange - Setup test data
    product_data = ProductCreateDTO(...)
    
    # Act - Execute action
    result = use_case.execute(product_data)
    
    # Assert - Verify result
    assert result.id is not None
```

### 3. Test Isolation

- Each test should be independent
- Clean up after tests
- Don't rely on test execution order

### 4. Mock External Dependencies

```python
@patch('src.products.infrastructure.services.email_service.send_email')
def test_send_notification(mock_send):
    # Test without actually sending email
    mock_send.return_value = True
    # ...
```

## CI/CD Integration

Tests run automatically in GitHub Actions:

- **On PR**: All tests must pass
- **On Push**: Coverage must meet threshold (85%)
- **On Merge**: Full test suite + security scans

## Debugging Tests

### VS Code

```json
{
  "python.testing.pytestEnabled": true,
  "python.testing.unittestEnabled": false
}
```

### PyCharm

- Right-click test file → Run
- Use debugger to step through tests

## Common Issues

### Tests Failing Intermittently

- Check for race conditions
- Verify test isolation
- Check for shared state

### Slow Tests

- Use fixtures efficiently
- Mock external calls
- Use in-memory database for unit tests

### Coverage Not Increasing

- Check if code is actually executed
- Verify test assertions
- Review uncovered lines

## Resources

- [pytest Documentation](https://docs.pytest.org/)
- [Testing Library](https://testing-library.com/)
- [Test-Driven Development](https://en.wikipedia.org/wiki/Test-driven_development)

