"""
SQLite User Repository Implementation
Infrastructure layer implementation of UserRepository
"""

import sqlite3
from typing import Optional
from datetime import datetime
from ....domain.repositories.user_repository import UserRepository
from ....domain.entities.user import User
from ....domain.value_objects.email import Email
from ....domain.value_objects.password import Password
from src.shared.database import get_connection


class SQLiteUserRepository(UserRepository):
    """
    SQLite implementation of UserRepository.
    
    Uses prepared statements to prevent SQL injection.
    """
    
    def __init__(self, database_path: str = "ecommerce.db"):
        """
        Initialize SQLite repository.
        
        Args:
            database_path: Path to SQLite database file
        """
        self._database_path = database_path
    
    def find_by_id(self, user_id: int) -> Optional[User]:
        """
        Find user by ID using prepared statement.
        
        Args:
            user_id: User ID
        
        Returns:
            User entity or None if not found
        """
        conn = get_connection()
        cursor = conn.cursor()
        
        try:
            # ✅ SAFE: Using parameterized query
            cursor.execute(
                "SELECT id, email, password_hash, first_name, last_name, is_active, is_verified, created_at, updated_at "
                "FROM users WHERE id = ?",
                (user_id,)
            )
            row = cursor.fetchone()
            
            if not row:
                return None
            
            return self._row_to_entity(row)
            
        finally:
            conn.close()
    
    def find_by_email(self, email: str) -> Optional[User]:
        """
        Find user by email using prepared statement.
        
        Args:
            email: User email address
        
        Returns:
            User entity or None if not found
        """
        conn = get_connection()
        cursor = conn.cursor()
        
        try:
            # ✅ SAFE: Using parameterized query
            cursor.execute(
                "SELECT id, email, password_hash, first_name, last_name, is_active, is_verified, created_at, updated_at "
                "FROM users WHERE email = ?",
                (email.lower(),)
            )
            row = cursor.fetchone()
            
            if not row:
                return None
            
            return self._row_to_entity(row)
            
        finally:
            conn.close()
    
    def save(self, user: User) -> User:
        """
        Save user (create or update) using prepared statements.
        
        Args:
            user: User entity to save
        
        Returns:
            Saved User entity with ID
        """
        conn = get_connection()
        cursor = conn.cursor()
        
        try:
            if user.id is None:
                # Create new user
                # ✅ SAFE: Using parameterized query
                cursor.execute(
                    """INSERT INTO users (email, password_hash, first_name, last_name, is_active, is_verified, created_at, updated_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                    (
                        user.email.value,
                        user.password.hashed_value,
                        user.first_name,
                        user.last_name,
                        1 if user.is_active else 0,
                        1 if user.is_verified else 0,
                        user.created_at.isoformat() if user.created_at else None,
                        user.updated_at.isoformat() if user.updated_at else None,
                    )
                )
                user_id = cursor.lastrowid
                conn.commit()
                
                # Return user with ID
                return User(
                    id=user_id,
                    email=user.email,
                    password=user.password,
                    first_name=user.first_name,
                    last_name=user.last_name,
                    is_active=user.is_active,
                    is_verified=user.is_verified,
                    created_at=user.created_at,
                    updated_at=user.updated_at,
                )
            else:
                # Update existing user
                # ✅ SAFE: Using parameterized query
                cursor.execute(
                    """UPDATE users 
                       SET email = ?, password_hash = ?, first_name = ?, last_name = ?, 
                           is_active = ?, is_verified = ?, updated_at = ?
                       WHERE id = ?""",
                    (
                        user.email.value,
                        user.password.hashed_value,
                        user.first_name,
                        user.last_name,
                        1 if user.is_active else 0,
                        1 if user.is_verified else 0,
                        user.updated_at.isoformat() if user.updated_at else None,
                        user.id,
                    )
                )
                conn.commit()
                return user
                
        except Exception as e:
            conn.rollback()
            raise
        finally:
            conn.close()
    
    def exists_by_email(self, email: str) -> bool:
        """
        Check if user exists by email.
        
        Args:
            email: Email address to check
        
        Returns:
            True if exists, False otherwise
        """
        conn = get_connection()
        cursor = conn.cursor()
        
        try:
            # ✅ SAFE: Using parameterized query
            cursor.execute("SELECT 1 FROM users WHERE email = ?", (email.lower(),))
            return cursor.fetchone() is not None
        finally:
            conn.close()
    
    def delete(self, user_id: int) -> bool:
        """
        Delete user by ID (soft delete - sets is_active=False).
        
        Args:
            user_id: User ID to delete
        
        Returns:
            True if deleted successfully
        """
        conn = get_connection()
        cursor = conn.cursor()
        
        try:
            # ✅ SAFE: Soft delete using parameterized query
            cursor.execute(
                "UPDATE users SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                (user_id,)
            )
            rows_affected = cursor.rowcount
            conn.commit()
            
            return rows_affected > 0
            
        except Exception as e:
            conn.rollback()
            raise
        finally:
            conn.close()
    
    def _row_to_entity(self, row: tuple) -> User:
        """
        Convert database row to User entity.
        
        Args:
            row: Database row tuple
        
        Returns:
            User domain entity
        """
        (
            user_id,
            email,
            password_hash,
            first_name,
            last_name,
            is_active,
            is_verified,
            created_at,
            updated_at,
        ) = row
        
        # Parse timestamps
        created = datetime.fromisoformat(created_at) if created_at else None
        updated = datetime.fromisoformat(updated_at) if updated_at else None
        
        return User(
            id=user_id,
            email=Email(email),
            password=Password(password_hash),
            first_name=first_name,
            last_name=last_name,
            is_active=bool(is_active),
            is_verified=bool(is_verified),
            created_at=created,
            updated_at=updated,
        )

