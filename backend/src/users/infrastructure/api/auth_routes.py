"""
Authentication API Routes
FastAPI endpoints for authentication - Clean Architecture implementation
"""

from fastapi import APIRouter, HTTPException, Depends, status, Header
from typing import Optional
from ...application.dto.auth_dto import (
    RegisterRequestDTO,
    LoginRequestDTO,
    RegisterResponseDTO,
    LoginResponseDTO,
    TokenResponseDTO,
    UserResponseDTO,
    RefreshTokenRequestDTO,
)
from ...application.use_cases.register_user import RegisterUserUseCase
from ...application.use_cases.login_user import LoginUserUseCase
from ...application.use_cases.get_current_user import GetCurrentUserUseCase
from ...application.mappers.user_mapper import UserMapper
from ...domain.exceptions.user_already_exists import UserAlreadyExistsError
from ...domain.exceptions.invalid_credentials import InvalidCredentialsError
from ...domain.exceptions.user_not_found import UserNotFoundError
from ..database.repositories.sqlite_user_repository import SQLiteUserRepository
from ..services.jwt_service import JWTService

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

# Initialize services (in production, use dependency injection)
_user_repository = SQLiteUserRepository()
_jwt_service = JWTService()


def get_authorization_token(authorization: Optional[str] = Header(None)) -> str:
    """
    Extract token from Authorization header.
    
    Args:
        authorization: Authorization header value (format: "Bearer <token>")
    
    Returns:
        JWT token string
    
    Raises:
        HTTPException: If authorization header is missing or invalid
    """
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization header missing",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    try:
        scheme, token = authorization.split()
        if scheme.lower() != "bearer":
            raise ValueError("Invalid authorization scheme")
        return token
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authorization header format. Expected: Bearer <token>",
            headers={"WWW-Authenticate": "Bearer"},
        )


@router.post("/register", response_model=RegisterResponseDTO, status_code=status.HTTP_201_CREATED)
async def register(user_data: RegisterRequestDTO):
    """
    Register a new user.
    
    Uses Clean Architecture: Endpoint -> Use Case -> Repository
    """
    try:
        use_case = RegisterUserUseCase(_user_repository, _jwt_service)
        user = use_case.execute(user_data)
        
        # Create access token
        access_token = _jwt_service.create_token(
            user_id=user.id,
            email=user.email.value,
        )
        
        # Create refresh token
        refresh_token = _jwt_service.create_refresh_token(
            user_id=user.id,
            email=user.email.value,
        )
        
        # Convert to DTOs
        user_dto = UserMapper.to_dto(user)
        token_dto = TokenResponseDTO(
            access_token=access_token,
            token_type="bearer",
            expires_in=_jwt_service.access_token_expire_minutes * 60,
            refresh_token=refresh_token,
        )
        
        return RegisterResponseDTO(
            user=user_dto,
            token=token_dto,
            message="User registered successfully",
        )
        
    except UserAlreadyExistsError as e:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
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
            detail=f"Error registering user: {str(e)}"
        )


@router.post("/login", response_model=LoginResponseDTO, status_code=status.HTTP_200_OK)
async def login(credentials: LoginRequestDTO):
    """
    Login user and get access token.
    
    Uses Clean Architecture: Endpoint -> Use Case -> Repository
    """
    try:
        use_case = LoginUserUseCase(_user_repository, _jwt_service)
        user, access_token = use_case.execute(credentials)
        
        # Create refresh token
        refresh_token = _jwt_service.create_refresh_token(
            user_id=user.id,
            email=user.email.value,
        )
        
        # Convert to DTOs
        user_dto = UserMapper.to_dto(user)
        token_dto = TokenResponseDTO(
            access_token=access_token,
            token_type="bearer",
            expires_in=_jwt_service.access_token_expire_minutes * 60,
            refresh_token=refresh_token,
        )
        
        return LoginResponseDTO(
            user=user_dto,
            token=token_dto,
            message="Login successful",
        )
        
    except InvalidCredentialsError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
            headers={"WWW-Authenticate": "Bearer"},
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error during login: {str(e)}"
        )


@router.post("/refresh", response_model=TokenResponseDTO, status_code=status.HTTP_200_OK)
async def refresh_token(request: RefreshTokenRequestDTO):
    """
    Refresh access token using refresh token.
    
    Uses Clean Architecture: Endpoint -> Service
    """
    try:
        # Verify refresh token
        try:
            payload = _jwt_service.verify_refresh_token(request.refresh_token)
        except (ValueError, Exception) as e:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Invalid or expired refresh token: {str(e)}",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Get user to verify it still exists
        user_id = payload.get("user_id")
        user = _user_repository.find_by_id(user_id)
        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found or inactive",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Create new access token
        new_access_token = _jwt_service.create_token(
            user_id=user.id,
            email=user.email.value,
        )
        
        # Optionally create new refresh token (rotate refresh tokens for security)
        new_refresh_token = _jwt_service.create_refresh_token(
            user_id=user.id,
            email=user.email.value,
        )
        
        return TokenResponseDTO(
            access_token=new_access_token,
            token_type="bearer",
            expires_in=_jwt_service.access_token_expire_minutes * 60,
            refresh_token=new_refresh_token,
        )
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
            headers={"WWW-Authenticate": "Bearer"},
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error refreshing token: {str(e)}"
        )


@router.get("/me", response_model=UserResponseDTO, status_code=status.HTTP_200_OK)
async def get_current_user(token: str = Depends(get_authorization_token)):
    """
    Get current authenticated user.
    
    Uses Clean Architecture: Endpoint -> Use Case -> Repository
    """
    try:
        use_case = GetCurrentUserUseCase(_user_repository, _jwt_service)
        user = use_case.execute(token)
        
        return UserMapper.to_dto(user)
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
            headers={"WWW-Authenticate": "Bearer"},
        )
    except UserNotFoundError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error getting current user: {str(e)}"
        )

