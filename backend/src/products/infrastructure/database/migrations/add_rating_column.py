"""
Migration: Add rating column to products table
"""

import sqlite3
from src.shared.database import get_connection


def add_rating_column():
    """
    Add rating column to products table if it doesn't exist.
    """
    conn = get_connection()
    cursor = conn.cursor()
    
    try:
        # Check if column already exists
        cursor.execute("PRAGMA table_info(products)")
        columns = [column[1] for column in cursor.fetchall()]
        
        if 'rating' not in columns:
            print("🔧 Adding rating column to products table...")
            cursor.execute("ALTER TABLE products ADD COLUMN rating REAL DEFAULT 0.0")
            conn.commit()
            print("✅ Rating column added successfully")
        else:
            print("✅ Rating column already exists")
            
    except Exception as e:
        print(f"❌ Error adding rating column: {e}")
        conn.rollback()
        raise
    finally:
        conn.close()


if __name__ == "__main__":
    add_rating_column()

