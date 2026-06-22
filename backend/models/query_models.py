"""
Query models for AssetBrain API.
Defines request/response schemas for RAG queries and compliance checks.
"""

from pydantic import BaseModel, Field
from typing import Optional


class QueryRequest(BaseModel):
    """Input for the RAG /query endpoint."""
    question: str = Field(..., description="Natural language question about industrial assets")
    top_k: int = Field(5, description="Number of context chunks to retrieve from vector DB")
    doc_filter: Optional[str] = Field(None, description="Optional filename to scope search")


class CitationSource(BaseModel):
    """A single source citation returned with an answer."""
    document: str = Field(..., description="Original filename")
    page: Optional[int] = Field(None, description="Page number (if available)")
    excerpt: str = Field("", description="Relevant text excerpt from source")
    relevance_score: float = Field(0.0, description="Cosine similarity score 0-1")


class QueryResponse(BaseModel):
    """Full RAG response with answer, confidence, and citations."""
    answer: str
    confidence: int = Field(..., ge=0, le=100, description="Confidence score 0-100")
    sources: list[CitationSource]
    query_id: str = Field("", description="Unique query identifier for logging")


class ComplianceCheckRequest(BaseModel):
    """Request to run a compliance intelligence scan."""
    doc_ids: Optional[list[str]] = Field(None, description="Specific doc IDs to check. None = all docs.")
    regulation: Optional[str] = Field(None, description="Regulation focus e.g. OSHA, ISO 55001")


class ComplianceGap(BaseModel):
    """A single identified compliance gap."""
    severity: str = Field(..., description="'critical' | 'warning' | 'info'")
    category: str = Field(..., description="e.g. 'Documentation', 'Inspection', 'Maintenance'")
    description: str
    recommendation: str
    source_document: Optional[str] = None


class ComplianceCheckResponse(BaseModel):
    """Full compliance intelligence report."""
    total_gaps: int
    critical_count: int
    warning_count: int
    info_count: int
    gaps: list[ComplianceGap]
    summary: str
    audit_ready: bool