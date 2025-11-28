"""
Login User Use Case
Application use case for user authentication
"""

from typing import TYPE_CHECKING
from ...domain.repositories.user_repository import UserRepository
from ...domain.entities.user import User
from ...domain.exceptions.invalid_credentials import InvalidCredentialsError
from ..dto.auth_dto import LoginRequestDTO

if TYPE_CHECKING:
    from ...infrastructure.services.jwt_service import JWTService


class LoginUserUseCase:
    """Use case for user login"""
    
    def __init__(
        self,
        repository: UserRepository,
        jwt_service: "JWTService",
    ):
        """
        Initialize LoginUserUseCase.
        
        Args:
            repository: User repository implementation
            jwt_service: JWT service for password verification and token creation
        """
        self._repository = repository
        self._jwt_service = jwt_service
    
    def execute(self, dto: LoginRequestDTO) -> tuple[User, str]:
        """
        Execute login user use case.
        
        Args:
            dto: LoginRequestDTO with credentials
        
        Returns:
            Tuple of (User entity, JWT access token)
        
        Raises:
            InvalidCredentialsError: If credentials are invalid
        """
        # Find user by email
        user = self._repository.find_by_email(dto.email)
        
        if not user:
            raise InvalidCredentialsError("Invalid email or password")
        
        # Verify password
        password_matches = self._jwt_service.verify_password(
            dto.password,
            user.password.hashed_value,
        )
        
        if not password_matches:
            raise InvalidCredentialsError("Invalid email or password")
        
        # Check if user can login (active and verified)
        if not user.can_login():
            raise InvalidCredentialsError("User account is not active or not verified")
        
        # Create access token
        access_token = self._jwt_service.create_token(
            user_id=user.id,
            email=user.email.value,
        )
        
        return user, access_token

