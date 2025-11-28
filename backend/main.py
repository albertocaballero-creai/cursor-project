from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from src.products.infrastructure.api import router as products_router
from src.users.infrastructure.api import router as auth_router
from src.shared.database import init_db

# FastAPI application configuration
app = FastAPI(
    title="E-commerce API",
    description="E-commerce API with Clean Architecture",
    version="1.0.0",
)

# CORS configuration (TODO: Make more restrictive in production)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # TODO: Configure specific origins in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers - using new Clean Architecture routes
app.include_router(products_router)
app.include_router(auth_router)

@app.get("/", tags=["General"])
async def root():
    """Root endpoint - basic health check"""
    return {
        "message": "E-commerce Legacy API",
        "status": "running",
        "version": "0.1.0"
    }

@app.get("/health", tags=["General"])
async def health_check():
    """Basic health check endpoint"""
    return {"status": "ok", "message": "API is running"}

if __name__ == "__main__":
    # Initialize database on startup
    print("🔧 Initializing database...")
    init_db()
    print("✅ Database initialized")
    
    # ❌ PROBLEMA: No configuración de production, no logging setup
    print("🚀 Starting E-commerce Legacy API...")
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,  # ❌ PROBLEMA: reload=True hardcodeado
        # ❌ PROBLEMA: No configuración de workers, no SSL
    )


