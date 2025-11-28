"""
Create Product Use Case
Application use case for creating a new product
"""

from ...domain.repositories.product_repository import ProductRepository
from ...domain.entities.product import Product
from ..dto.product_dto import CreateProductDTO
from ..mappers.product_mapper import ProductMapper


class CreateProductUseCase:
    """Use case for creating a new product"""
    
    def __init__(self, repository: ProductRepository):
        """
        Initialize CreateProductUseCase.
        
        Args:
            repository: Product repository implementation
        """
        self._repository = repository
    
    def execute(self, dto: CreateProductDTO) -> Product:
        """
        Execute create product use case.
        
        Args:
            dto: CreateProductDTO with product data
        
        Returns:
            Created Product entity with ID
        
        Raises:
            InvalidProductDataError: If product data is invalid
        """
        # Convert DTO to domain entity
        product = ProductMapper.from_create_dto(dto)
        
        # Save to repository
        saved_product = self._repository.save(product)
        
        return saved_product

