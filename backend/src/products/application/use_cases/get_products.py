"""
Get Products Use Case
Application use case for retrieving products with filters
"""

from typing import List
from ...domain.repositories.product_repository import ProductRepository
from ...domain.entities.product import Product
from ..dto.product_dto import ProductFiltersDTO


class GetProductsUseCase:
    """Use case for getting products with filters"""
    
    def __init__(self, repository: ProductRepository):
        """
        Initialize GetProductsUseCase.
        
        Args:
            repository: Product repository implementation
        """
        self._repository = repository
    
    def execute(self, filters: ProductFiltersDTO) -> tuple[List[Product], int]:
        """
        Execute get products use case.
        
        Args:
            filters: Product filters DTO
        
        Returns:
            Tuple of (list of products, total count)
        """
        # Convert DTO filters to domain format
        domain_filters = filters.to_domain_filters()
        
        # Get products from repository with sorting
        products = self._repository.find_all(
            category=domain_filters.get("category"),
            min_price=domain_filters.get("min_price"),
            max_price=domain_filters.get("max_price"),
            search=domain_filters.get("search"),
            is_active=domain_filters.get("is_active"),
            limit=domain_filters.get("limit", 20),
            offset=domain_filters.get("offset", 0),
            sort_by=domain_filters.get("sort_by"),
            sort_order=domain_filters.get("sort_order"),
        )
        
        # Get total count for pagination
        total = self._repository.count(
            category=domain_filters.get("category"),
            min_price=domain_filters.get("min_price"),
            max_price=domain_filters.get("max_price"),
            search=domain_filters.get("search"),
            is_active=domain_filters.get("is_active"),
        )
        
        return products, total

