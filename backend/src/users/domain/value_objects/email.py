"""
Email Value Object
Immutable value object for representing user emails
"""

import re
from typing import Optional


class Email:
    """
    Value Object for User Email
    
    Validates email format and provides immutability.
    """
    
    # RFC 5322 compliant email regex (simplified)
    EMAIL_REGEX = re.compile(
        r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    )
    
    def __init__(self, value: str):
        """
        Initialize Email value object.
        
        Args:
            value: Email address string
        
        Raises:
            ValueError: If email format is invalid
        """
        if not value or not isinstance(value, str):
            raise ValueError("Email cannot be empty")
        
        value = value.strip().lower()
        
        if not self.EMAIL_REGEX.match(value):
            raise ValueError(f"Invalid email format: {value}")
        
        self._value = value
    
    @property
    def value(self) -> str:
        """Get email value"""
        return self._value
    
    @property
    def domain(self) -> str:
        """Get email domain"""
        return self._value.split('@')[1]
    
    @property
    def local_part(self) -> str:
        """Get email local part (before @)"""
        return self._value.split('@')[0]
    
    def __eq__(self, other: object) -> bool:
        """Equality comparison"""
        if not isinstance(other, Email):
            return False
        return self._value == other._value
    
    def __str__(self) -> str:
        """String representation"""
        return self._value
    
    def __repr__(self) -> str:
        """Developer representation"""
        return f"Email(value='{self._value}')"
    
    def __hash__(self) -> int:
        """Hash for use in sets and dicts"""
        return hash(self._value)

