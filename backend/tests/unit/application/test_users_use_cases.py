"""
Unit tests for Users use cases
"""

import pytest
from unittest.mock import Mock, MagicMock

from src.users.application.use_cases.register_user import RegisterUserUseCase
from src.users.application.use_cases.login_user import LoginUserUseCase
from src.users.application.use_cases.get_current_user import GetCurrentUserUseCase
from src.users.application.dto.auth_dto import RegisterRequestDTO, LoginRequestDTO
from src.users.domain.entities.user import User
from src.users.domain.value_objects.email import Email
from src.users.domain.value_objects.password import Password
from src.users.domain.exceptions.user_already_exists import UserAlreadyExistsError
from src.users.domain.exceptions.invalid_credentials import InvalidCredentialsError
from src.users.domain.exceptions.user_not_found import UserNotFoundError


@pytest.mark.unit
class TestRegisterUserUseCase:
    """Test RegisterUserUseCase"""
    
    def test_execute_success(self, sample_user):
        """Test successful user registration"""
        mock_repository = Mock()
        mock_repository.exists_by_email.return_value = False
        mock_repository.save.return_value = sample_user
        
        mock_jwt_service = Mock()
        mock_jwt_service.hash_password.return_value = "$2b$12$hashed_password"
        
        dto = RegisterRequestDTO(
            email="newuser@example.com",
            password="password123",
            first_name="New",
            last_name="User",
        )
        
        use_case = RegisterUserUseCase(mock_repository, mock_jwt_service)
        result = use_case.execute(dto)
        
        assert result.id == 1
        assert result.email.value == "test@example.com"
        mock_repository.exists_by_email.assert_called_once_with("newuser@example.com")
        mock_repository.save.assert_called_once()
        mock_jwt_service.hash_password.assert_called_once_with("password123")
    
    def test_execute_user_already_exists(self):
        """Test when user already exists"""
        mock_repository = Mock()
        mock_repository.exists_by_email.return_value = True
        
        mock_jwt_service = Mock()
        
        dto = RegisterRequestDTO(
            email="existing@example.com",
            password="password123",
            first_name="Existing",
            last_name="User",
        )
        
        use_case = RegisterUserUseCase(mock_repository, mock_jwt_service)
        
        with pytest.raises(UserAlreadyExistsError):
            use_case.execute(dto)


@pytest.mark.unit
class TestLoginUserUseCase:
    """Test LoginUserUseCase"""
    
    def test_execute_success(self, sample_user):
        """Test successful login"""
        mock_repository = Mock()
        mock_repository.find_by_email.return_value = sample_user
        
        mock_jwt_service = Mock()
        mock_jwt_service.verify_password.return_value = True
        mock_jwt_service.create_token.return_value = "access_token_123"
        
        dto = LoginRequestDTO(
            email="test@example.com",
            password="password123",
        )
        
        use_case = LoginUserUseCase(mock_repository, mock_jwt_service)
        user, token = use_case.execute(dto)
        
        assert user.id == 1
        assert token == "access_token_123"
        mock_repository.find_by_email.assert_called_once_with("test@example.com")
        mock_jwt_service.verify_password.assert_called_once()
        mock_jwt_service.create_token.assert_called_once()
    
    def test_execute_invalid_email(self):
        """Test login with invalid email"""
        mock_repository = Mock()
        mock_repository.find_by_email.return_value = None
        
        mock_jwt_service = Mock()
        
        dto = LoginRequestDTO(
            email="nonexistent@example.com",
            password="password123",
        )
        
        use_case = LoginUserUseCase(mock_repository, mock_jwt_service)
        
        with pytest.raises(InvalidCredentialsError):
            use_case.execute(dto)
    
    def test_execute_invalid_password(self, sample_user):
        """Test login with invalid password"""
        mock_repository = Mock()
        mock_repository.find_by_email.return_value = sample_user
        
        mock_jwt_service = Mock()
        mock_jwt_service.verify_password.return_value = False
        
        dto = LoginRequestDTO(
            email="test@example.com",
            password="wrong_password",
        )
        
        use_case = LoginUserUseCase(mock_repository, mock_jwt_service)
        
        with pytest.raises(InvalidCredentialsError):
            use_case.execute(dto)
    
    def test_execute_user_cannot_login(self):
        """Test login when user cannot login (inactive/unverified)"""
        inactive_user = User(
            id=1,
            email=Email("test@example.com"),
            password=Password("$2b$12$hashed"),
            first_name="Test",
            last_name="User",
            is_active=False,
            is_verified=True,
        )
        
        mock_repository = Mock()
        mock_repository.find_by_email.return_value = inactive_user
        
        mock_jwt_service = Mock()
        mock_jwt_service.verify_password.return_value = True
        
        dto = LoginRequestDTO(
            email="test@example.com",
            password="password123",
        )
        
        use_case = LoginUserUseCase(mock_repository, mock_jwt_service)
        
        with pytest.raises(InvalidCredentialsError, match="not active or not verified"):
            use_case.execute(dto)


@pytest.mark.unit
class TestGetCurrentUserUseCase:
    """Test GetCurrentUserUseCase"""
    
    def test_execute_success(self, sample_user):
        """Test successful get current user"""
        mock_repository = Mock()
        mock_repository.find_by_id.return_value = sample_user
        
        mock_jwt_service = Mock()
        mock_jwt_service.get_user_id_from_token.return_value = 1
        
        use_case = GetCurrentUserUseCase(mock_repository, mock_jwt_service)
        result = use_case.execute("valid_token")
        
        assert result.id == 1
        mock_jwt_service.get_user_id_from_token.assert_called_once_with("valid_token")
        mock_repository.find_by_id.assert_called_once_with(1)
    
    def test_execute_invalid_token(self):
        """Test with invalid token"""
        mock_repository = Mock()
        mock_jwt_service = Mock()
        mock_jwt_service.get_user_id_from_token.side_effect = ValueError("Invalid token")
        
        use_case = GetCurrentUserUseCase(mock_repository, mock_jwt_service)
        
        with pytest.raises(ValueError, match="Invalid token"):
            use_case.execute("invalid_token")
    
    def test_execute_user_not_found(self):
        """Test when user is not found"""
        mock_repository = Mock()
        mock_repository.find_by_id.return_value = None
        
        mock_jwt_service = Mock()
        mock_jwt_service.get_user_id_from_token.return_value = 999
        
        use_case = GetCurrentUserUseCase(mock_repository, mock_jwt_service)
        
        with pytest.raises(UserNotFoundError):
            use_case.execute("valid_token")

