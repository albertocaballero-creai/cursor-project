"""
Application configuration.

✅ IMPROVED: Environment variable support added
⚠️  TODO: Consider Pydantic BaseSettings for full validation in future
"""

import os
from typing import Optional

class Settings:
    """
    Application settings.
    
    ✅ IMPROVED: Environment variable support via get_settings()
    ⚠️  TODO: Consider Pydantic BaseSettings for full validation
    """
    
    # Database settings (can be overridden via DATABASE_URL env var)
    DATABASE_URL: str = "ecommerce.db"
    
    # JWT settings (can be overridden via JWT_SECRET_KEY env var)
    # ⚠️  WARNING: Set JWT_SECRET_KEY env var in production!
    JWT_SECRET_KEY: str = "super-secret-key-that-should-not-be-hardcoded"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # CORS settings (permissive for development)
    # ⚠️  TODO: Restrict CORS_ORIGINS in production
    CORS_ORIGINS: list = ["*"]
    CORS_ALLOW_CREDENTIALS: bool = True
    CORS_ALLOW_METHODS: list = ["*"]
    CORS_ALLOW_HEADERS: list = ["*"]
    
    # API settings
    API_TITLE: str = "E-commerce API"
    API_DESCRIPTION: str = "E-commerce API"
    API_VERSION: str = "0.1.0"
    
    # Debug mode (can be overridden via DEBUG env var)
    DEBUG: bool = True
    
    # Server settings (development defaults)
    # ⚠️  TODO: Use more restrictive settings in production
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    RELOAD: bool = True
    
    # Logging configuration
    LOG_LEVEL: str = "INFO"
    
    # File upload settings
    MAX_FILE_SIZE: int = 10 * 1024 * 1024  # 10MB
    UPLOAD_DIRECTORY: str = "uploads/"
    
    # Future features (email, payment gateway, etc.)
    # Can be added when needed

def get_settings() -> Settings:
    """
    Get application settings.
    
    ✅ IMPROVED: Environment variable support added
    ⚠️  TODO: Add Pydantic BaseSettings for full validation
    """
    settings = Settings()
    
    # ✅ IMPROVED: Override with environment variables
    settings.DATABASE_URL = os.getenv("DATABASE_URL", settings.DATABASE_URL)
    settings.JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", settings.JWT_SECRET_KEY)
    settings.DEBUG = os.getenv("DEBUG", str(settings.DEBUG)).lower() in ("true", "1", "yes")
    
    return settings

def get_database_url() -> str:
    """
    Get database URL.
    
    ✅ IMPROVED: Reads from environment variable with fallback
    """
    # ✅ IMPROVED: Read from environment first
    db_url = os.getenv("DATABASE_URL")
    if not db_url:
        db_url = get_settings().DATABASE_URL
    
    return db_url

def get_jwt_secret() -> str:
    """
    Get JWT secret key.
    
    ✅ IMPROVED: Reads from environment variable with fallback
    ⚠️  TODO: Add secret rotation and better secrets management
    """
    # ✅ IMPROVED: Read from environment first
    secret = os.getenv("JWT_SECRET_KEY")
    if not secret:
        print("⚠️  WARNING: Using hardcoded JWT secret key! Set JWT_SECRET_KEY env var for production.")
        secret = Settings.JWT_SECRET_KEY
    
    return secret

def is_development() -> bool:
    """
    Check if running in development mode.
    
    ✅ IMPROVED: Reads from environment variable
    """
    # ✅ IMPROVED: Read from environment first
    env_debug = os.getenv("DEBUG", "").lower()
    if env_debug in ("true", "1", "yes"):
        return True
    if env_debug in ("false", "0", "no"):
        return False
    return get_settings().DEBUG

def is_production() -> bool:
    """Check if running in production mode"""
    return not is_development()

# Global settings instance
settings = get_settings()

"""
Future improvements (optional):
- Use Pydantic BaseSettings for full validation
- Enhanced environment variables validation
- Better secrets management (e.g., AWS Secrets Manager)
- Environment-specific configurations (dev/staging/prod)
- Settings caching and validation
- Configuration documentation

✅ IMPROVED: Basic environment variable support added
"""


