"""
SQLite Product Repository Implementation
Infrastructure layer implementation of ProductRepository
"""

import sqlite3
from typing import List, Optional
from decimal import Decimal
from ....domain.repositories.product_repository import ProductRepository
from ....domain.entities.product import Product
from ....domain.value_objects.price import Price
from ....domain.value_objects.stock import Stock
from ....domain.value_objects.category import ProductCategory
from src.shared.database import get_connection


class SQLiteProductRepository(ProductRepository):
    """
    SQLite implementation of ProductRepository.
    
    Uses prepared statements to prevent SQL injection.
    """
    
    def __init__(self, database_path: str = "ecommerce.db"):
        """
        Initialize SQLite repository.
        
        Args:
            database_path: Path to SQLite database file
        """
        self._database_path = database_path
    
    def find_by_id(self, product_id: int) -> Optional[Product]:
        """
        Find product by ID using prepared statement.
        
        Args:
            product_id: Product ID
        
        Returns:
            Product entity or None if not found
        """
        conn = get_connection()
        cursor = conn.cursor()
        
        try:
            # ✅ SAFE: Using parameterized query
            # Check if rating column exists
            cursor_check = conn.cursor()
            cursor_check.execute("PRAGMA table_info(products)")
            columns = [col[1] for col in cursor_check.fetchall()]
            has_rating = 'rating' in columns
            
            if has_rating:
                query = "SELECT id, name, price, stock, category, description, is_active, created_at, updated_at, COALESCE(rating, 0.0) as rating FROM products WHERE id = ? AND is_active = 1"
            else:
                query = "SELECT id, name, price, stock, category, description, is_active, created_at, updated_at FROM products WHERE id = ? AND is_active = 1"
            
            cursor.execute(query, (product_id,))
            row = cursor.fetchone()
            
            if not row:
                return None
            
            return self._row_to_entity(row)
            
        finally:
            conn.close()
    
    def find_all(
        self,
        category: Optional[str] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None,
        search: Optional[str] = None,
        is_active: Optional[bool] = True,
        limit: int = 20,
        offset: int = 0,
        sort_by: Optional[str] = None,
        sort_order: Optional[str] = None,
    ) -> List[Product]:
        """
        Find products with filters using prepared statements.
        
        Args:
            category: Filter by category
            min_price: Minimum price filter
            max_price: Maximum price filter
            search: Search in name/description
            is_active: Filter by active status
            limit: Maximum number of results
            offset: Number of results to skip
        
        Returns:
            List of Product entities
        """
        conn = get_connection()
        cursor = conn.cursor()
        
        try:
            # ✅ SAFE: Building query with WHERE clauses using parameters
            # Check if rating column exists
            cursor_check = conn.cursor()
            cursor_check.execute("PRAGMA table_info(products)")
            columns = [col[1] for col in cursor_check.fetchall()]
            has_rating = 'rating' in columns
            
            if has_rating:
                query = "SELECT id, name, price, stock, category, description, is_active, created_at, updated_at, COALESCE(rating, 0.0) as rating FROM products WHERE 1=1"
            else:
                query = "SELECT id, name, price, stock, category, description, is_active, created_at, updated_at FROM products WHERE 1=1"
            params = []
            
            if is_active is not None:
                query += " AND is_active = ?"
                params.append(1 if is_active else 0)
            
            if category:
                query += " AND category = ?"
                params.append(category)
            
            if min_price is not None:
                query += " AND price >= ?"
                params.append(min_price)
            
            if max_price is not None:
                query += " AND price <= ?"
                params.append(max_price)
            
            if search:
                query += " AND (name LIKE ? OR description LIKE ?)"
                search_pattern = f"%{search}%"
                params.extend([search_pattern, search_pattern])
            
            # ✅ IMPROVED: Dynamic sorting
            order_by = "id"  # Default sort
            order_direction = "ASC"  # Default direction
            
            if sort_by:
                # Validate and map sort_by field (frontend uses camelCase, backend uses snake_case)
                valid_sort_fields = {
                    "name": "name",
                    "price": "price",
                    "createdAt": "created_at",
                    "created_at": "created_at",
                    "rating": "rating",  # ✅ IMPLEMENTED: Rating sorting enabled
                }
                if sort_by in valid_sort_fields:
                    order_by = valid_sort_fields[sort_by]
                # If sort_by is not valid, use default (id)
            
            if sort_order:
                # Validate sort order
                if sort_order.upper() in ["ASC", "DESC"]:
                    order_direction = sort_order.upper()
            
            query += f" ORDER BY {order_by} {order_direction} LIMIT ? OFFSET ?"
            params.extend([limit, offset])
            
            # ✅ SAFE: Execute with parameters
            cursor.execute(query, params)
            rows = cursor.fetchall()
            
            return [self._row_to_entity(row) for row in rows]
            
        finally:
            conn.close()
    
    def save(self, product: Product) -> Product:
        """
        Save product (create or update) using prepared statements.
        
        Args:
            product: Product entity to save
        
        Returns:
            Saved Product entity with ID
        """
        conn = get_connection()
        cursor = conn.cursor()
        
        try:
            if product.id is None:
                # Create new product
                # ✅ SAFE: Using parameterized query
                cursor.execute(
                    """INSERT INTO products (name, price, stock, category, description, is_active, created_at, updated_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                    (
                        product.name,
                        float(product.price.value),
                        product.stock.value,
                        product.category.value,
                        product.description,
                        1 if product.is_active else 0,
                        product.created_at.isoformat() if product.created_at else None,
                        product.updated_at.isoformat() if product.updated_at else None,
                    )
                )
                product_id = cursor.lastrowid
                conn.commit()
                
                # Return product with ID
                return Product(
                    id=product_id,
                    name=product.name,
                    price=product.price,
                    stock=product.stock,
                    category=product.category,
                    description=product.description,
                    is_active=product.is_active,
                    created_at=product.created_at,
                    updated_at=product.updated_at,
                )
            else:
                # Update existing product
                # ✅ SAFE: Using parameterized query
                cursor.execute(
                    """UPDATE products 
                       SET name = ?, price = ?, stock = ?, category = ?, description = ?, is_active = ?, updated_at = ?
                       WHERE id = ?""",
                    (
                        product.name,
                        float(product.price.value),
                        product.stock.value,
                        product.category.value,
                        product.description,
                        1 if product.is_active else 0,
                        product.updated_at.isoformat() if product.updated_at else None,
                        product.id,
                    )
                )
                conn.commit()
                return product
                
        except Exception as e:
            conn.rollback()
            raise
        finally:
            conn.close()
    
    def delete(self, product_id: int) -> bool:
        """
        Delete product by ID (soft delete - sets is_active=False).
        
        Args:
            product_id: Product ID to delete
        
        Returns:
            True if deleted successfully
        """
        conn = get_connection()
        cursor = conn.cursor()
        
        try:
            # ✅ SAFE: Soft delete using parameterized query
            cursor.execute(
                "UPDATE products SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                (product_id,)
            )
            rows_affected = cursor.rowcount
            conn.commit()
            
            return rows_affected > 0
            
        except Exception as e:
            conn.rollback()
            raise
        finally:
            conn.close()
    
    def exists(self, product_id: int) -> bool:
        """
        Check if product exists.
        
        Args:
            product_id: Product ID to check
        
        Returns:
            True if exists, False otherwise
        """
        conn = get_connection()
        cursor = conn.cursor()
        
        try:
            # ✅ SAFE: Using parameterized query
            cursor.execute("SELECT 1 FROM products WHERE id = ?", (product_id,))
            return cursor.fetchone() is not None
        finally:
            conn.close()
    
    def count(
        self,
        category: Optional[str] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None,
        search: Optional[str] = None,
        is_active: Optional[bool] = True,
    ) -> int:
        """
        Count products matching filters.
        
        Args:
            category: Filter by category
            min_price: Minimum price filter
            max_price: Maximum price filter
            search: Search in name/description
            is_active: Filter by active status
        
        Returns:
            Total count of matching products
        """
        conn = get_connection()
        cursor = conn.cursor()
        
        try:
            # ✅ SAFE: Building query with parameters
            query = "SELECT COUNT(*) FROM products WHERE 1=1"
            params = []
            
            if is_active is not None:
                query += " AND is_active = ?"
                params.append(1 if is_active else 0)
            
            if category:
                query += " AND category = ?"
                params.append(category)
            
            if min_price is not None:
                query += " AND price >= ?"
                params.append(min_price)
            
            if max_price is not None:
                query += " AND price <= ?"
                params.append(max_price)
            
            if search:
                query += " AND (name LIKE ? OR description LIKE ?)"
                search_pattern = f"%{search}%"
                params.extend([search_pattern, search_pattern])
            
            # ✅ SAFE: Execute with parameters
            cursor.execute(query, params)
            result = cursor.fetchone()
            return result[0] if result else 0
            
        finally:
            conn.close()
    
    def _row_to_entity(self, row: tuple) -> Product:
        """
        Convert database row to Product entity.
        
        Args:
            row: Database row tuple
        
        Returns:
            Product domain entity
        """
        from datetime import datetime
        
        # Handle rating column (may not exist in older databases)
        if len(row) >= 10:
            (
                product_id,
                name,
                price,
                stock,
                category,
                description,
                is_active,
                created_at,
                updated_at,
                rating,
            ) = row
        else:
            (
                product_id,
                name,
                price,
                stock,
                category,
                description,
                is_active,
                created_at,
                updated_at,
            ) = row
            rating = 0.0  # Default rating if column doesn't exist
        
        # Parse timestamps
        created = datetime.fromisoformat(created_at) if created_at else None
        updated = datetime.fromisoformat(updated_at) if updated_at else None
        
        return Product(
            id=product_id,
            name=name,
            price=Price(Decimal(str(price))),
            stock=Stock(stock),
            category=ProductCategory.from_string(category),
            description=description,
            is_active=bool(is_active),
            created_at=created,
            updated_at=updated,
        )

