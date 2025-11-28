"""
Get Current User Use Case
Application use case for getting current authenticated user
"""

from typing import TYPE_CHECKING
from ...domain.repositories.user_repository import UserRepository
from ...domain.entities.user import User
from ...domain.exceptions.user_not_found import UserNotFoundError

if TYPE_CHECKING:
    from ...infrastructure.services.jwt_service import JWTService


class GetCurrentUserUseCase:
    """Use case for getting current authenticated user"""
    
    def __init__(
        self,
        repository: UserRepository,
        jwt_service: "JWTService",
    ):
        """
        Initialize GetCurrentUserUseCase.
        
        Args:
            repository: User repository implementation
            jwt_service: JWT service for token verification
        """
        self._repository = repository
        self._jwt_service = jwt_service
    
    def execute(self, token: str) -> User:
        """
        Execute get current user use case.
        
        Args:
            token: JWT access token
        
        Returns:
            User entity
        
        Raises:
            ValueError: If token is invalid
            UserNotFoundError: If user is not found
        """
        # Verify token and get user ID
        user_id = self._jwt_service.get_user_id_from_token(token)
        
        # Get user from repository
        user = self._repository.find_by_id(user_id)
        
        if not user:
            raise UserNotFoundError(user_id)
        
        return user

