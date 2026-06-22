"""
AssetBrain - Industrial Knowledge Intelligence Platform
FastAPI Backend Entry Point
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from routes.health import router as health_router
from routes.upload import router as upload_router
from routes.query import router as query_router
from routes.compliance import router as compliance_router

# Ensure uploads directory exists
os.makedirs("uploads", exist_ok=True)

app = FastAPI(
    title="AssetBrain API",
    description="Industrial Knowledge Intelligence Platform - Backend API",
    version="1.0.0",
)

# CORS - allow Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        os.getenv("FRONTEND_URL", "http://localhost:3000"),
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for uploads (optional debug access)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Register routers
app.include_router(health_router, prefix="/health", tags=["Health"])
app.include_router(upload_router, prefix="/upload", tags=["Documents"])
app.include_router(query_router, prefix="/query", tags=["RAG Query"])
app.include_router(compliance_router, prefix="/compliance", tags=["Compliance"])


@app.get("/")
async def root():
    return {
        "name": "AssetBrain API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }