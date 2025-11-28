"""
Product Not Found Exception
Domain exception for when a product is not found
"""

from typing import Optional


class ProductNotFoundError(Exception):
    """Exception raised when a product is not found"""
    
    def __init__(self, product_id: int, message: Optional[str] = None):
        """
        Initialize ProductNotFoundError.
        
        Args:
            product_id: ID of the product that was not found
            message: Optional custom error message
        """
        self.product_id = product_id
        self.message = message or f"Product with ID {product_id} not found"
        super().__init__(self.message)

