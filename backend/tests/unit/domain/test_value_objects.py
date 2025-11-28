"""
Unit tests for Value Objects
"""

import pytest
from decimal import Decimal

from src.products.domain.value_objects.price import Price
from src.products.domain.value_objects.stock import Stock
from src.products.domain.value_objects.category import ProductCategory
from src.users.domain.value_objects.email import Email
from src.users.domain.value_objects.password import Password


@pytest.mark.unit
class TestPrice:
    """Test Price value object"""
    
    def test_create_price(self):
        """Test creating a price"""
        price = Price(Decimal("99.99"))
        assert price.value == Decimal("99.99")
        assert price.currency == "USD"
    
    def test_create_price_from_float(self):
        """Test creating price from float"""
        price = Price(99.99)
        assert price.value == Decimal("99.99")
    
    def test_price_negative_raises_error(self):
        """Test that negative price raises error"""
        with pytest.raises(ValueError, match="Price cannot be negative"):
            Price(-10)
    
    def test_price_add(self):
        """Test adding two prices"""
        price1 = Price(Decimal("50.00"))
        price2 = Price(Decimal("49.99"))
        result = price1.add(price2)
        
        assert result.value == Decimal("99.99")
    
    def test_price_multiply(self):
        """Test multiplying price"""
        price = Price(Decimal("100.00"))
        result = price.multiply(Decimal("0.9"))
        
        assert result.value == Decimal("90.00")
    
    def test_price_apply_discount(self):
        """Test applying discount"""
        price = Price(Decimal("100.00"))
        discounted = price.apply_discount(10)  # 10% discount
        
        assert discounted.value == Decimal("90.00")


@pytest.mark.unit
class TestStock:
    """Test Stock value object"""
    
    def test_create_stock(self):
        """Test creating stock"""
        stock = Stock(10)
        assert stock.value == 10
    
    def test_stock_negative_raises_error(self):
        """Test that negative stock raises error"""
        with pytest.raises(ValueError, match="Stock cannot be negative"):
            Stock(-1)
    
    def test_stock_is_available(self):
        """Test is_available method"""
        stock = Stock(10)
        assert stock.is_available() is True
        
        stock_zero = Stock(0)
        assert stock_zero.is_available() is False
    
    def test_stock_reduce(self):
        """Test reducing stock"""
        stock = Stock(10)
        reduced = stock.reduce(5)
        
        assert reduced.value == 5
    
    def test_stock_reduce_insufficient(self):
        """Test reducing stock with insufficient quantity"""
        stock = Stock(5)
        with pytest.raises(ValueError, match="Insufficient stock"):
            stock.reduce(10)


@pytest.mark.unit
class TestProductCategory:
    """Test ProductCategory enum"""
    
    def test_category_from_string(self):
        """Test creating category from string"""
        category = ProductCategory.from_string("Electronics")
        assert category == ProductCategory.ELECTRONICS
    
    def test_category_invalid_raises_error(self):
        """Test invalid category raises error"""
        with pytest.raises(ValueError):
            ProductCategory.from_string("InvalidCategory")


@pytest.mark.unit
class TestEmail:
    """Test Email value object"""
    
    def test_create_email(self):
        """Test creating email"""
        email = Email("test@example.com")
        assert email.value == "test@example.com"
        assert email.domain == "example.com"
        assert email.local_part == "test"
    
    def test_email_invalid_format(self):
        """Test invalid email format"""
        with pytest.raises(ValueError, match="Invalid email format"):
            Email("invalid-email")
    
    def test_email_normalized_to_lowercase(self):
        """Test email is normalized to lowercase"""
        email = Email("TEST@EXAMPLE.COM")
        assert email.value == "test@example.com"


@pytest.mark.unit
class TestPassword:
    """Test Password value object"""
    
    def test_create_password(self):
        """Test creating password with hash"""
        hashed = "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"
        password = Password(hashed)
        assert password.hashed_value == hashed
    
    def test_password_invalid_hash(self):
        """Test invalid hash format"""
        with pytest.raises(ValueError, match="Invalid password hash format"):
            Password("invalid_hash")

