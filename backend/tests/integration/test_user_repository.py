"""
Integration tests for User Repository
"""

import pytest

from src.users.infrastructure.database.repositories.sqlite_user_repository import SQLiteUserRepository
from src.users.domain.entities.user import User
from src.users.domain.value_objects.email import Email
from src.users.domain.value_objects.password import Password


@pytest.mark.integration
class TestSQLiteUserRepository:
    """Integration tests for SQLiteUserRepository"""
    
    def test_save_and_find_by_id(self, temp_db, monkeypatch):
        """Test saving and finding a user by ID"""
        # Mock get_connection in both modules
        import src.shared.database as db_module
        import src.users.infrastructure.database.repositories.sqlite_user_repository as repo_module
        import sqlite3
        
        def mock_get_connection():
            conn = sqlite3.connect(temp_db)
            cursor = conn.cursor()
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    email TEXT NOT NULL UNIQUE,
                    password_hash TEXT NOT NULL,
                    first_name TEXT NOT NULL,
                    last_name TEXT NOT NULL,
                    is_active INTEGER DEFAULT 1,
                    is_verified INTEGER DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            conn.commit()
            return conn
        
        monkeypatch.setattr(db_module, "get_connection", mock_get_connection)
        monkeypatch.setattr(repo_module, "get_connection", mock_get_connection)
        
        repository = SQLiteUserRepository(temp_db)
        
        user = User(
            id=None,
            email=Email("save_find@example.com"),
            password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),
            first_name="Test",
            last_name="User",
        )
        
        saved_user = repository.save(user)
        assert saved_user.id is not None
        
        found_user = repository.find_by_id(saved_user.id)
        assert found_user is not None
        assert found_user.id == saved_user.id
        assert found_user.email.value == "save_find@example.com"
        assert found_user.first_name == "Test"
    
    def test_find_by_email(self, temp_db, monkeypatch):
        """Test finding a user by email"""
        # Mock get_connection in both modules
        import src.shared.database as db_module
        import src.users.infrastructure.database.repositories.sqlite_user_repository as repo_module
        import sqlite3
        
        def mock_get_connection():
            conn = sqlite3.connect(temp_db)
            cursor = conn.cursor()
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    email TEXT NOT NULL UNIQUE,
                    password_hash TEXT NOT NULL,
                    first_name TEXT NOT NULL,
                    last_name TEXT NOT NULL,
                    is_active INTEGER DEFAULT 1,
                    is_verified INTEGER DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            conn.commit()
            return conn
        
        monkeypatch.setattr(db_module, "get_connection", mock_get_connection)
        monkeypatch.setattr(repo_module, "get_connection", mock_get_connection)
        
        repository = SQLiteUserRepository(temp_db)
        
        user = User(
            id=None,
            email=Email("find_email@example.com"),
            password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),
            first_name="Test",
            last_name="User",
        )
        
        repository.save(user)
        
        found_user = repository.find_by_email("find_email@example.com")
        assert found_user is not None
        assert found_user.email.value == "find_email@example.com"
        
        # Case insensitive
        found_user_upper = repository.find_by_email("FIND_EMAIL@EXAMPLE.COM")
        assert found_user_upper is not None
    
    def test_exists_by_email(self, temp_db, monkeypatch):
        """Test checking if user exists by email"""
        # Mock get_connection in both modules
        import src.shared.database as db_module
        import src.users.infrastructure.database.repositories.sqlite_user_repository as repo_module
        import sqlite3
        
        def mock_get_connection():
            conn = sqlite3.connect(temp_db)
            cursor = conn.cursor()
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    email TEXT NOT NULL UNIQUE,
                    password_hash TEXT NOT NULL,
                    first_name TEXT NOT NULL,
                    last_name TEXT NOT NULL,
                    is_active INTEGER DEFAULT 1,
                    is_verified INTEGER DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            conn.commit()
            return conn
        
        monkeypatch.setattr(db_module, "get_connection", mock_get_connection)
        monkeypatch.setattr(repo_module, "get_connection", mock_get_connection)
        
        repository = SQLiteUserRepository(temp_db)
        
        user = User(
            id=None,
            email=Email("exists@example.com"),
            password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),
            first_name="Test",
            last_name="User",
        )
        
        repository.save(user)
        
        assert repository.exists_by_email("exists@example.com") is True
        assert repository.exists_by_email("nonexistent@example.com") is False
    
    def test_update_user(self, temp_db, monkeypatch):
        """Test updating a user"""
        # Mock get_connection in both modules
        import src.shared.database as db_module
        import src.users.infrastructure.database.repositories.sqlite_user_repository as repo_module
        import sqlite3
        
        def mock_get_connection():
            conn = sqlite3.connect(temp_db)
            cursor = conn.cursor()
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    email TEXT NOT NULL UNIQUE,
                    password_hash TEXT NOT NULL,
                    first_name TEXT NOT NULL,
                    last_name TEXT NOT NULL,
                    is_active INTEGER DEFAULT 1,
                    is_verified INTEGER DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            conn.commit()
            return conn
        
        monkeypatch.setattr(db_module, "get_connection", mock_get_connection)
        monkeypatch.setattr(repo_module, "get_connection", mock_get_connection)
        
        repository = SQLiteUserRepository(temp_db)
        
        user = User(
            id=None,
            email=Email("update@example.com"),
            password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),
            first_name="Original",
            last_name="Name",
        )
        
        saved_user = repository.save(user)
        
        # Update user
        updated_user = saved_user.update_name("Updated", "Name")
        updated_user = updated_user.verify_email()
        
        saved_updated = repository.save(updated_user)
        
        assert saved_updated.first_name == "Updated"
        assert saved_updated.is_verified is True
    
    def test_delete_user(self, temp_db, monkeypatch):
        """Test soft deleting a user"""
        # Mock get_connection in both modules
        import src.shared.database as db_module
        import src.users.infrastructure.database.repositories.sqlite_user_repository as repo_module
        import sqlite3
        
        def mock_get_connection():
            conn = sqlite3.connect(temp_db)
            cursor = conn.cursor()
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    email TEXT NOT NULL UNIQUE,
                    password_hash TEXT NOT NULL,
                    first_name TEXT NOT NULL,
                    last_name TEXT NOT NULL,
                    is_active INTEGER DEFAULT 1,
                    is_verified INTEGER DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            conn.commit()
            return conn
        
        monkeypatch.setattr(db_module, "get_connection", mock_get_connection)
        monkeypatch.setattr(repo_module, "get_connection", mock_get_connection)
        
        repository = SQLiteUserRepository(temp_db)
        
        user = User(
            id=None,
            email=Email("delete@example.com"),
            password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),
            first_name="Test",
            last_name="User",
        )
        
        saved_user = repository.save(user)
        user_id = saved_user.id
        
        # Delete (soft delete)
        deleted = repository.delete(user_id)
        assert deleted is True
        
        # User should still exist but be inactive
        found_user = repository.find_by_id(user_id)
        assert found_user is not None
        assert found_user.is_active is False

