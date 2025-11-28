"""
Product Domain Entity
Core business entity with business logic
"""

from datetime import datetime
from typing import Optional
from ..value_objects.price import Price
from ..value_objects.stock import Stock
from ..value_objects.category import ProductCategory


class Product:
    """
    Product Domain Entity
    
    Contains business logic and rules.
    Immutable core fields, mutable state fields.
    """
    
    def __init__(
        self,
        id: Optional[int],
        name: str,
        price: Price,
        stock: Stock,
        category: ProductCategory,
        description: Optional[str] = None,
        is_active: bool = True,
        created_at: Optional[datetime] = None,
        updated_at: Optional[datetime] = None,
    ):
        """
        Initialize Product entity.
        
        Args:
            id: Product ID (None for new products)
            name: Product name
            price: Price value object
            stock: Stock value object
            category: Category value object
            description: Optional product description
            is_active: Whether product is active
            created_at: Creation timestamp
            updated_at: Last update timestamp
        
        Raises:
            ValueError: If validation fails
        """
        # Validate name
        if not name or not name.strip():
            raise ValueError("Product name cannot be empty")
        if len(name) > 255:
            raise ValueError("Product name cannot exceed 255 characters")
        
        # Validate description
        if description and len(description) > 1000:
            raise ValueError("Product description cannot exceed 1000 characters")
        
        # Core immutable fields
        self._id = id
        self._name = name.strip()
        self._price = price
        self._stock = stock
        self._category = category
        self._description = description.strip() if description else None
        
        # Mutable state fields
        self._is_active = is_active
        self._created_at = created_at or datetime.utcnow()
        self._updated_at = updated_at or datetime.utcnow()
    
    # Properties (read-only for core fields)
    @property
    def id(self) -> Optional[int]:
        """Get product ID"""
        return self._id
    
    @property
    def name(self) -> str:
        """Get product name"""
        return self._name
    
    @property
    def price(self) -> Price:
        """Get product price"""
        return self._price
    
    @property
    def stock(self) -> Stock:
        """Get product stock"""
        return self._stock
    
    @property
    def category(self) -> ProductCategory:
        """Get product category"""
        return self._category
    
    @property
    def description(self) -> Optional[str]:
        """Get product description"""
        return self._description
    
    @property
    def is_active(self) -> bool:
        """Check if product is active"""
        return self._is_active
    
    @property
    def created_at(self) -> datetime:
        """Get creation timestamp"""
        return self._created_at
    
    @property
    def updated_at(self) -> datetime:
        """Get last update timestamp"""
        return self._updated_at
    
    # Business Logic Methods
    
    def is_available(self) -> bool:
        """
        Check if product is available for purchase.
        
        Returns:
            True if product is active and has stock
        """
        return self._is_active and self._stock.is_available()
    
    def is_low_stock(self, threshold: int = 10) -> bool:
        """
        Check if product has low stock.
        
        Args:
            threshold: Stock threshold (default: 10)
        
        Returns:
            True if stock is below threshold
        """
        return self._stock.is_low_stock(threshold)
    
    def reduce_stock(self, quantity: int) -> "Product":
        """
        Reduce product stock.
        
        Args:
            quantity: Quantity to reduce
        
        Returns:
            New Product instance with reduced stock
        
        Raises:
            ValueError: If quantity is invalid or insufficient stock
        """
        new_stock = self._stock.reduce(quantity)
        return Product(
            id=self._id,
            name=self._name,
            price=self._price,
            stock=new_stock,
            category=self._category,
            description=self._description,
            is_active=self._is_active,
            created_at=self._created_at,
            updated_at=datetime.utcnow(),
        )
    
    def increase_stock(self, quantity: int) -> "Product":
        """
        Increase product stock.
        
        Args:
            quantity: Quantity to increase
        
        Returns:
            New Product instance with increased stock
        """
        new_stock = self._stock.increase(quantity)
        return Product(
            id=self._id,
            name=self._name,
            price=self._price,
            stock=new_stock,
            category=self._category,
            description=self._description,
            is_active=self._is_active,
            created_at=self._created_at,
            updated_at=datetime.utcnow(),
        )
    
    def update_price(self, new_price: Price) -> "Product":
        """
        Update product price.
        
        Args:
            new_price: New price value object
        
        Returns:
            New Product instance with updated price
        """
        return Product(
            id=self._id,
            name=self._name,
            price=new_price,
            stock=self._stock,
            category=self._category,
            description=self._description,
            is_active=self._is_active,
            created_at=self._created_at,
            updated_at=datetime.utcnow(),
        )
    
    def activate(self) -> "Product":
        """
        Activate product.
        
        Returns:
            New Product instance with is_active=True
        """
        if self._is_active:
            return self
        
        return Product(
            id=self._id,
            name=self._name,
            price=self._price,
            stock=self._stock,
            category=self._category,
            description=self._description,
            is_active=True,
            created_at=self._created_at,
            updated_at=datetime.utcnow(),
        )
    
    def deactivate(self) -> "Product":
        """
        Deactivate product.
        
        Returns:
            New Product instance with is_active=False
        """
        if not self._is_active:
            return self
        
        return Product(
            id=self._id,
            name=self._name,
            price=self._price,
            stock=self._stock,
            category=self._category,
            description=self._description,
            is_active=False,
            created_at=self._created_at,
            updated_at=datetime.utcnow(),
        )
    
    def update_description(self, description: Optional[str]) -> "Product":
        """
        Update product description.
        
        Args:
            description: New description (can be None)
        
        Returns:
            New Product instance with updated description
        """
        if description and len(description) > 1000:
            raise ValueError("Product description cannot exceed 1000 characters")
        
        return Product(
            id=self._id,
            name=self._name,
            price=self._price,
            stock=self._stock,
            category=self._category,
            description=description.strip() if description else None,
            is_active=self._is_active,
            created_at=self._created_at,
            updated_at=datetime.utcnow(),
        )
    
    def calculate_total_value(self) -> Price:
        """
        Calculate total value of current stock.
        
        Returns:
            Total value (price * stock quantity)
        """
        return self._price.multiply(self._stock.value)
    
    def __eq__(self, other: object) -> bool:
        """Equality comparison (by ID)"""
        if not isinstance(other, Product):
            return False
        return self._id is not None and self._id == other._id
    
    def __repr__(self) -> str:
        """Developer representation"""
        return f"Product(id={self._id}, name='{self._name}', price={self._price}, stock={self._stock})"

