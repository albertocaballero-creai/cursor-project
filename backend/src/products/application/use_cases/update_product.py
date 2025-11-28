"""
Update Product Use Case
Application use case for updating an existing product
"""

from ...domain.repositories.product_repository import ProductRepository
from ...domain.entities.product import Product
from ...domain.exceptions.product_not_found import ProductNotFoundError
from ...domain.value_objects.category import ProductCategory
from ..dto.product_dto import UpdateProductDTO
from ..mappers.product_mapper import ProductMapper


class UpdateProductUseCase:
    """Use case for updating an existing product"""
    
    def __init__(self, repository: ProductRepository):
        """
        Initialize UpdateProductUseCase.
        
        Args:
            repository: Product repository implementation
        """
        self._repository = repository
    
    def execute(self, product_id: int, dto: UpdateProductDTO) -> Product:
        """
        Execute update product use case.
        
        Args:
            product_id: Product ID to update
            dto: UpdateProductDTO with fields to update
        
        Returns:
            Updated Product entity
        
        Raises:
            ProductNotFoundError: If product is not found
            ValueError: If product ID is invalid
        """
        if product_id <= 0:
            raise ValueError("Product ID must be positive")
        
        # Get existing product
        existing_product = self._repository.find_by_id(product_id)
        if not existing_product:
            raise ProductNotFoundError(product_id)
        
        # Apply updates using mapper
        updated_product = ProductMapper.apply_update_dto(existing_product, dto)
        
        # Handle immutable fields that need new entity creation
        if dto.name is not None and dto.name != existing_product.name:
            # Create new entity with updated name
            updated_product = Product(
                id=existing_product.id,
                name=dto.name,
                price=updated_product.price,
                stock=updated_product.stock,
                category=updated_product.category if dto.category is None else ProductCategory.from_string(dto.category),
                description=updated_product.description,
                is_active=updated_product.is_active,
                created_at=existing_product.created_at,
                updated_at=None,  # Will be set by entity
            )
        
        if dto.category is not None and dto.category != existing_product.category.value:
            # Create new entity with updated category
            updated_product = Product(
                id=existing_product.id,
                name=updated_product.name,
                price=updated_product.price,
                stock=updated_product.stock,
                category=ProductCategory.from_string(dto.category),
                description=updated_product.description,
                is_active=updated_product.is_active,
                created_at=existing_product.created_at,
                updated_at=None,
            )
        
        # Save updated product
        saved_product = self._repository.save(updated_product)
        
        return saved_product

