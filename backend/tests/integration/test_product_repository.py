"""
Integration tests for Product Repository
"""

import pytest
from decimal import Decimal
from datetime import datetime

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')))

from src.products.infrastructure.database.repositories.sqlite_product_repository import SQLiteProductRepository
from src.products.domain.entities.product import Product
from src.products.domain.value_objects.price import Price
from src.products.domain.value_objects.stock import Stock
from src.products.domain.value_objects.category import ProductCategory


@pytest.mark.integration
class TestSQLiteProductRepository:
    """Integration tests for SQLiteProductRepository"""
    
    def test_save_and_find_by_id(self, temp_db, monkeypatch):
        """Test saving and finding a product by ID"""
        # Mock get_connection to use temp_db - patch both the module and the imported reference
        import src.shared.database as db_module
        import src.products.infrastructure.database.repositories.sqlite_product_repository as repo_module
        import sqlite3
        
        def mock_get_connection():
            conn = sqlite3.connect(temp_db)
            cursor = conn.cursor()
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS products (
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
            conn.commit()
            return conn
        
        monkeypatch.setattr(db_module, "get_connection", mock_get_connection)
        monkeypatch.setattr(repo_module, "get_connection", mock_get_connection)
        
        repository = SQLiteProductRepository(temp_db)
        
        product = Product(
            id=None,
            name="Test Product",
            price=Price(Decimal("99.99")),
            stock=Stock(10),
            category=ProductCategory.ELECTRONICS,
            description="Test description",
        )
        
        saved_product = repository.save(product)
        assert saved_product.id is not None
        
        found_product = repository.find_by_id(saved_product.id)
        assert found_product is not None
        assert found_product.id == saved_product.id
        assert found_product.name == "Test Product"
        assert found_product.price.value == Decimal("99.99")
    
    def test_find_all(self, temp_db, monkeypatch):
        """Test finding all products"""
        # Mock get_connection in both the database module and the repository module
        import src.shared.database as db_module
        import src.products.infrastructure.database.repositories.sqlite_product_repository as repo_module
        import sqlite3
        
        def mock_get_connection():
            conn = sqlite3.connect(temp_db)
            cursor = conn.cursor()
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS products (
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
            conn.commit()
            return conn
        
        monkeypatch.setattr(db_module, "get_connection", mock_get_connection)
        monkeypatch.setattr(repo_module, "get_connection", mock_get_connection)
        
        repository = SQLiteProductRepository(temp_db)
        
        # Create multiple products
        product1 = Product(
            id=None,
            name="Product 1",
            price=Price(Decimal("99.99")),
            stock=Stock(10),
            category=ProductCategory.ELECTRONICS,
        )
        product2 = Product(
            id=None,
            name="Product 2",
            price=Price(Decimal("149.99")),
            stock=Stock(5),
            category=ProductCategory.HOME,
        )
        
        repository.save(product1)
        repository.save(product2)
        
        products = repository.find_all()
        assert len(products) == 2
    
    def test_find_all_with_filters(self, temp_db, monkeypatch):
        """Test finding products with filters"""
        # Mock get_connection in both modules
        import src.shared.database as db_module
        import src.products.infrastructure.database.repositories.sqlite_product_repository as repo_module
        import sqlite3
        
        def mock_get_connection():
            conn = sqlite3.connect(temp_db)
            cursor = conn.cursor()
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS products (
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
            conn.commit()
            return conn
        
        monkeypatch.setattr(db_module, "get_connection", mock_get_connection)
        monkeypatch.setattr(repo_module, "get_connection", mock_get_connection)
        
        repository = SQLiteProductRepository(temp_db)
        
        # Create products with different categories
        product1 = Product(
            id=None,
            name="Electronics Product",
            price=Price(Decimal("99.99")),
            stock=Stock(10),
            category=ProductCategory.ELECTRONICS,
        )
        product2 = Product(
            id=None,
            name="Home Product",
            price=Price(Decimal("149.99")),
            stock=Stock(5),
            category=ProductCategory.HOME,
        )
        
        repository.save(product1)
        repository.save(product2)
        
        # Filter by category
        electronics = repository.find_all(category="Electronics")
        assert len(electronics) == 1
        assert electronics[0].category == ProductCategory.ELECTRONICS
        
        # Filter by price range
        cheap_products = repository.find_all(min_price=50.0, max_price=100.0)
        assert len(cheap_products) == 1
        assert cheap_products[0].price.value == Decimal("99.99")
    
    def test_update_product(self, temp_db, monkeypatch):
        """Test updating a product"""
        # Mock get_connection in both modules
        import src.shared.database as db_module
        import src.products.infrastructure.database.repositories.sqlite_product_repository as repo_module
        import sqlite3
        
        def mock_get_connection():
            conn = sqlite3.connect(temp_db)
            cursor = conn.cursor()
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS products (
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
            conn.commit()
            return conn
        
        monkeypatch.setattr(db_module, "get_connection", mock_get_connection)
        monkeypatch.setattr(repo_module, "get_connection", mock_get_connection)
        
        repository = SQLiteProductRepository(temp_db)
        
        product = Product(
            id=None,
            name="Original Name",
            price=Price(Decimal("99.99")),
            stock=Stock(10),
            category=ProductCategory.ELECTRONICS,
        )
        
        saved_product = repository.save(product)
        
        # Update product
        updated_product = saved_product.update_price(Price(Decimal("149.99")))
        updated_product = updated_product.increase_stock(5)
        
        saved_updated = repository.save(updated_product)
        
        assert saved_updated.price.value == Decimal("149.99")
        assert saved_updated.stock.value == 15
    
    def test_delete_product(self, temp_db, monkeypatch):
        """Test soft deleting a product"""
        # Mock get_connection in both modules
        import src.shared.database as db_module
        import src.products.infrastructure.database.repositories.sqlite_product_repository as repo_module
        import sqlite3
        
        def mock_get_connection():
            conn = sqlite3.connect(temp_db)
            cursor = conn.cursor()
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS products (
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
            conn.commit()
            return conn
        
        monkeypatch.setattr(db_module, "get_connection", mock_get_connection)
        monkeypatch.setattr(repo_module, "get_connection", mock_get_connection)
        
        repository = SQLiteProductRepository(temp_db)
        
        product = Product(
            id=None,
            name="To Delete",
            price=Price(Decimal("99.99")),
            stock=Stock(10),
            category=ProductCategory.ELECTRONICS,
        )
        
        saved_product = repository.save(product)
        product_id = saved_product.id
        
        # Delete (soft delete)
        deleted = repository.delete(product_id)
        assert deleted is True
        
        # Product should not appear in active list
        active_products = repository.find_all(is_active=True)
        product_ids = [p.id for p in active_products]
        assert product_id not in product_ids
    
    def test_count(self, temp_db, monkeypatch):
        """Test counting products"""
        # Mock get_connection in both modules
        import src.shared.database as db_module
        import src.products.infrastructure.database.repositories.sqlite_product_repository as repo_module
        import sqlite3
        
        def mock_get_connection():
            conn = sqlite3.connect(temp_db)
            cursor = conn.cursor()
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS products (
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
            conn.commit()
            return conn
        
        monkeypatch.setattr(db_module, "get_connection", mock_get_connection)
        monkeypatch.setattr(repo_module, "get_connection", mock_get_connection)
        
        repository = SQLiteProductRepository(temp_db)
        
        # Create products
        for i in range(3):
            product = Product(
                id=None,
                name=f"Product {i}",
                price=Price(Decimal("99.99")),
                stock=Stock(10),
                category=ProductCategory.ELECTRONICS,
            )
            repository.save(product)
        
        count = repository.count()
        assert count == 3

