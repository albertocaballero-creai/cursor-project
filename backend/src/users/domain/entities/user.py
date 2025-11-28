"""
User Domain Entity
Core business entity with business logic
"""

from datetime import datetime
from typing import Optional
from ..value_objects.email import Email
from ..value_objects.password import Password


class User:
    """
    User Domain Entity
    
    Contains business logic and rules.
    Immutable core fields, mutable state fields.
    """
    
    def __init__(
        self,
        id: Optional[int],
        email: Email,
        password: Password,
        first_name: str,
        last_name: str,
        is_active: bool = True,
        is_verified: bool = False,
        created_at: Optional[datetime] = None,
        updated_at: Optional[datetime] = None,
    ):
        """
        Initialize User entity.
        
        Args:
            id: User ID (None for new users)
            email: Email value object
            password: Password value object (hashed)
            first_name: User first name
            last_name: User last name
            is_active: Whether user is active
            is_verified: Whether user email is verified
            created_at: Creation timestamp
            updated_at: Last update timestamp
        
        Raises:
            ValueError: If validation fails
        """
        # Validate names
        if not first_name or not first_name.strip():
            raise ValueError("First name cannot be empty")
        if len(first_name) > 100:
            raise ValueError("First name cannot exceed 100 characters")
        
        if not last_name or not last_name.strip():
            raise ValueError("Last name cannot be empty")
        if len(last_name) > 100:
            raise ValueError("Last name cannot exceed 100 characters")
        
        # Core immutable fields
        self._id = id
        self._email = email
        self._password = password
        self._first_name = first_name.strip()
        self._last_name = last_name.strip()
        
        # Mutable state fields
        self._is_active = is_active
        self._is_verified = is_verified
        self._created_at = created_at or datetime.utcnow()
        self._updated_at = updated_at or datetime.utcnow()
    
    # Properties (read-only for core fields)
    @property
    def id(self) -> Optional[int]:
        """Get user ID"""
        return self._id
    
    @property
    def email(self) -> Email:
        """Get user email"""
        return self._email
    
    @property
    def password(self) -> Password:
        """Get user password (hashed)"""
        return self._password
    
    @property
    def first_name(self) -> str:
        """Get user first name"""
        return self._first_name
    
    @property
    def last_name(self) -> str:
        """Get user last name"""
        return self._last_name
    
    @property
    def full_name(self) -> str:
        """Get user full name"""
        return f"{self._first_name} {self._last_name}"
    
    @property
    def is_active(self) -> bool:
        """Check if user is active"""
        return self._is_active
    
    @property
    def is_verified(self) -> bool:
        """Check if user email is verified"""
        return self._is_verified
    
    @property
    def created_at(self) -> datetime:
        """Get creation timestamp"""
        return self._created_at
    
    @property
    def updated_at(self) -> datetime:
        """Get last update timestamp"""
        return self._updated_at
    
    # Business Logic Methods
    
    def activate(self) -> "User":
        """
        Activate user.
        
        Returns:
            New User instance with is_active=True
        """
        if self._is_active:
            return self
        
        return User(
            id=self._id,
            email=self._email,
            password=self._password,
            first_name=self._first_name,
            last_name=self._last_name,
            is_active=True,
            is_verified=self._is_verified,
            created_at=self._created_at,
            updated_at=datetime.utcnow(),
        )
    
    def deactivate(self) -> "User":
        """
        Deactivate user.
        
        Returns:
            New User instance with is_active=False
        """
        if not self._is_active:
            return self
        
        return User(
            id=self._id,
            email=self._email,
            password=self._password,
            first_name=self._first_name,
            last_name=self._last_name,
            is_active=False,
            is_verified=self._is_verified,
            created_at=self._created_at,
            updated_at=datetime.utcnow(),
        )
    
    def verify_email(self) -> "User":
        """
        Mark user email as verified.
        
        Returns:
            New User instance with is_verified=True
        """
        if self._is_verified:
            return self
        
        return User(
            id=self._id,
            email=self._email,
            password=self._password,
            first_name=self._first_name,
            last_name=self._last_name,
            is_active=self._is_active,
            is_verified=True,
            created_at=self._created_at,
            updated_at=datetime.utcnow(),
        )
    
    def update_password(self, new_password: Password) -> "User":
        """
        Update user password.
        
        Args:
            new_password: New password value object (hashed)
        
        Returns:
            New User instance with updated password
        """
        return User(
            id=self._id,
            email=self._email,
            password=new_password,
            first_name=self._first_name,
            last_name=self._last_name,
            is_active=self._is_active,
            is_verified=self._is_verified,
            created_at=self._created_at,
            updated_at=datetime.utcnow(),
        )
    
    def update_name(self, first_name: str, last_name: str) -> "User":
        """
        Update user name.
        
        Args:
            first_name: New first name
            last_name: New last name
        
        Returns:
            New User instance with updated name
        """
        if not first_name or not first_name.strip():
            raise ValueError("First name cannot be empty")
        if len(first_name) > 100:
            raise ValueError("First name cannot exceed 100 characters")
        
        if not last_name or not last_name.strip():
            raise ValueError("Last name cannot be empty")
        if len(last_name) > 100:
            raise ValueError("Last name cannot exceed 100 characters")
        
        return User(
            id=self._id,
            email=self._email,
            password=self._password,
            first_name=first_name.strip(),
            last_name=last_name.strip(),
            is_active=self._is_active,
            is_verified=self._is_verified,
            created_at=self._created_at,
            updated_at=datetime.utcnow(),
        )
    
    def can_login(self) -> bool:
        """
        Check if user can login.
        
        Returns:
            True if user is active and verified
        """
        return self._is_active and self._is_verified
    
    def __eq__(self, other: object) -> bool:
        """Equality comparison (by ID)"""
        if not isinstance(other, User):
            return False
        return self._id is not None and self._id == other._id
    
    def __repr__(self) -> str:
        """Developer representation"""
        return f"User(id={self._id}, email='{self._email.value}', name='{self.full_name}')"

