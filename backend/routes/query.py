"""
Query route for AssetBrain API.

Endpoints:
- POST /query    - Run a RAG query against all indexed documents
"""

import logging
from fastapi import APIRouter, HTTPException
from models.query_models import QueryRequest, QueryResponse
from services.rag_service import run_rag_query

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("", response_model=QueryResponse)
async def query_knowledge_base(request: QueryRequest):
    """
    Ask a natural language question about industrial assets and documents.
    Returns an AI-generated answer with source citations and confidence score.
    """
    if not request.question or not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    try:
        response = await run_rag_query(
            question=request.question.strip(),
            top_k=request.top_k,
            doc_filter=request.doc_filter,
        )
        return response
    except EnvironmentError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        logger.error(f"RAG query failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Query processing failed: {str(e)}")