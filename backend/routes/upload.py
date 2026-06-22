"""
Upload route for AssetBrain API.

Endpoints:
- POST /upload          - Upload and ingest a document
- GET  /upload/list     - List all indexed documents
- DELETE /upload/{id}   - Remove a document
- POST /upload/seed     - Seed demo documents
"""

import os
import uuid
import json
import logging
from pathlib import Path
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
import aiofiles

from models.document_models import DocumentUploadResponse, DocumentListResponse, DocumentMeta
from services.document_service import extract_text, chunk_text, generate_chunk_ids, build_chunk_metadata
from services.embedding_service import embed_chunks
from vector_store.chroma_manager import ChromaManager

logger = logging.getLogger(__name__)
router = APIRouter()

UPLOAD_DIR = "uploads"
META_FILE = "uploads/document_meta.json"
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc", ".txt"}
MAX_FILE_SIZE_MB = 50


# ---------------------------------------------------------------------------
# Metadata persistence (simple JSON file - fine for hackathon)
# ---------------------------------------------------------------------------

def _load_meta() -> dict[str, dict]:
    if os.path.exists(META_FILE):
        try:
            with open(META_FILE) as f:
                return json.load(f)
        except Exception:
            return {}
    return {}


def _save_meta(meta: dict[str, dict]):
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    with open(META_FILE, "w") as f:
        json.dump(meta, f, indent=2, default=str)


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.post("", response_model=DocumentUploadResponse)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
):
    """
    Upload an industrial document (PDF, DOCX, TXT).
    Extracts text, chunks, embeds, and stores in ChromaDB.
    """
    # Validate extension
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Allowed: {', '.join(ALLOWED_EXTENSIONS)}",
        )

    # Generate unique file ID
    file_id = str(uuid.uuid4())[:12]
    safe_filename = f"{file_id}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, safe_filename)

    # Save file to disk
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    try:
        async with aiofiles.open(file_path, "wb") as out:
            content = await file.read()
            await out.write(content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    # Check size
    size_mb = os.path.getsize(file_path) / (1024 * 1024)
    if size_mb > MAX_FILE_SIZE_MB:
        os.remove(file_path)
        raise HTTPException(status_code=413, detail=f"File too large ({size_mb:.1f}MB). Max {MAX_FILE_SIZE_MB}MB.")

    # Extract text
    try:
        full_text, page_count, ocr_used = extract_text(file_path, file.filename)
    except Exception as e:
        os.remove(file_path)
        raise HTTPException(status_code=422, detail=f"Text extraction failed: {str(e)}")

    if not full_text.strip():
        os.remove(file_path)
        raise HTTPException(status_code=422, detail="No text could be extracted from this document.")

    # Chunk
    chunks = chunk_text(full_text)
    if not chunks:
        raise HTTPException(status_code=422, detail="Document produced no usable text chunks.")

    # Embed
    try:
        embeddings = embed_chunks(chunks)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Embedding failed: {str(e)}")

    # Build IDs and metadata
    chunk_ids = generate_chunk_ids(file_id, chunks)
    metadatas = [
        build_chunk_metadata(
            file_id=file_id,
            filename=file.filename,
            doc_type=ext.lstrip("."),
            chunk_index=i,
            total_chunks=len(chunks),
        )
        for i in range(len(chunks))
    ]

    # Store in ChromaDB
    ChromaManager.upsert_chunks(chunk_ids, embeddings, chunks, metadatas)

    # Persist document metadata
    all_meta = _load_meta()
    all_meta[file_id] = {
        "file_id": file_id,
        "filename": file.filename,
        "doc_type": ext.lstrip("."),
        "pages": page_count,
        "chunks": len(chunks),
        "ocr_used": ocr_used,
        "uploaded_at": datetime.utcnow().isoformat(),
        "tags": [],
    }
    _save_meta(all_meta)

    logger.info(f"Ingested '{file.filename}': {page_count} pages, {len(chunks)} chunks, OCR={ocr_used}")

    return DocumentUploadResponse(
        status="success",
        filename=file.filename,
        file_id=file_id,
        pages=page_count,
        chunks=len(chunks),
        doc_type=ext.lstrip("."),
        ocr_used=ocr_used,
        message=f"Successfully indexed {len(chunks)} chunks from {page_count} pages.",
    )


@router.get("/list", response_model=DocumentListResponse)
async def list_documents():
    """Return metadata for all ingested documents."""
    all_meta = _load_meta()
    docs = [DocumentMeta(**v) for v in all_meta.values()]
    docs.sort(key=lambda d: d.uploaded_at, reverse=True)
    return DocumentListResponse(total=len(docs), documents=docs)


@router.delete("/{file_id}")
async def delete_document(file_id: str):
    """Remove a document and all its chunks from the vector store."""
    all_meta = _load_meta()
    if file_id not in all_meta:
        raise HTTPException(status_code=404, detail=f"Document '{file_id}' not found.")

    doc = all_meta[file_id]
    deleted_chunks = ChromaManager.delete_by_file_id(file_id)
    del all_meta[file_id]
    _save_meta(all_meta)

    return {
        "status": "deleted",
        "file_id": file_id,
        "filename": doc["filename"],
        "chunks_removed": deleted_chunks,
    }


@router.post("/seed")
async def seed_demo_documents():
    """
    Seed the system with sample industrial documents so the demo
    works out-of-the-box without real uploads.
    """
    from services.seed_service import seed_sample_documents
    result = await seed_sample_documents()
    return result