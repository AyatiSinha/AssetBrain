"""
Document models for AssetBrain API.
Defines schemas for document upload responses and metadata.
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class DocumentUploadResponse(BaseModel):
    """Response returned after a successful document upload and processing."""
    status: str = Field(..., description="'success' or 'error'")
    filename: str = Field(..., description="Original filename")
    file_id: str = Field(..., description="Unique identifier for this document")
    pages: int = Field(..., description="Total page count (PDF) or estimated chunks")
    chunks: int = Field(..., description="Number of text chunks stored in vector DB")
    doc_type: str = Field(..., description="Detected document type: pdf, docx, txt")
    ocr_used: bool = Field(False, description="Whether OCR was needed for this document")
    message: str = Field("", description="Optional informational message")


class DocumentMeta(BaseModel):
    """Metadata stored alongside each document in the system."""
    file_id: str
    filename: str
    doc_type: str
    pages: int
    chunks: int
    ocr_used: bool
    uploaded_at: datetime = Field(default_factory=datetime.utcnow)
    tags: list[str] = Field(default_factory=list)


class DocumentListResponse(BaseModel):
    """Response for listing all ingested documents."""
    total: int
    documents: list[DocumentMeta]


class SampleDocumentSeed(BaseModel):
    """Used internally to seed demo documents."""
    title: str
    doc_type: str  # "maintenance_manual" | "sop" | "inspection_report" | "compliance_checklist"
    content: str