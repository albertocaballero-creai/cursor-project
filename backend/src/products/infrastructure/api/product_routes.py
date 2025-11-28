"""
Product API Routes
FastAPI endpoints for products - Clean Architecture implementation
"""

from fastapi import APIRouter, HTTPException, Query, status
from typing import List
from ...application.dto.product_dto import (
    ProductDTO,
    CreateProductDTO,
    UpdateProductDTO,
    ProductListResponseDTO,
    ProductFiltersDTO,
)
from ...application.use_cases.get_products import GetProductsUseCase
from ...application.use_cases.get_product_by_id import GetProductByIdUseCase
from ...application.use_cases.create_product import CreateProductUseCase
from ...application.use_cases.update_product import UpdateProductUseCase
from ...application.use_cases.delete_product import DeleteProductUseCase
from ...application.mappers.product_mapper import ProductMapper
from ...domain.exceptions.product_not_found import ProductNotFoundError
from ...domain.exceptions.invalid_product_data import InvalidProductDataError
from ..database.repositories.sqlite_product_repository import SQLiteProductRepository

router = APIRouter(prefix="/api/products", tags=["Products"])

# Initialize repository (in production, use dependency injection)
_repository = SQLiteProductRepository()


@router.get("/", response_model=ProductListResponseDTO, status_code=status.HTTP_200_OK)
async def get_products(
    category: str | None = Query(None, description="Filter by category"),
    min_price: float | None = Query(None, ge=0, description="Minimum price"),
    max_price: float | None = Query(None, ge=0, description="Maximum price"),
    search: str | None = Query(None, description="Search in product name"),
    limit: int = Query(20, ge=1, le=100, description="Number of products to return"),
    offset: int = Query(0, ge=0, description="Number of products to skip"),
    is_active: bool | None = Query(True, description="Filter by active status"),
    sort_by: str | None = Query(None, description="Sort by field: name, price, or createdAt"),
    sort_order: str | None = Query(None, description="Sort order: asc or desc"),
):
    """
    Get all products with optional filters.
    
    Uses Clean Architecture: Endpoint -> Use Case -> Repository
    """
    try:
        # Create filters DTO
        filters = ProductFiltersDTO(
            category=category,
            min_price=min_price,
            max_price=max_price,
            search=search,
            limit=limit,
            offset=offset,
            is_active=is_active,
            sort_by=sort_by,
            sort_order=sort_order,
        )
        
        # Execute use case
        use_case = GetProductsUseCase(_repository)
        products, total = use_case.execute(filters)
        
        # ✅ IMPLEMENTED: Get ratings for products from database (optimized batch query)
        from src.shared.database import get_connection
        ratings = []
        if products:
            conn = get_connection()
            cursor = conn.cursor()
            try:
                # Check if rating column exists
                cursor.execute("PRAGMA table_info(products)")
                columns = [col[1] for col in cursor.fetchall()]
                has_rating = 'rating' in columns
                
                if has_rating:
                    product_ids = [p.id for p in products if p.id]
                    if product_ids:
                        placeholders = ','.join(['?'] * len(product_ids))
                        cursor.execute(
                            f"SELECT id, COALESCE(rating, 0.0) FROM products WHERE id IN ({placeholders})",
                            product_ids
                        )
                        rating_map = {row[0]: float(row[1]) for row in cursor.fetchall()}
                        ratings = [rating_map.get(p.id, 0.0) if p.id else 0.0 for p in products]
                    else:
                        ratings = [0.0] * len(products)
                else:
                    # Rating column doesn't exist, use default values
                    ratings = [0.0] * len(products)
            finally:
                conn.close()
        else:
            ratings = []
        
        # Convert to DTOs with ratings
        product_dtos = ProductMapper.to_dto_list(products, ratings)
        
        # Calculate pagination
        total_pages = (total + limit - 1) // limit if total > 0 else 0
        current_page = (offset // limit) + 1
        
        return ProductListResponseDTO(
            data=product_dtos,
            total=total,
            page=current_page,
            limit=limit,
            total_pages=total_pages,
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving products: {str(e)}"
        )


@router.get("/{product_id}", response_model=ProductDTO, status_code=status.HTTP_200_OK)
async def get_product(product_id: int):
    """
    Get a single product by ID.
    
    Uses Clean Architecture: Endpoint -> Use Case -> Repository
    """
    try:
        use_case = GetProductByIdUseCase(_repository)
        product = use_case.execute(product_id)
        
        # ✅ IMPLEMENTED: Get rating for single product
        from src.shared.database import get_connection
        rating = 0.0
        if product.id:
            conn = get_connection()
            cursor = conn.cursor()
            try:
                # Check if rating column exists
                cursor.execute("PRAGMA table_info(products)")
                columns = [col[1] for col in cursor.fetchall()]
                has_rating = 'rating' in columns
                
                if has_rating:
                    cursor.execute("SELECT COALESCE(rating, 0.0) FROM products WHERE id = ?", (product.id,))
                    row = cursor.fetchone()
                    rating = float(row[0]) if row and row[0] is not None else 0.0
                else:
                    rating = 0.0  # Default if column doesn't exist
            finally:
                conn.close()
        
        return ProductMapper.to_dto(product, rating)
        
    except ProductNotFoundError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving product: {str(e)}"
        )


