"""
Product Mapper
Maps between Domain entities and DTOs
"""

from typing import List, Optional
from datetime import datetime
from ..dto.product_dto import ProductDTO, CreateProductDTO, UpdateProductDTO
from ...domain.entities.product import Product
from ...domain.value_objects.price import Price
from ...domain.value_objects.stock import Stock
from ...domain.value_objects.category import ProductCategory


class ProductMapper:
    """Mapper between Product domain entity and DTOs"""
    
    @staticmethod
    def to_dto(product: Product, rating: Optional[float] = None) -> ProductDTO:
        """
        Convert Product domain entity to DTO.
        
        Args:
            product: Product domain entity
            rating: Optional product rating (0-5)
        
        Returns:
            ProductDTO
        """
        return ProductDTO(
            id=product.id,
            name=product.name,
            price=product.price.value,
            stock=product.stock.value,
            category=product.category.value,
            description=product.description,
            is_active=product.is_active,
            rating=rating,
            created_at=product.created_at,
            updated_at=product.updated_at,
        )
    
    @staticmethod
    def to_dto_list(products: List[Product], ratings: Optional[List[float]] = None) -> List[ProductDTO]:
        """
        Convert list of Product entities to DTOs.
        
        Args:
            products: List of Product domain entities
            ratings: Optional list of ratings (must match products length)
        
        Returns:
            List of ProductDTOs
        """
        if ratings and len(ratings) == len(products):
            return [ProductMapper.to_dto(product, rating) for product, rating in zip(products, ratings)]
        return [ProductMapper.to_dto(product) for product in products]
    
    @staticmethod
    def from_create_dto(dto: CreateProductDTO) -> Product:
        """
        Convert CreateProductDTO to Product domain entity.
        
        Args:
            dto: CreateProductDTO
        
        Returns:
            Product domain entity (without ID)
        """
        return Product(
            id=None,
            name=dto.name,
            price=Price(dto.price),
            stock=Stock(dto.stock),
            category=ProductCategory.from_string(dto.category),
            description=dto.description,
            is_active=dto.is_active if dto.is_active is not None else True,
        )
    
    @staticmethod
    def apply_update_dto(product: Product, dto: UpdateProductDTO) -> Product:
        """
        Apply UpdateProductDTO to existing Product entity.
        
        Note: This method handles mutable fields only.
        Immutable fields (name, category) are handled in the use case.
        
        Args:
            product: Existing Product entity
            dto: UpdateProductDTO with fields to update
        
        Returns:
            Updated Product entity
        """
        updated_product = product
        
        if dto.price is not None:
            updated_product = updated_product.update_price(Price(dto.price))
        
        if dto.stock is not None:
            # Calculate difference and adjust
            current_stock = updated_product.stock.value
            new_stock = dto.stock
            if new_stock > current_stock:
                updated_product = updated_product.increase_stock(new_stock - current_stock)
            elif new_stock < current_stock:
                updated_product = updated_product.reduce_stock(current_stock - new_stock)
        
        if dto.description is not None:
            updated_product = updated_product.update_description(dto.description)
        
        if dto.is_active is not None:
            if dto.is_active:
                updated_product = updated_product.activate()
            else:
                updated_product = updated_product.deactivate()
        
        return updated_product

