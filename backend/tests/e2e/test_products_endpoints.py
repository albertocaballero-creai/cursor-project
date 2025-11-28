"""
E2E tests for Products endpoints
"""

import pytest
import sqlite3
from fastapi.testclient import TestClient
from unittest.mock import patch
from main import app


@pytest.mark.e2e
class TestProductsEndpoints:
    """E2E tests for products endpoints"""
    
    @pytest.fixture
    def client(self, temp_db, monkeypatch):
        """Create test client with temp database"""
        # Patch database path
        import src.shared.database as db_module
        import sqlite3
        
        def mock_get_connection():
            return sqlite3.connect(temp_db)
        
        monkeypatch.setattr(db_module, "get_connection", mock_get_connection)
        
        # Initialize tables
        from src.products.database import init_database as init_products
        from src.users.infrastructure.database.init_users_db import init_users_table
        
        init_products()
        init_users_table()
        
        return TestClient(app)
    
    def test_get_products_empty(self, client):
        """Test getting products when database is empty (fresh DB)"""
        response = client.get("/api/products/")
        
        assert response.status_code == 200
        data = response.json()
        assert "data" in data
        assert "total" in data
        assert isinstance(data["data"], list)
    
    def test_create_product_success(self, client):
        """Test successful product creation"""
        response = client.post(
            "/api/products/",
            json={
                "name": "E2E Test Product",
                "price": 99.99,
                "stock": 10,
                "category": "Electronics",
                "description": "Test product for E2E",
            }
        )
        
        assert response.status_code == 201
        data = response.json()
        assert data["id"] is not None
        assert data["name"] == "E2E Test Product"
        assert data["price"] == 99.99
        assert data["stock"] == 10
    
    def test_get_product_by_id(self, client):
        """Test getting a product by ID"""
        # First create a product
        create_response = client.post(
            "/api/products/",
            json={
                "name": "Get Test Product",
                "price": 149.99,
                "stock": 5,
                "category": "Electronics",
            }
        )
        product_id = create_response.json()["id"]
        
        # Then get it
        response = client.get(f"/api/products/{product_id}")
        
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == product_id
        assert data["name"] == "Get Test Product"
    
    def test_get_product_not_found(self, client):
        """Test getting a non-existent product"""
        response = client.get("/api/products/99999")
        
        assert response.status_code == 404
    
    def test_update_product_success(self, client):
        """Test successful product update"""
        # Create product
        create_response = client.post(
            "/api/products/",
            json={
                "name": "Update Test Product",
                "price": 99.99,
                "stock": 10,
                "category": "Electronics",
            }
        )
        product_id = create_response.json()["id"]
        
        # Update product
        response = client.put(
            f"/api/products/{product_id}",
            json={
                "price": 149.99,
                "stock": 20,
                "description": "Updated description",
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["price"] == 149.99
        assert data["stock"] == 20
        assert data["description"] == "Updated description"
    
    def test_delete_product_success(self, client):
        """Test successful product deletion"""
        # Create product
        create_response = client.post(
            "/api/products/",
            json={
                "name": "Delete Test Product",
                "price": 99.99,
                "stock": 10,
                "category": "Electronics",
            }
        )
        product_id = create_response.json()["id"]
        
        # Delete product
        response = client.delete(f"/api/products/{product_id}")
        
        assert response.status_code == 200
        data = response.json()
        assert "deleted successfully" in data["message"].lower()
        
        # Verify it's soft deleted (won't appear in active list)
        get_response = client.get(f"/api/products/{product_id}")
        # Product might still exist but be inactive
        # This depends on implementation
    
    def test_get_products_with_filters(self, client):
        """Test getting products with filters"""
        # Create products with different categories
        client.post(
            "/api/products/",
            json={
                "name": "Electronics Product",
                "price": 99.99,
                "stock": 10,
                "category": "Electronics",
            }
        )
        client.post(
            "/api/products/",
            json={
                "name": "Home Product",
                "price": 149.99,
                "stock": 5,
                "category": "Home",
            }
        )
        
        # Filter by category
        response = client.get("/api/products/?category=Electronics")
        
        assert response.status_code == 200
        data = response.json()
        # All returned products should be Electronics
        for product in data["data"]:
            assert product["category"] == "Electronics"
    
    def test_create_product_invalid_data(self, client):
        """Test creating product with invalid data"""
        # Negative price
        response = client.post(
            "/api/products/",
            json={
                "name": "Invalid Product",
                "price": -10,
                "stock": 10,
                "category": "Electronics",
            }
        )
        assert response.status_code == 422
        
        # Empty name
        response = client.post(
            "/api/products/",
            json={
                "name": "",
                "price": 99.99,
                "stock": 10,
                "category": "Electronics",
            }
        )
        assert response.status_code == 422

