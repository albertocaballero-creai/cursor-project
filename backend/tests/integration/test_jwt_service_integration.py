"""
Integration tests for JWT Service (with real bcrypt)
"""

import pytest
from src.users.infrastructure.services.jwt_service import JWTService


@pytest.mark.integration
class TestJWTServiceIntegration:
    """Integration tests for JWT Service with real bcrypt"""
    
    @pytest.fixture
    def jwt_service(self):
        """Create JWT service instance"""
        return JWTService(
            secret_key="test_secret_key",
            algorithm="HS256",
            access_token_expire_minutes=30,
        )
    
    def test_hash_and_verify_password(self, jwt_service):
        """Test password hashing and verification with real bcrypt"""
        plain_password = "testpass123"
        
        # Hash password
        hashed = jwt_service.hash_password(plain_password)
        
        assert hashed is not None
        assert hashed != plain_password
        assert hashed.startswith("$2b$")  # bcrypt hash format
        
        # Verify correct password
        is_valid = jwt_service.verify_password(plain_password, hashed)
        assert is_valid is True
        
        # Verify incorrect password
        is_invalid = jwt_service.verify_password("wrong_password", hashed)
        assert is_invalid is False

