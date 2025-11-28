"""
User Repository Interface
Abstract interface for user persistence
"""

from abc import ABC, abstractmethod
from typing import Optional
from ..entities.user import User


class UserRepository(ABC):
    """
    Abstract repository interface for User persistence.
    
    This is a domain interface - no implementation details.
    Implementations belong in infrastructure layer.
    """
    
    @abstractmethod
    def find_by_id(self, user_id: int) -> Optional[User]:
        """
        Find user by ID.
        
        Args:
            user_id: User ID
        
        Returns:
            User entity or None if not found
        """
        pass
    
    @abstractmethod
    def find_by_email(self, email: str) -> Optional[User]:
        """
        Find user by email.
        
        Args:
            email: User email address
        
        Returns:
            User entity or None if not found
        """
        pass
    
    @abstractmethod
    def save(self, user: User) -> User:
        """
        Save user (create or update).
        
        Args:
            user: User entity to save
        
        Returns:
            Saved User entity with ID
        """
        pass
    
    @abstractmethod
    def exists_by_email(self, email: str) -> bool:
        """
        Check if user exists by email.
        
        Args:
            email: Email address to check
        
        Returns:
            True if exists, False otherwise
        """
        pass
    
    @abstractmethod
    def delete(self, user_id: int) -> bool:
        """
        Delete user by ID.
        
        Args:
            user_id: User ID to delete
        
        Returns:
            True if deleted, False if not found
        """
        pass

