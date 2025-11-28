"""
JWT Service
Infrastructure service for JWT token creation and verification
"""

import jwt
import bcrypt
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
import os


class JWTService:
    """
    JWT Service for token management.
    
    Handles:
    - Token creation
    - Token verification
    - Password hashing
    - Password verification
    """
    
    def __init__(
        self,
        secret_key: Optional[str] = None,
        algorithm: str = "HS256",
        access_token_expire_minutes: int = 30,
    ):
        """
        Initialize JWT Service.
        
        Args:
            secret_key: JWT secret key (defaults to env var or hardcoded fallback)
            algorithm: JWT algorithm (default: HS256)
            access_token_expire_minutes: Token expiration time in minutes
        """
        self.secret_key = secret_key or os.getenv("JWT_SECRET_KEY") or "super-secret-key-change-in-production"
        self.algorithm = algorithm
        self.access_token_expire_minutes = access_token_expire_minutes
    
    def create_token(
        self,
        user_id: int,
        email: str,
        additional_claims: Optional[Dict[str, Any]] = None,
    ) -> str:
        """
        Create JWT access token.
        
        Args:
            user_id: User ID
            email: User email
            additional_claims: Optional additional claims to include
        
        Returns:
            JWT token string
        """
        expire = datetime.utcnow() + timedelta(minutes=self.access_token_expire_minutes)
        
        payload = {
            "sub": str(user_id),  # Subject (user ID)
            "email": email,
            "exp": expire,  # Expiration
            "iat": datetime.utcnow(),  # Issued at
        }
        
        # Add additional claims if provided
        if additional_claims:
            payload.update(additional_claims)
        
        token = jwt.encode(payload, self.secret_key, algorithm=self.algorithm)
        return token
    
    def verify_token(self, token: str) -> Dict[str, Any]:
        """
        Verify and decode JWT token.
        
        Args:
            token: JWT token string
        
        Returns:
            Decoded token payload
        
        Raises:
            jwt.ExpiredSignatureError: If token is expired
            jwt.InvalidTokenError: If token is invalid
        """
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            return payload
        except jwt.ExpiredSignatureError:
            raise ValueError("Token has expired")
        except jwt.InvalidTokenError as e:
            raise ValueError(f"Invalid token: {str(e)}")
    
    def get_user_id_from_token(self, token: str) -> int:
        """
        Extract user ID from token.
        
        Args:
            token: JWT token string
        
        Returns:
            User ID
        
        Raises:
            ValueError: If token is invalid or expired
        """
        payload = self.verify_token(token)
        user_id = payload.get("sub")
        if not user_id:
            raise ValueError("Token does not contain user ID")
        return int(user_id)
    
    def hash_password(self, plain_password: str) -> str:
        """
        Hash a plain password using bcrypt.
        
        Args:
            plain_password: Plain text password (must be bytes or str)
        
        Returns:
            Hashed password string
        """
        # Convert to bytes if string
        if isinstance(plain_password, str):
            plain_password = plain_password.encode('utf-8')
        
        # Generate salt and hash
        salt = bcrypt.gensalt()
        hashed = bcrypt.hashpw(plain_password, salt)
        
        # Return as string
        return hashed.decode('utf-8')
    
    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """
        Verify a plain password against a hashed password.
        
        Args:
            plain_password: Plain text password to verify
            hashed_password: Hashed password to compare against
        
        Returns:
            True if password matches, False otherwise
        """
        # Convert to bytes if strings
        if isinstance(plain_password, str):
            plain_password = plain_password.encode('utf-8')
        if isinstance(hashed_password, str):
            hashed_password = hashed_password.encode('utf-8')
        
        # Verify password
        return bcrypt.checkpw(plain_password, hashed_password)
    
    def create_refresh_token(
        self,
        user_id: int,
        email: str,
        expire_days: int = 7,
    ) -> str:
        """
        Create JWT refresh token (longer expiration).
        
        Args:
            user_id: User ID
            email: User email
            expire_days: Expiration time in days (default: 7)
        
        Returns:
            JWT refresh token string
        """
        expire = datetime.utcnow() + timedelta(days=expire_days)
        
        payload = {
            "sub": str(user_id),
            "email": email,
            "exp": expire,
            "iat": datetime.utcnow(),
            "type": "refresh",  # Token type
        }
        
        token = jwt.encode(payload, self.secret_key, algorithm=self.algorithm)
        return token
    
    def verify_refresh_token(self, token: str) -> Dict[str, Any]:
        """
        Verify refresh token.
        
        Args:
            token: Refresh token string
        
        Returns:
            Decoded token payload
        
        Raises:
            ValueError: If token is invalid or not a refresh token
        """
        payload = self.verify_token(token)
        
        if payload.get("type") != "refresh":
            raise ValueError("Token is not a refresh token")
        
        return payload

