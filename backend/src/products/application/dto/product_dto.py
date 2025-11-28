"""
Product Data Transfer Objects
DTOs for API communication
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from decimal import Decimal


class ProductDTO(BaseModel):
    """Product Data Transfer Object for responses"""
    
    id: Optional[int] = None
    name: str
    price: Decimal = Field(..., description="Product price")
    stock: int = Field(..., ge=0, description="Available stock")
    category: str = Field(..., description="Product category")
    description: Optional[str] = None
    is_active: bool = True
    rating: Optional[float] = Field(None, ge=0.0, le=5.0, description="Product rating (0-5)")
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat() if v else None,
            Decimal: lambda v: float(v),
        }


class CreateProductDTO(BaseModel):
    """DTO for creating a product"""
    
    name: str = Field(..., min_length=1, max_length=255)
    price: Decimal = Field(..., gt=0, description="Product price (must be positive)")
    stock: int = Field(..., ge=0, description="Initial stock (must be non-negative)")
    category: str = Field(..., min_length=1, description="Product category")
    description: Optional[str] = Field(None, max_length=1000)
    is_active: Optional[bool] = Field(default=True)


class UpdateProductDTO(BaseModel):
    """DTO for updating a product"""
    
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    price: Optional[Decimal] = Field(None, gt=0)
    stock: Optional[int] = Field(None, ge=0)
    category: Optional[str] = Field(None, min_length=1)
    description: Optional[str] = Field(None, max_length=1000)
    is_active: Optional[bool] = None


class ProductListResponseDTO(BaseModel):
    """DTO for paginated product list response"""
    
    data: list[ProductDTO]
    total: int = Field(..., description="Total number of products")
    page: int = Field(..., ge=1, description="Current page number")
    limit: int = Field(..., ge=1, description="Items per page")
    total_pages: int = Field(..., ge=0, description="Total number of pages")


class ProductFiltersDTO(BaseModel):
    """DTO for product filters"""
    
    category: Optional[str] = None
    min_price: Optional[Decimal] = Field(None, ge=0)
    max_price: Optional[Decimal] = Field(None, ge=0)
    search: Optional[str] = None
    is_active: Optional[bool] = True
    limit: int = Field(20, ge=1, le=100)
    offset: int = Field(0, ge=0)
    sort_by: Optional[str] = Field(None, description="Field to sort by: name, price, or createdAt")
    sort_order: Optional[str] = Field(None, description="Sort order: asc or desc")
    
    def to_domain_filters(self) -> dict:
        """Convert to domain filter dictionary"""
        return {
            "category": self.category,
            "min_price": float(self.min_price) if self.min_price else None,
            "max_price": float(self.max_price) if self.max_price else None,
            "search": self.search,
            "is_active": self.is_active,
            "limit": self.limit,
            "offset": self.offset,
            "sort_by": self.sort_by,
            "sort_order": self.sort_order,
        }

