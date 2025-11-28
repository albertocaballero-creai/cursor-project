"""
E2E tests for Authentication endpoints
"""

import pytest
import os
import tempfile
import sqlite3
import uuid
from fastapi.testclient import TestClient
from unittest.mock import patch
from main import app


@pytest.mark.e2e
class TestAuthEndpoints:
    """E2E tests for authentication endpoints"""
    
    @pytest.fixture
    def client(self, temp_db, monkeypatch):
        """Create test client with temp database"""
        # Patch database path
        import src.shared.database as db_module
        
        def mock_get_connection():
            conn = sqlite3.connect(temp_db)
            return conn
        
        monkeypatch.setattr(db_module, "get_connection", mock_get_connection)
        
        # Initialize tables
        from src.products.database import init_database as init_products
        from src.users.infrastructure.database.init_users_db import init_users_table
        
        init_products()
        init_users_table()
        
        # Clean database before each test
        conn = sqlite3.connect(temp_db)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM users")
        cursor.execute("DELETE FROM products")
        conn.commit()
        conn.close()
        
        return TestClient(app)
    
    def _get_unique_email(self, prefix: str = "test") -> str:
        """Generate a unique email for testing"""
        unique_id = str(uuid.uuid4())[:8]
        return f"{prefix}_{unique_id}@example.com"
    
    def test_register_user_success(self, client):
        """Test successful user registration"""
        unique_email = self._get_unique_email("newuser")
        response = client.post(
            "/api/auth/register",
            json={
                "email": unique_email,
                "password": "password123",
                "first_name": "New",
                "last_name": "User",
            }
        )
        
        assert response.status_code == 201, f"Expected 201, got {response.status_code}. Response: {response.text}"
        data = response.json()
        assert "user" in data
        assert "token" in data
        assert data["user"]["email"] == unique_email
        assert data["token"]["access_token"] is not None
        assert data["token"]["token_type"] == "bearer"
    
    def test_register_user_duplicate_email(self, client):
        """Test registration with duplicate email"""
        unique_email = self._get_unique_email("duplicate")
        # Register first user
        client.post(
            "/api/auth/register",
            json={
                "email": unique_email,
                "password": "password123",
                "first_name": "First",
                "last_name": "User",
            }
        )
        
        # Try to register again with same email
        response = client.post(
            "/api/auth/register",
            json={
                "email": unique_email,
                "password": "password123",
                "first_name": "Second",
                "last_name": "User",
            }
        )
        
        assert response.status_code == 409
        assert "already exists" in response.json()["detail"].lower()
    
    def test_register_user_invalid_data(self, client):
        """Test registration with invalid data"""
        # Empty email
        response = client.post(
            "/api/auth/register",
            json={
                "email": "",
                "password": "password123",
                "first_name": "Test",
                "last_name": "User",
            }
        )
        assert response.status_code == 422
        
        # Short password
        response = client.post(
            "/api/auth/register",
            json={
                "email": "test@example.com",
                "password": "short",
                "first_name": "Test",
                "last_name": "User",
            }
        )
        assert response.status_code == 422
    
    def test_login_success(self, client, temp_db, monkeypatch):
        """Test successful login"""
        unique_email = self._get_unique_email("login")
        # First register a user
        register_response = client.post(
            "/api/auth/register",
            json={
                "email": unique_email,
                "password": "password123",
                "first_name": "Login",
                "last_name": "User",
            }
        )
        assert register_response.status_code == 201, f"Registration failed: {register_response.text}"
        
        # Verify registration was successful
        register_data = register_response.json()
        assert "user" in register_data or "id" in register_data
        
        # Verify user email in database (required for login)
        # This simulates email verification
        import src.shared.database as db_module
        conn = sqlite3.connect(temp_db)
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE users SET is_verified = 1 WHERE email = ?",
            (unique_email,)
        )
        conn.commit()
        conn.close()
        
        # Then login with the same credentials
        response = client.post(
            "/api/auth/login",
            json={
                "email": unique_email,
                "password": "password123",
            }
        )
        
        # Debug: print response if it fails
        if response.status_code != 200:
            print(f"Login failed with status {response.status_code}")
            print(f"Response: {response.text}")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}. Response: {response.text}"
        data = response.json()
        assert "user" in data
        assert "token" in data
        assert data["user"]["email"] == unique_email
        assert data["token"]["access_token"] is not None
    
    def test_login_invalid_credentials(self, client):
        """Test login with invalid credentials"""
        response = client.post(
            "/api/auth/login",
            json={
                "email": "nonexistent@example.com",
                "password": "wrongpassword",
            }
        )
        
        assert response.status_code == 401
        assert "invalid" in response.json()["detail"].lower()
    
    def test_get_current_user_success(self, client):
        """Test getting current user with valid token"""
        unique_email = self._get_unique_email("me")
        # Register and get token
        register_response = client.post(
            "/api/auth/register",
            json={
                "email": unique_email,
                "password": "password123",
                "first_name": "Me",
                "last_name": "User",
            }
        )
        assert register_response.status_code == 201, f"Registration failed: {register_response.text}"
        register_data = register_response.json()
        assert "token" in register_data, f"Token not in response: {register_data}"
        token = register_data["token"]["access_token"]
        
        # Get current user
        response = client.get(
            "/api/auth/me",
            headers={"Authorization": f"Bearer {token}"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == unique_email
        assert data["first_name"] == "Me"
    
    def test_get_current_user_no_token(self, client):
        """Test getting current user without token"""
        response = client.get("/api/auth/me")
        
        assert response.status_code == 401
    
    def test_get_current_user_invalid_token(self, client):
        """Test getting current user with invalid token"""
        response = client.get(
            "/api/auth/me",
            headers={"Authorization": "Bearer invalid_token"}
        )
        
        assert response.status_code == 401

