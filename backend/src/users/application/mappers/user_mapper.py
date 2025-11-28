"""
User Mapper
Maps between Domain entities and DTOs
"""

from typing import Optional, TYPE_CHECKING
from ..dto.auth_dto import UserResponseDTO
from ...domain.entities.user import User
from ...domain.value_objects.email import Email
from ...domain.value_objects.password import Password

if TYPE_CHECKING:
    from ...infrastructure.services.jwt_service import JWTService


class UserMapper:
    """Mapper between User domain entity and DTOs"""
    
    @staticmethod
    def to_dto(user: User) -> UserResponseDTO:
        """
        Convert User domain entity to DTO.
        
        Args:
            user: User domain entity
        
        Returns:
            UserResponseDTO
        """
        return UserResponseDTO(
            id=user.id,
            email=user.email.value,
            first_name=user.first_name,
            last_name=user.last_name,
            full_name=user.full_name,
            is_active=user.is_active,
            is_verified=user.is_verified,
            created_at=user.created_at,
            updated_at=user.updated_at,
        )
    
    @staticmethod
    def from_register_dto(
        dto: "RegisterRequestDTO",
        jwt_service: "JWTService",
    ) -> tuple[User, str]:
        """
        Convert RegisterRequestDTO to User domain entity.
        
        Args:
            dto: RegisterRequestDTO
            jwt_service: JWT service for password hashing
        
        Returns:
            Tuple of (User entity without ID, hashed password string)
        """
        # Hash password
        hashed_password = jwt_service.hash_password(dto.password)
        
        # Create value objects
        email = Email(dto.email)
        password = Password(hashed_password)
        
        # Create user entity
        user = User(
            id=None,
            email=email,
            password=password,
            first_name=dto.first_name,
            last_name=dto.last_name,
            is_active=True,
            is_verified=False,  # Email verification required
        )
        
        return user, hashed_password

