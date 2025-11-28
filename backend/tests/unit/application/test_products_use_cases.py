"""
Unit tests for Products use cases
"""

import pytest
from unittest.mock import Mock, MagicMock
from decimal import Decimal
from datetime import datetime

from src.products.application.use_cases.get_products import GetProductsUseCase
from src.products.application.use_cases.get_product_by_id import GetProductByIdUseCase
from src.products.application.use_cases.create_product import CreateProductUseCase
from src.products.application.use_cases.update_product import UpdateProductUseCase
from src.products.application.use_cases.delete_product import DeleteProductUseCase
from src.products.application.dto.product_dto import ProductFiltersDTO, CreateProductDTO, UpdateProductDTO
from src.products.domain.entities.product import Product
from src.products.domain.value_objects.price import Price
from src.products.domain.value_objects.stock import Stock
from src.products.domain.value_objects.category import ProductCategory
from src.products.domain.exceptions.product_not_found import ProductNotFoundError


@pytest.mark.unit
class TestGetProductsUseCase:
    """Test GetProductsUseCase"""
    
    def test_execute_success(self, sample_products):
        """Test successful execution"""
        mock_repository = Mock()
        mock_repository.find_all.return_value = sample_products
        mock_repository.count.return_value = 3
        
        filters = ProductFiltersDTO(limit=10, offset=0)
        use_case = GetProductsUseCase(mock_repository)
        
        products, total = use_case.execute(filters)
        
        assert len(products) == 3
        assert total == 3
        mock_repository.find_all.assert_called_once()
        mock_repository.count.assert_called_once()


@pytest.mark.unit
class TestGetProductByIdUseCase:
    """Test GetProductByIdUseCase"""
    
    def test_execute_success(self, sample_product):
        """Test successful execution"""
        mock_repository = Mock()
        mock_repository.find_by_id.return_value = sample_product
        
        use_case = GetProductByIdUseCase(mock_repository)
        result = use_case.execute(1)
        
        assert result.id == 1
        assert result.name == "Test Product"
        mock_repository.find_by_id.assert_called_once_with(1)
    
    def test_execute_not_found(self):
        """Test when product is not found"""
        mock_repository = Mock()
        mock_repository.find_by_id.return_value = None
        
        use_case = GetProductByIdUseCase(mock_repository)
        
        with pytest.raises(ProductNotFoundError):
            use_case.execute(999)
    
    def test_execute_invalid_id(self):
        """Test with invalid ID"""
        mock_repository = Mock()
        use_case = GetProductByIdUseCase(mock_repository)
        
        with pytest.raises(ValueError, match="Product ID must be positive"):
            use_case.execute(0)


@pytest.mark.unit
class TestCreateProductUseCase:
    """Test CreateProductUseCase"""
    
    def test_execute_success(self, sample_product):
        """Test successful product creation"""
        mock_repository = Mock()
        mock_repository.save.return_value = sample_product
        
        dto = CreateProductDTO(
            name="Test Product",
            price=Decimal("99.99"),
            stock=10,
            category="Electronics",
            description="Test description",
        )
        
        use_case = CreateProductUseCase(mock_repository)
        result = use_case.execute(dto)
        
        assert result.id == 1
        assert result.name == "Test Product"
        mock_repository.save.assert_called_once()


@pytest.mark.unit
class TestUpdateProductUseCase:
    """Test UpdateProductUseCase"""
    
    def test_execute_success(self, sample_product):
        """Test successful product update"""
        mock_repository = Mock()
        mock_repository.find_by_id.return_value = sample_product
        
        updated_product = Product(
            id=1,
            name="Updated Product",
            price=Price(Decimal("149.99")),
            stock=Stock(20),
            category=ProductCategory.ELECTRONICS,
            description="Updated description",
        )
        mock_repository.save.return_value = updated_product
        
        dto = UpdateProductDTO(
            price=Decimal("149.99"),
            stock=20,
            description="Updated description",
        )
        
        use_case = UpdateProductUseCase(mock_repository)
        result = use_case.execute(1, dto)
        
        assert result.price.value == Decimal("149.99")
        mock_repository.find_by_id.assert_called_once_with(1)
        mock_repository.save.assert_called_once()
    
    def test_execute_not_found(self):
        """Test when product is not found"""
        mock_repository = Mock()
        mock_repository.find_by_id.return_value = None
        
        dto = UpdateProductDTO(price=Decimal("149.99"))
        use_case = UpdateProductUseCase(mock_repository)
        
        with pytest.raises(ProductNotFoundError):
            use_case.execute(999, dto)


@pytest.mark.unit
class TestDeleteProductUseCase:
    """Test DeleteProductUseCase"""
    
    def test_execute_success(self):
        """Test successful product deletion"""
        mock_repository = Mock()
        mock_repository.exists.return_value = True
        mock_repository.delete.return_value = True
        
        use_case = DeleteProductUseCase(mock_repository)
        result = use_case.execute(1)
        
        assert result is True
        mock_repository.exists.assert_called_once_with(1)
        mock_repository.delete.assert_called_once_with(1)
    
    def test_execute_not_found(self):
        """Test when product is not found"""
        mock_repository = Mock()
        mock_repository.exists.return_value = False
        
        use_case = DeleteProductUseCase(mock_repository)
        
        with pytest.raises(ProductNotFoundError):
            use_case.execute(999)

