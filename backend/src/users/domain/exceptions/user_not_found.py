"""
User Not Found Exception
Domain exception for when a user is not found
"""

from typing import Optional


class UserNotFoundError(Exception):
    """Exception raised when a user is not found"""
    
    def __init__(self, identifier: str | int, message: Optional[str] = None):
        """
        Initialize UserNotFoundError.
        
        Args:
            identifier: ID or email of the user that was not found
            message: Optional custom error message
        """
        self.identifier = identifier
        self.message = message or f"User with identifier {identifier} not found"
        super().__init__(self.message)

