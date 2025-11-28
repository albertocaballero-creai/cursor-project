"""
User Already Exists Exception
Domain exception for when trying to create a user that already exists
"""

from typing import Optional


class UserAlreadyExistsError(Exception):
    """Exception raised when trying to create a user that already exists"""
    
    def __init__(self, email: str, message: Optional[str] = None):
        """
        Initialize UserAlreadyExistsError.
        
        Args:
            email: Email of the user that already exists
            message: Optional custom error message
        """
        self.email = email
        self.message = message or f"User with email {email} already exists"
        super().__init__(self.message)

