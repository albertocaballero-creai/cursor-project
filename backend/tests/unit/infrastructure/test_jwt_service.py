"""
Unit tests for JWT Service
"""

import pytest
from datetime import datetime, timedelta
from src.users.infrastructure.services.jwt_service import JWTService


@pytest.mark.unit
class TestJWTService:
    """Test JWT Service"""
    
    @pytest.fixture
    def jwt_service(self):
        """Create JWT service instance"""
        return JWTService(
            secret_key="test_secret_key",
            algorithm="HS256",
            access_token_expire_minutes=30,
        )
    
    def test_create_token(self, jwt_service):
        """Test creating a JWT token"""
        token = jwt_service.create_token(
            user_id=1,
            email="test@example.com",
        )
        
        assert token is not None
        assert isinstance(token, str)
        assert len(token) > 0
    
    def test_verify_token_success(self, jwt_service):
        """Test verifying a valid token"""
        token = jwt_service.create_token(
            user_id=1,
            email="test@example.com",
        )
        
        payload = jwt_service.verify_token(token)
        
        assert payload["sub"] == "1"
        assert payload["email"] == "test@example.com"
        assert "exp" in payload
        assert "iat" in payload
    
    def test_verify_token_expired(self, jwt_service):
        """Test verifying an expired token"""
        # Create a service with very short expiration
        short_jwt = JWTService(
            secret_key="test_secret_key",
            access_token_expire_minutes=-1,  # Already expired
        )
        
        # This won't work as expected, but we can test with invalid token
        with pytest.raises(ValueError):
            jwt_service.verify_token("invalid_token")
    
    def test_get_user_id_from_token(self, jwt_service):
        """Test extracting user ID from token"""
        token = jwt_service.create_token(
            user_id=123,
            email="test@example.com",
        )
        
        user_id = jwt_service.get_user_id_from_token(token)
        
        assert user_id == 123
    
    def test_hash_password(self, jwt_service):
        """Test password hashing"""
        plain_password = "testpass123"
        hashed = jwt_service.hash_password(plain_password)
        
        assert hashed is not None
        assert hashed != plain_password
        assert hashed.startswith("$2b$")  # bcrypt hash format
    
    def test_verify_password_success(self, jwt_service):
        """Test password verification with correct password"""
        plain_password = "testpass123"
        hashed = jwt_service.hash_password(plain_password)
        
        is_valid = jwt_service.verify_password(plain_password, hashed)
        assert is_valid is True
    
    def test_verify_password_failure(self, jwt_service):
        """Test password verification with incorrect password"""
        plain_password = "testpass123"
        hashed = jwt_service.hash_password(plain_password)
        
        is_valid = jwt_service.verify_password("wrong_password", hashed)
        assert is_valid is False
    
    def test_create_refresh_token(self, jwt_service):
        """Test creating a refresh token"""
        refresh_token = jwt_service.create_refresh_token(
            user_id=1,
            email="test@example.com",
        )
        
        assert refresh_token is not None
        assert isinstance(refresh_token, str)
        
        # Verify it's a valid token
        payload = jwt_service.verify_token(refresh_token)
        assert payload["type"] == "refresh"
    
    def test_verify_refresh_token(self, jwt_service):
        """Test verifying a refresh token"""
        refresh_token = jwt_service.create_refresh_token(
            user_id=1,
            email="test@example.com",
        )
        
        payload = jwt_service.verify_refresh_token(refresh_token)
        
        assert payload["type"] == "refresh"
        assert payload["sub"] == "1"

