"""
Unit tests for User domain entity
"""

import pytest
from src.users.domain.entities.user import User
from src.users.domain.value_objects.email import Email
from src.users.domain.value_objects.password import Password


@pytest.mark.unit
class TestUserEntity:
    """Test User domain entity"""
    
    def test_create_user(self):
        """Test creating a user entity"""
        user = User(
            id=1,
            email=Email("test@example.com"),
            password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),
            first_name="Test",
            last_name="User",
        )
        
        assert user.id == 1
        assert user.email.value == "test@example.com"
        assert user.first_name == "Test"
        assert user.last_name == "User"
        assert user.full_name == "Test User"
    
    def test_user_validation_empty_first_name(self):
        """Test user validation with empty first name"""
        with pytest.raises(ValueError, match="First name cannot be empty"):
            User(
                id=None,
                email=Email("test@example.com"),
                password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),
                first_name="",
                last_name="User",
            )
    
    def test_user_validation_empty_last_name(self):
        """Test user validation with empty last name"""
        with pytest.raises(ValueError, match="Last name cannot be empty"):
            User(
                id=None,
                email=Email("test@example.com"),
                password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),
                first_name="Test",
                last_name="",
            )
    
    def test_can_login(self):
        """Test can_login method"""
        # Active and verified user
        user = User(
            id=1,
            email=Email("test@example.com"),
            password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),
            first_name="Test",
            last_name="User",
            is_active=True,
            is_verified=True,
        )
        assert user.can_login() is True
        
        # Inactive user
        inactive_user = User(
            id=2,
            email=Email("test2@example.com"),
            password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),
            first_name="Test",
            last_name="User",
            is_active=False,
            is_verified=True,
        )
        assert inactive_user.can_login() is False
        
        # Unverified user
        unverified_user = User(
            id=3,
            email=Email("test3@example.com"),
            password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),
            first_name="Test",
            last_name="User",
            is_active=True,
            is_verified=False,
        )
        assert unverified_user.can_login() is False
    
    def test_activate_deactivate(self):
        """Test activate and deactivate methods"""
        user = User(
            id=1,
            email=Email("test@example.com"),
            password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),
            first_name="Test",
            last_name="User",
            is_active=False,
        )
        
        activated = user.activate()
        assert activated.is_active is True
        
        deactivated = activated.deactivate()
        assert deactivated.is_active is False
    
    def test_verify_email(self):
        """Test verify_email method"""
        user = User(
            id=1,
            email=Email("test@example.com"),
            password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),
            first_name="Test",
            last_name="User",
            is_verified=False,
        )
        
        verified = user.verify_email()
        assert verified.is_verified is True

