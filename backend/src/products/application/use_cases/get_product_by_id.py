"""
Get Product By ID Use Case
Application use case for retrieving a single product
"""

from ...domain.repositories.product_repository import ProductRepository
from ...domain.entities.product import Product
from ...domain.exceptions.product_not_found import ProductNotFoundError


class GetProductByIdUseCase:
    """Use case for getting a product by ID"""
    
    def __init__(self, repository: ProductRepository):
        """
        Initialize GetProductByIdUseCase.
        
        Args:
            repository: Product repository implementation
        """
        self._repository = repository
    
    def execute(self, product_id: int) -> Product:
        """
        Execute get product by ID use case.
        
        Args:
            product_id: Product ID
        
        Returns:
            Product entity
        
        Raises:
            ProductNotFoundError: If product is not found
        """
        if product_id <= 0:
            raise ValueError("Product ID must be positive")
        
        product = self._repository.find_by_id(product_id)
        
        if not product:
            raise ProductNotFoundError(product_id)
        
        return product

