"""
Category Value Object
Value object for representing product categories
"""

from enum import Enum
from typing import Optional


class ProductCategory(Enum):
    """Product Category Enum"""
    ELECTRONICS = "Electronics"
    CLOTHING = "Clothing"
    HOME = "Home"
    SPORTS = "Sports"
    BOOKS = "Books"
    TOYS = "Toys"
    FOOD = "Food"
    OTHER = "Other"
    
    @classmethod
    def from_string(cls, value: str) -> "ProductCategory":
        """
        Create Category from string.
        
        Args:
            value: Category string
        
        Returns:
            ProductCategory enum value
        
        Raises:
            ValueError: If category is not valid
        """
        value_upper = value.strip().title()
        for category in cls:
            if category.value == value_upper:
                return category
        # Try to match by name
        try:
            return cls[value_upper.upper()]
        except KeyError:
            raise ValueError(f"Invalid category: {value}. Valid categories: {[c.value for c in cls]}")
    
    def __str__(self) -> str:
        """String representation"""
        return self.value

