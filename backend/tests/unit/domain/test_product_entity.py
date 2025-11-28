"""
Unit tests for Product domain entity
"""

import pytest
from decimal import Decimal
from datetime import datetime
from src.products.domain.entities.product import Product
from src.products.domain.value_objects.price import Price
from src.products.domain.value_objects.stock import Stock
from src.products.domain.value_objects.category import ProductCategory


@pytest.mark.unit
class TestProductEntity:
    """Test Product domain entity"""
    
    def test_create_product(self):
        """Test creating a product entity"""
        product = Product(
            id=1,
            name="Test Product",
            price=Price(Decimal("99.99")),
            stock=Stock(10),
            category=ProductCategory.ELECTRONICS,
            description="Test description",
        )
        
        assert product.id == 1
        assert product.name == "Test Product"
        assert product.price.value == Decimal("99.99")
        assert product.stock.value == 10
        assert product.category == ProductCategory.ELECTRONICS
    
    def test_product_validation_empty_name(self):
        """Test product validation with empty name"""
        with pytest.raises(ValueError, match="Product name cannot be empty"):
            Product(
                id=None,
                name="",
                price=Price(Decimal("99.99")),
                stock=Stock(10),
                category=ProductCategory.ELECTRONICS,
            )
    
    def test_product_validation_name_too_long(self):
        """Test product validation with name too long"""
        long_name = "a" * 256
        with pytest.raises(ValueError, match="Product name cannot exceed 255 characters"):
            Product(
                id=None,
                name=long_name,
                price=Price(Decimal("99.99")),
                stock=Stock(10),
                category=ProductCategory.ELECTRONICS,
            )
    
    def test_is_available(self):
        """Test is_available method"""
        product = Product(
            id=1,
            name="Test Product",
            price=Price(Decimal("99.99")),
            stock=Stock(10),
            category=ProductCategory.ELECTRONICS,
            is_active=True,
        )
        
        assert product.is_available() is True
        
        # Inactive product
        inactive_product = Product(
            id=2,
            name="Inactive Product",
            price=Price(Decimal("99.99")),
            stock=Stock(10),
            category=ProductCategory.ELECTRONICS,
            is_active=False,
        )
        assert inactive_product.is_available() is False
        
        # Out of stock
        out_of_stock = Product(
            id=3,
            name="Out of Stock",
            price=Price(Decimal("99.99")),
            stock=Stock(0),
            category=ProductCategory.ELECTRONICS,
            is_active=True,
        )
        assert out_of_stock.is_available() is False
    
    def test_reduce_stock(self):
        """Test reduce_stock method"""
        product = Product(
            id=1,
            name="Test Product",
            price=Price(Decimal("99.99")),
            stock=Stock(10),
            category=ProductCategory.ELECTRONICS,
        )
        
        updated_product = product.reduce_stock(5)
        
        assert updated_product.stock.value == 5
        assert updated_product.id == product.id
        assert updated_product.name == product.name
    
    def test_reduce_stock_insufficient(self):
        """Test reduce_stock with insufficient stock"""
        product = Product(
            id=1,
            name="Test Product",
            price=Price(Decimal("99.99")),
            stock=Stock(5),
            category=ProductCategory.ELECTRONICS,
        )
        
        with pytest.raises(ValueError, match="Insufficient stock"):
            product.reduce_stock(10)
    
    def test_increase_stock(self):
        """Test increase_stock method"""
        product = Product(
            id=1,
            name="Test Product",
            price=Price(Decimal("99.99")),
            stock=Stock(10),
            category=ProductCategory.ELECTRONICS,
        )
        
        updated_product = product.increase_stock(5)
        
        assert updated_product.stock.value == 15
    
    def test_update_price(self):
        """Test update_price method"""
        product = Product(
            id=1,
            name="Test Product",
            price=Price(Decimal("99.99")),
            stock=Stock(10),
            category=ProductCategory.ELECTRONICS,
        )
        
        new_price = Price(Decimal("149.99"))
        updated_product = product.update_price(new_price)
        
        assert updated_product.price.value == Decimal("149.99")
        assert updated_product.id == product.id
    
    def test_activate_deactivate(self):
        """Test activate and deactivate methods"""
        product = Product(
            id=1,
            name="Test Product",
            price=Price(Decimal("99.99")),
            stock=Stock(10),
            category=ProductCategory.ELECTRONICS,
            is_active=False,
        )
        
        activated = product.activate()
        assert activated.is_active is True
        
        deactivated = activated.deactivate()
        assert deactivated.is_active is False
    
    def test_calculate_total_value(self):
        """Test calculate_total_value method"""
        product = Product(
            id=1,
            name="Test Product",
            price=Price(Decimal("99.99")),
            stock=Stock(10),
            category=ProductCategory.ELECTRONICS,
        )
        
        total_value = product.calculate_total_value()
        assert total_value.value == Decimal("999.90")

