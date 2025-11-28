"""
Invalid Credentials Exception
Domain exception for authentication failures
"""


class InvalidCredentialsError(Exception):
    """Exception raised when credentials are invalid"""
    
    def __init__(self, message: str = "Invalid email or password"):
        """
        Initialize InvalidCredentialsError.
        
        Args:
            message: Error message
        """
        self.message = message
        super().__init__(self.message)

