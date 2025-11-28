"""
Stock Value Object
Immutable value object for representing product stock
"""

from typing import Optional


class Stock:
    """
    Value Object for Product Stock
    
    Represents the available quantity of a product.
    Immutable - all operations return new instances.
    """
    
    def __init__(self, value: int):
        """
        Initialize Stock value object.
        
        Args:
            value: Stock quantity (must be non-negative)
        
        Raises:
            ValueError: If value is negative
        """
        if value < 0:
            raise ValueError("Stock cannot be negative")
        self._value = value
    
    @property
    def value(self) -> int:
        """Get stock value"""
        return self._value
    
    def is_available(self) -> bool:
        """Check if stock is available (greater than 0)"""
        return self._value > 0
    
    def is_low_stock(self, threshold: int = 10) -> bool:
        """Check if stock is below threshold"""
        return 0 < self._value <= threshold
    
    def is_out_of_stock(self) -> bool:
        """Check if stock is zero"""
        return self._value == 0
    
    def reduce(self, quantity: int) -> "Stock":
        """
        Reduce stock by quantity.
        
        Args:
            quantity: Amount to reduce (must be positive)
        
        Returns:
            New Stock instance with reduced quantity
        
        Raises:
            ValueError: If quantity is invalid or insufficient stock
        """
        if quantity <= 0:
            raise ValueError("Quantity must be positive")
        if quantity > self._value:
            raise ValueError(f"Insufficient stock. Available: {self._value}, Requested: {quantity}")
        return Stock(self._value - quantity)
    
    def increase(self, quantity: int) -> "Stock":
        """
        Increase stock by quantity.
        
        Args:
            quantity: Amount to increase (must be positive)
        
        Returns:
            New Stock instance with increased quantity
        
        Raises:
            ValueError: If quantity is invalid
        """
        if quantity <= 0:
            raise ValueError("Quantity must be positive")
        return Stock(self._value + quantity)
    
    def set(self, quantity: int) -> "Stock":
        """
        Set stock to specific quantity.
        
        Args:
            quantity: New stock quantity (must be non-negative)
        
        Returns:
            New Stock instance
        
        Raises:
            ValueError: If quantity is negative
        """
        if quantity < 0:
            raise ValueError("Stock cannot be negative")
        return Stock(quantity)
    
    def __eq__(self, other: object) -> bool:
        """Equality comparison"""
        if not isinstance(other, Stock):
            return False
        return self._value == other._value
    
    def __lt__(self, other: "Stock") -> bool:
        """Less than comparison"""
        return self._value < other._value
    
    def __le__(self, other: "Stock") -> bool:
        """Less than or equal comparison"""
        return self._value <= other._value
    
    def __gt__(self, other: "Stock") -> bool:
        """Greater than comparison"""
        return self._value > other._value
    
    def __ge__(self, other: "Stock") -> bool:
        """Greater than or equal comparison"""
        return self._value >= other._value
    
    def __str__(self) -> str:
        """String representation"""
        return str(self._value)
    
    def __repr__(self) -> str:
        """Developer representation"""
        return f"Stock(value={self._value})"
    
    def __hash__(self) -> int:
        """Hash for use in sets and dicts"""
        return hash(self._value)

