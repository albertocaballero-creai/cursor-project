"""
Authentication Data Transfer Objects
DTOs for authentication API communication
"""

from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime


class RegisterRequestDTO(BaseModel):
    """DTO for user registration"""
    
    email: EmailStr = Field(..., description="User email address")
    password: str = Field(..., min_length=8, description="User password (min 8 characters)")
    first_name: str = Field(..., min_length=1, max_length=100, description="User first name")
    last_name: str = Field(..., min_length=1, max_length=100, description="User last name")


class LoginRequestDTO(BaseModel):
    """DTO for user login"""
    
    email: EmailStr = Field(..., description="User email address")
    password: str = Field(..., description="User password")


class TokenResponseDTO(BaseModel):
    """DTO for token response"""
    
    access_token: str = Field(..., description="JWT access token")
    token_type: str = Field(default="bearer", description="Token type")
    expires_in: int = Field(..., description="Token expiration time in seconds")
    refresh_token: Optional[str] = Field(None, description="Refresh token (optional)")


class UserResponseDTO(BaseModel):
    """DTO for user information in responses"""
    
    id: int
    email: str
    first_name: str
    last_name: str
    full_name: str
    is_active: bool
    is_verified: bool
    created_at: datetime
    updated_at: datetime
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat() if v else None,
        }


class RegisterResponseDTO(BaseModel):
    """DTO for registration response"""
    
    user: UserResponseDTO
    token: TokenResponseDTO
    message: str = "User registered successfully"


class LoginResponseDTO(BaseModel):
    """DTO for login response"""
    
    user: UserResponseDTO
    token: TokenResponseDTO
    message: str = "Login successful"


class RefreshTokenRequestDTO(BaseModel):
    """DTO for refresh token request"""
    
    refresh_token: str = Field(..., description="Refresh token")


class ChangePasswordRequestDTO(BaseModel):
    """DTO for change password request"""
    
    current_password: str = Field(..., description="Current password")
    new_password: str = Field(..., min_length=8, description="New password (min 8 characters)")

