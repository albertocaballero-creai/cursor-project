"""
Pytest configuration and shared fixtures
"""

import pytest
import os
import tempfile
import sqlite3
from typing import Generator
from decimal import Decimal
from datetime import datetime

from src.products.domain.entities.product import Product
from src.products.domain.value_objects.price import Price
from src.products.domain.value_objects.stock import Stock
from src.products.domain.value_objects.category import ProductCategory
from src.users.domain.entities.user import User
from src.users.domain.value_objects.email import Email
from src.users.domain.value_objects.password import Password


@pytest.fixture
def temp_db() -> Generator[str, None, None]:
    """
    Create a temporary database for testing.
    
    Yields:
        Path to temporary database file
    """
    # Create temporary file
    fd, path = tempfile.mkstemp(suffix='.db')
    os.close(fd)
    
    # Initialize database
    conn = sqlite3.connect(path)
    cursor = conn.cursor()
    
    # Create products table
    cursor.execute('''
    CREATE TABLE products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        stock INTEGER NOT NULL DEFAULT 0,
        category TEXT,
        description TEXT,
        is_active INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')
    
    # Create users table
    cursor.execute('''
    CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        is_active INTEGER DEFAULT 1,
        is_verified INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')
    
    conn.commit()
    conn.close()
    
    yield path
    
    # Cleanup
    if os.path.exists(path):
        os.remove(path)


@pytest.fixture
def sample_product() -> Product:
    """Create a sample product entity for testing"""
    return Product(
        id=1,
        name="Test Product",
        price=Price(Decimal("99.99")),
        stock=Stock(10),
        category=ProductCategory.ELECTRONICS,
        description="Test product description",
        is_active=True,
        created_at=datetime(2024, 1, 1),
        updated_at=datetime(2024, 1, 1),
    )


@pytest.fixture
def sample_user() -> User:
    """Create a sample user entity for testing"""
    return User(
        id=1,
        email=Email("test@example.com"),
        password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),  # Mock hash
        first_name="Test",
        last_name="User",
        is_active=True,
        is_verified=True,
        created_at=datetime(2024, 1, 1),
        updated_at=datetime(2024, 1, 1),
    )


@pytest.fixture
def sample_products() -> list[Product]:
    """Create multiple sample products for testing"""
    return [
        Product(
            id=1,
            name="Product 1",
            price=Price(Decimal("99.99")),
            stock=Stock(10),
            category=ProductCategory.ELECTRONICS,
            description="Description 1",
            is_active=True,
        ),
        Product(
            id=2,
            name="Product 2",
            price=Price(Decimal("149.99")),
            stock=Stock(5),
            category=ProductCategory.HOME,
            description="Description 2",
            is_active=True,
        ),
        Product(
            id=3,
            name="Product 3",
            price=Price(Decimal("79.99")),
            stock=Stock(0),
            category=ProductCategory.ELECTRONICS,
            description="Description 3",
            is_active=False,
        ),
    ]

