"""
Price Value Object
Immutable value object for representing product prices
"""

from decimal import Decimal
from typing import Optional


class Price:
    """
    Value Object for Product Price
    
    Uses Decimal for precise currency calculations.
    Immutable - all operations return new instances.
    """
    
    def __init__(self, value: Decimal | float | int, currency: str = "USD"):
        """
        Initialize Price value object.
        
        Args:
            value: Price value (converted to Decimal for precision)
            currency: Currency code (default: USD)
        
        Raises:
            ValueError: If value is negative
        """
        if isinstance(value, (float, int)):
            self._value = Decimal(str(value))
        else:
            self._value = value
        
        if self._value < 0:
            raise ValueError("Price cannot be negative")
        
        self._currency = currency.upper()
    
    @property
    def value(self) -> Decimal:
        """Get price value as Decimal"""
        return self._value
    
    @property
    def currency(self) -> str:
        """Get currency code"""
        return self._currency
    
    def to_float(self) -> float:
        """Convert to float (use with caution for precision)"""
        return float(self._value)
    
    def to_int_cents(self) -> int:
        """Convert to integer cents (for storage)"""
        return int(self._value * 100)
    
    @classmethod
    def from_cents(cls, cents: int, currency: str = "USD") -> "Price":
        """Create Price from integer cents"""
        return cls(Decimal(cents) / 100, currency)
    
    def add(self, other: "Price") -> "Price":
        """Add two prices (must be same currency)"""
        if self._currency != other._currency:
            raise ValueError("Cannot add prices with different currencies")
        return Price(self._value + other._value, self._currency)
    
    def subtract(self, other: "Price") -> "Price":
        """Subtract price (must be same currency)"""
        if self._currency != other._currency:
            raise ValueError("Cannot subtract prices with different currencies")
        result = self._value - other._value
        if result < 0:
            raise ValueError("Result cannot be negative")
        return Price(result, self._currency)
    
    def multiply(self, factor: Decimal | float | int) -> "Price":
        """Multiply price by factor"""
        if isinstance(factor, (float, int)):
            factor = Decimal(str(factor))
        return Price(self._value * factor, self._currency)
    
    def apply_discount(self, percentage: Decimal | float | int) -> "Price":
        """Apply discount percentage"""
        if isinstance(percentage, (float, int)):
            percentage = Decimal(str(percentage))
        if percentage < 0 or percentage > 100:
            raise ValueError("Discount percentage must be between 0 and 100")
        discount_factor = (100 - percentage) / 100
        return self.multiply(discount_factor)
    
    def __eq__(self, other: object) -> bool:
        """Equality comparison"""
        if not isinstance(other, Price):
            return False
        return self._value == other._value and self._currency == other._currency
    
    def __lt__(self, other: "Price") -> bool:
        """Less than comparison"""
        if self._currency != other._currency:
            raise ValueError("Cannot compare prices with different currencies")
        return self._value < other._value
    
    def __le__(self, other: "Price") -> bool:
        """Less than or equal comparison"""
        if self._currency != other._currency:
            raise ValueError("Cannot compare prices with different currencies")
        return self._value <= other._value
    
    def __gt__(self, other: "Price") -> bool:
        """Greater than comparison"""
        if self._currency != other._currency:
            raise ValueError("Cannot compare prices with different currencies")
        return self._value > other._value
    
    def __ge__(self, other: "Price") -> bool:
        """Greater than or equal comparison"""
        if self._currency != other._currency:
            raise ValueError("Cannot compare prices with different currencies")
        return self._value >= other._value
    
    def __str__(self) -> str:
        """String representation"""
        return f"{self._currency} {self._value:.2f}"
    
    def __repr__(self) -> str:
        """Developer representation"""
        return f"Price(value={self._value}, currency='{self._currency}')"
    
    def __hash__(self) -> int:
        """Hash for use in sets and dicts"""
        return hash((self._value, self._currency))

