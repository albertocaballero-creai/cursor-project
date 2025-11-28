"""
Password Value Object
Value object for representing passwords (hashed)
"""

from typing import Optional


class Password:
    """
    Value Object for User Password
    
    Stores hashed password, never plain text.
    """
    
    def __init__(self, hashed_value: str):
        """
        Initialize Password value object with hashed value.
        
        Args:
            hashed_value: Already hashed password string
        
        Raises:
            ValueError: If hashed value is empty
        """
        if not hashed_value or not isinstance(hashed_value, str):
            raise ValueError("Hashed password cannot be empty")
        
        if not hashed_value.startswith('$2b$') and not hashed_value.startswith('$2a$'):
            raise ValueError("Invalid password hash format (expected bcrypt)")
        
        self._hashed_value = hashed_value
    
    @property
    def hashed_value(self) -> str:
        """Get hashed password value"""
        return self._hashed_value
    
    def __eq__(self, other: object) -> bool:
        """Equality comparison (compares hashes)"""
        if not isinstance(other, Password):
            return False
        return self._hashed_value == other._hashed_value
    
    def __repr__(self) -> str:
        """Developer representation (doesn't expose hash)"""
        return "Password(hashed='***')"
    
    def __hash__(self) -> int:
        """Hash for use in sets and dicts"""
        return hash(self._hashed_value)

