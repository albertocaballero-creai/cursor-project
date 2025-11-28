"""
Product Repository Interface
Abstract interface for product persistence
"""

from abc import ABC, abstractmethod
from typing import List, Optional
from ..entities.product import Product


class ProductRepository(ABC):
    """
    Abstract repository interface for Product persistence.
    
    This is a domain interface - no implementation details.
    Implementations belong in infrastructure layer.
    """
    
    @abstractmethod
    def find_by_id(self, product_id: int) -> Optional[Product]:
        """
        Find product by ID.
        
        Args:
            product_id: Product ID
        
        Returns:
            Product entity or None if not found
        """
        pass
    
    @abstractmethod
    def find_all(
        self,
        category: Optional[str] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None,
        search: Optional[str] = None,
        is_active: Optional[bool] = True,
        limit: int = 20,
        offset: int = 0,
        sort_by: Optional[str] = None,
        sort_order: Optional[str] = None,
    ) -> List[Product]:
        """
        Find products with filters.
        
        Args:
            category: Filter by category
            min_price: Minimum price filter
            max_price: Maximum price filter
            search: Search in name/description
            is_active: Filter by active status
            limit: Maximum number of results
            offset: Number of results to skip
        
        Returns:
            List of Product entities
        """
        pass
    
    @abstractmethod
    def save(self, product: Product) -> Product:
        """
        Save product (create or update).
        
        Args:
            product: Product entity to save
        
        Returns:
            Saved Product entity with ID
        """
        pass
    
    @abstractmethod
    def delete(self, product_id: int) -> bool:
        """
        Delete product by ID.
        
        Args:
            product_id: Product ID to delete
        
        Returns:
            True if deleted, False if not found
        """
        pass
    
    @abstractmethod
    def exists(self, product_id: int) -> bool:
        """
        Check if product exists.
        
        Args:
            product_id: Product ID to check
        
        Returns:
            True if exists, False otherwise
        """
        pass
    
    @abstractmethod
    def count(
        self,
        category: Optional[str] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None,
        search: Optional[str] = None,
        is_active: Optional[bool] = True,
    ) -> int:
        """
        Count products matching filters.
        
        Args:
            category: Filter by category
            min_price: Minimum price filter
            max_price: Maximum price filter
            search: Search in name/description
            is_active: Filter by active status
        
        Returns:
            Total count of matching products
        """
        pass

