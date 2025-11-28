"""
Initialize Users Database Table
Creates the users table if it doesn't exist
"""

import sqlite3
from src.shared.database import get_connection


def init_users_table():
    """
    Initialize users table with schema.
    
    Creates table if it doesn't exist.
    """
    conn = get_connection()
    cursor = conn.cursor()
    
    try:
        # Create users table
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
        
        # Create index on email for faster lookups
        cursor.execute('''
        CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)
        ''')
        
        conn.commit()
        print("✅ Users table initialized successfully")
        
    except Exception as e:
        print(f"❌ Error initializing users table: {e}")
        conn.rollback()
        raise
    finally:
        conn.close()

