"""
Register User Use Case
Application use case for user registration
"""

from typing import TYPE_CHECKING
from ...domain.repositories.user_repository import UserRepository
from ...domain.entities.user import User
from ...domain.exceptions.user_already_exists import UserAlreadyExistsError
from ..dto.auth_dto import RegisterRequestDTO
from ..mappers.user_mapper import UserMapper

if TYPE_CHECKING:
    from ...infrastructure.services.jwt_service import JWTService


class RegisterUserUseCase:
    """Use case for registering a new user"""
    
    def __init__(
        self,
        repository: UserRepository,
        jwt_service: "JWTService",
    ):
        """
        Initialize RegisterUserUseCase.
        
        Args:
            repository: User repository implementation
            jwt_service: JWT service for password hashing
        """
        self._repository = repository
        self._jwt_service = jwt_service
    
    def execute(self, dto: RegisterRequestDTO) -> User:
        """
        Execute register user use case.
        
        Args:
            dto: RegisterRequestDTO with user data
        
        Returns:
            Created User entity with ID
        
        Raises:
            UserAlreadyExistsError: If user with email already exists
            ValueError: If validation fails
        """
        # Check if user already exists
        if self._repository.exists_by_email(dto.email):
            raise UserAlreadyExistsError(dto.email)
        
        # Convert DTO to domain entity
        user, hashed_password = UserMapper.from_register_dto(dto, self._jwt_service)
        
        # Save to repository
        saved_user = self._repository.save(user)
        
        return saved_user

