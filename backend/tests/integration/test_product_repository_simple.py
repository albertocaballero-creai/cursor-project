"""
Simplified Integration tests for Product Repository
"""

import pytest
import sqlite3
from decimal import Decimal

from src.products.infrastructure.database.repositories.sqlite_product_repository import SQLiteProductRepository
from src.products.domain.entities.product import Product
from src.products.domain.value_objects.price import Price
from src.products.domain.value_objects.stock import Stock
from src.products.domain.value_objects.category import ProductCategory


@pytest.mark.integration
class TestSQLiteProductRepositorySimple:
    """Simplified integration tests for SQLiteProductRepository"""
    
    def test_save_and_find_by_id(self, temp_db, monkeypatch):
        """Test saving and finding a product by ID"""
        import src.shared.database as db_module
        
        def mock_get_connection():
            return sqlite3.connect(temp_db)
        
        monkeypatch.setattr(db_module, "get_connection", mock_get_connection)
        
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

