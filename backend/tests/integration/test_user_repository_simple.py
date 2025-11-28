"""
Simplified Integration tests for User Repository
"""

import pytest
import sqlite3

from src.users.infrastructure.database.repositories.sqlite_user_repository import SQLiteUserRepository
from src.users.domain.entities.user import User
from src.users.domain.value_objects.email import Email
from src.users.domain.value_objects.password import Password


@pytest.mark.integration
class TestSQLiteUserRepositorySimple:
    """Simplified integration tests for SQLiteUserRepository"""
    
    def test_save_and_find_by_id(self, temp_db, monkeypatch):
        """Test saving and finding a user by ID"""
        import src.shared.database as db_module
        import src.users.infrastructure.database.repositories.sqlite_user_repository as repo_module
        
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
            email=Email("simple_save@example.com"),
            password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),
            first_name="Test",
            last_name="User",
        )
        
        saved_user = repository.save(user)
        assert saved_user.id is not None
        
        found_user = repository.find_by_id(saved_user.id)
        assert found_user is not None
        assert found_user.id == saved_user.id
        assert found_user.email.value == "simple_save@example.com"
    
    def test_find_by_email(self, temp_db, monkeypatch):
        """Test finding a user by email"""
        import src.shared.database as db_module
        import src.users.infrastructure.database.repositories.sqlite_user_repository as repo_module
        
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
            email=Email("findme@example.com"),
            password=Password("$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqBWVHxkd0"),
            first_name="Find",
            last_name="Me",
        )
        
        repository.save(user)
        
        found_user = repository.find_by_email("findme@example.com")
        assert found_user is not None
        assert found_user.email.value == "findme@example.com"

