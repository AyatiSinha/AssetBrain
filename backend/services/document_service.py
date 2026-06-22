"""
Document Service for AssetBrain.

Handles:
- PDF text extraction via PyMuPDF
- OCR fallback via Tesseract (pytesseract + pdf2image)
- DOCX extraction via python-docx
- Plain text reading
- Text chunking with overlap
"""

import os
import io
import logging
import hashlib
import re
from typing import Optional

logger = logging.getLogger(__name__)

# Chunk configuration
CHUNK_SIZE = 600       # characters per chunk
CHUNK_OVERLAP = 100    # overlap between chunks


# ---------------------------------------------------------------------------
# Text extraction
# ---------------------------------------------------------------------------

def extract_text_from_pdf(file_path: str) -> tuple[str, int, bool]:
    """
    Extract text from a PDF file.
    Returns (full_text, page_count, ocr_used).
    Falls back to OCR if PyMuPDF finds no text.
    """
    import fitz  # PyMuPDF

    ocr_used = False
    page_count = 0
    texts = []

    with fitz.open(file_path) as doc:
        page_count = len(doc)
        for page in doc:
            text = page.get_text("text")
            texts.append(text)

    full_text = "\n\n".join(texts).strip()

    # If barely any text was extracted, fall back to OCR
    if len(full_text) < 100 * page_count:
        logger.info(f"Low text yield from PyMuPDF for {file_path}, attempting OCR...")
        full_text, ocr_used = _ocr_pdf(file_path)

    return full_text, page_count, ocr_used


def _ocr_pdf(file_path: str) -> tuple[str, bool]:
    """
    Run Tesseract OCR on each page of a PDF.
    Requires: pdf2image + tesseract system binary.
    """
    try:
        import pytesseract
        from pdf2image import convert_from_path

        images = convert_from_path(file_path, dpi=200)
        texts = []
        for img in images:
            text = pytesseract.image_to_string(img, lang="eng")
            texts.append(text)
        return "\n\n".join(texts).strip(), True
    except ImportError:
        logger.warning("pdf2image / pytesseract not available. Skipping OCR.")
        return "", False
    except Exception as e:
        logger.error(f"OCR failed: {e}")
        return "", False


def extract_text_from_docx(file_path: str) -> tuple[str, int, bool]:
    """Extract text from a .docx file. Returns (text, estimated_pages, False)."""
    try:
        from docx import Document
        doc = Document(file_path)
        paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
        full_text = "\n\n".join(paragraphs)
        # Estimate pages: ~300 words per page
        words = len(full_text.split())
        pages = max(1, words // 300)
        return full_text, pages, False
    except Exception as e:
        logger.error(f"DOCX extraction failed: {e}")
        return "", 1, False


def extract_text_from_txt(file_path: str) -> tuple[str, int, bool]:
    """Read plain text file. Returns (text, estimated_pages, False)."""
    try:
        with open(file_path, "r", encoding="utf-8", errors="replace") as f:
            text = f.read()
        pages = max(1, len(text) // 3000)
        return text, pages, False
    except Exception as e:
        logger.error(f"TXT read failed: {e}")
        return "", 1, False


def extract_text(file_path: str, filename: str) -> tuple[str, int, bool]:
    """
    Route to the correct extractor based on file extension.
    Returns (text, page_count, ocr_used).
    """
    ext = os.path.splitext(filename)[1].lower()
    if ext == ".pdf":
        return extract_text_from_pdf(file_path)
    elif ext in (".docx", ".doc"):
        return extract_text_from_docx(file_path)
    elif ext == ".txt":
        return extract_text_from_txt(file_path)
    else:
        # Best-effort: try as text
        return extract_text_from_txt(file_path)


# ---------------------------------------------------------------------------
# Text chunking
# ---------------------------------------------------------------------------

def clean_text(text: str) -> str:
    """Normalise whitespace and remove non-printable characters."""
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"[^\x20-\x7E\n]", " ", text)
    return text.strip()


def chunk_text(text: str, chunk_size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP) -> list[str]:
    """
    Split text into overlapping chunks for embedding.
    Attempts to split on sentence boundaries where possible.
    """
    text = clean_text(text)
    if not text:
        return []

    # Split on sentences
    sentences = re.split(r"(?<=[.!?])\s+", text)
    chunks = []
    current = ""

    for sentence in sentences:
        if len(current) + len(sentence) <= chunk_size:
            current += (" " if current else "") + sentence
        else:
            if current:
                chunks.append(current.strip())
            # Start new chunk with overlap from previous
            if len(current) > overlap:
                current = current[-overlap:] + " " + sentence
            else:
                current = sentence

    if current.strip():
        chunks.append(current.strip())

    # Filter out tiny chunks
    return [c for c in chunks if len(c) > 30]


def generate_chunk_ids(file_id: str, chunks: list[str]) -> list[str]:
    """Generate stable, unique IDs for each chunk."""
    ids = []
    for i, chunk in enumerate(chunks):
        content_hash = hashlib.md5(chunk.encode()).hexdigest()[:8]
        ids.append(f"{file_id}_chunk_{i:04d}_{content_hash}")
    return ids


def build_chunk_metadata(
    file_id: str,
    filename: str,
    doc_type: str,
    chunk_index: int,
    total_chunks: int,
    page_hint: Optional[int] = None,
) -> dict:
    """Build metadata dict stored alongside each chunk in ChromaDB."""
    return {
        "file_id": file_id,
        "filename": filename,
        "doc_type": doc_type,
        "chunk_index": chunk_index,
        "total_chunks": total_chunks,
        "page": page_hint or (chunk_index // 3 + 1),  # rough page estimate
    }