"""
Delete Product Use Case
Application use case for deleting a product
"""

from ...domain.repositories.product_repository import ProductRepository
from ...domain.exceptions.product_not_found import ProductNotFoundError


class DeleteProductUseCase:
    """Use case for deleting a product"""
    
    def __init__(self, repository: ProductRepository):
        """
        Initialize DeleteProductUseCase.
        
        Args:
            repository: Product repository implementation
        """
        self._repository = repository
    
    def execute(self, product_id: int) -> bool:
        """
        Execute delete product use case.
        
        Args:
            product_id: Product ID to delete
        
        Returns:
            True if deleted successfully
        
        Raises:
            ProductNotFoundError: If product is not found
            ValueError: If product ID is invalid
        """
        if product_id <= 0:
            raise ValueError("Product ID must be positive")
        
        # Check if product exists
        if not self._repository.exists(product_id):
            raise ProductNotFoundError(product_id)
        
        # Delete product
        return self._repository.delete(product_id)