@router.post("/", response_model=ProductDTO, status_code=status.HTTP_201_CREATED)
async def create_product(product_data: CreateProductDTO):
    """
    Create a new product.
    
    Uses Clean Architecture: Endpoint -> Use Case -> Repository
    """
    try:
        use_case = CreateProductUseCase(_repository)
        product = use_case.execute(product_data)
        
        # ✅ IMPLEMENTED: Get rating for single product
        from src.shared.database import get_connection
        rating = 0.0
        if product.id:
            conn = get_connection()
            cursor = conn.cursor()
            try:
                # Check if rating column exists
                cursor.execute("PRAGMA table_info(products)")
                columns = [col[1] for col in cursor.fetchall()]
                has_rating = 'rating' in columns
                
                if has_rating:
                    cursor.execute("SELECT COALESCE(rating, 0.0) FROM products WHERE id = ?", (product.id,))
                    row = cursor.fetchone()
                    rating = float(row[0]) if row and row[0] is not None else 0.0
                else:
                    rating = 0.0  # Default if column doesn't exist
            finally:
                conn.close()
        
        return ProductMapper.to_dto(product, rating)
        
    except InvalidProductDataError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating product: {str(e)}"
        )


@router.put("/{product_id}", response_model=ProductDTO, status_code=status.HTTP_200_OK)
async def update_product(product_id: int, product_data: UpdateProductDTO):
    """
    Update an existing product.
    
    Uses Clean Architecture: Endpoint -> Use Case -> Repository
    """
    try:
        use_case = UpdateProductUseCase(_repository)
        product = use_case.execute(product_id, product_data)
        
        # ✅ IMPLEMENTED: Get rating for single product
        from src.shared.database import get_connection
        rating = 0.0
        if product.id:
            conn = get_connection()
            cursor = conn.cursor()
            try:
                # Check if rating column exists
                cursor.execute("PRAGMA table_info(products)")
                columns = [col[1] for col in cursor.fetchall()]
                has_rating = 'rating' in columns
                
                if has_rating:
                    cursor.execute("SELECT COALESCE(rating, 0.0) FROM products WHERE id = ?", (product.id,))
                    row = cursor.fetchone()
                    rating = float(row[0]) if row and row[0] is not None else 0.0
                else:
                    rating = 0.0  # Default if column doesn't exist
            finally:
                conn.close()
        
        return ProductMapper.to_dto(product, rating)
        
    except ProductNotFoundError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error updating product: {str(e)}"
        )


@router.delete("/{product_id}", status_code=status.HTTP_200_OK)
async def delete_product(product_id: int):
    """
    Delete a product (soft delete).
    
    Uses Clean Architecture: Endpoint -> Use Case -> Repository
    """
    try:
        use_case = DeleteProductUseCase(_repository)
        deleted = use_case.execute(product_id)
        
        if deleted:
            return {"message": "Product deleted successfully", "id": product_id}
        else:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with ID {product_id} not found"
            )
        
    except ProductNotFoundError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error deleting product: {str(e)}"
        )

