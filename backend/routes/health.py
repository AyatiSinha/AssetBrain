"""
Health check route for AssetBrain API.
"""

from fastapi import APIRouter
from vector_store.chroma_manager import ChromaManager

router = APIRouter()


@router.get("")
async def health_check():
    """Basic health check - returns API status and vector store stats."""
    try:
        chunk_count = ChromaManager.total_chunks()
        doc_count = len(ChromaManager.list_unique_files())
        chroma_ok = True
    except Exception as e:
        chunk_count = 0
        doc_count = 0
        chroma_ok = False

    return {
        "status": "running",
        "version": "1.0.0",
        "chroma_connected": chroma_ok,
        "documents_indexed": doc_count,
        "total_chunks": chunk_count,
    }