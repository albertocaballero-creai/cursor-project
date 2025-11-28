"""
Invalid Product Data Exception
Domain exception for invalid product data
"""

from typing import Optional, List


class InvalidProductDataError(Exception):
    """Exception raised when product data is invalid"""
    
    def __init__(self, message: str, errors: Optional[List[str]] = None):
        """
        Initialize InvalidProductDataError.
        
        Args:
            message: Error message
            errors: Optional list of specific validation errors
        """
        self.message = message
        self.errors = errors or []
        super().__init__(self.message)
    
    def __str__(self) -> str:
        """String representation with errors"""
        if self.errors:
            return f"{self.message}: {', '.join(self.errors)}"
        return self.message

