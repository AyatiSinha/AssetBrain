"""
RAG Service for AssetBrain.

Orchestrates the full Retrieve-Augment-Generate pipeline:
1. Embed query
2. Retrieve relevant chunks from ChromaDB
3. Build context
4. Generate answer with Gemini
5. Return answer + confidence + citations
"""

import logging
import uuid

from services.gemini_service import get_query_embedding, generate_rag_answer
from services.citation_service import build_citations
from vector_store.chroma_manager import ChromaManager
from models.query_models import QueryResponse, CitationSource

logger = logging.getLogger(__name__)


async def run_rag_query(
    question: str,
    top_k: int = 5,
    doc_filter: str | None = None,
) -> QueryResponse:
    """
    Full RAG pipeline for a user question.
    Returns a QueryResponse with answer, confidence, and citations.
    """
    # 1. Embed the question
    logger.info(f"RAG query: {question[:80]}...")
    query_embedding = get_query_embedding(question)

    # 2. Build optional filter
    where_filter = None
    if doc_filter:
        where_filter = {"filename": {"$eq": doc_filter}}

    # 3. Retrieve relevant chunks
    total_in_db = ChromaManager.total_chunks()
    if total_in_db == 0:
        return QueryResponse(
            answer="No documents have been uploaded yet. Please upload industrial documents first to enable AI-powered Q&A.",
            confidence=0,
            sources=[],
            query_id=str(uuid.uuid4()),
        )

    chroma_results = ChromaManager.query(
        query_embedding=query_embedding,
        n_results=min(top_k, total_in_db),
        where=where_filter,
    )

    # 4. Extract chunks and doc names for context
    raw_chunks = chroma_results.get("documents", [[]])[0]
    raw_metas = chroma_results.get("metadatas", [[]])[0]
    doc_names = [m.get("filename", "Unknown") for m in raw_metas if m]

    if not raw_chunks:
        return QueryResponse(
            answer="I could not find relevant information in the uploaded documents to answer this question.",
            confidence=10,
            sources=[],
            query_id=str(uuid.uuid4()),
        )

    # 5. Generate answer
    answer, confidence = generate_rag_answer(
        question=question,
        context_chunks=raw_chunks,
        doc_names=doc_names,
    )

    # 6. Build citations
    citations = build_citations(chroma_results, max_sources=5)

    return QueryResponse(
        answer=answer,
        confidence=confidence,
        sources=citations,
        query_id=str(uuid.uuid4()),
    )