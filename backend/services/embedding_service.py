"""
Embedding Service for AssetBrain.

Handles batch embedding of text chunks with rate-limit retry logic.
Uses Gemini text-embedding-004 (768-dim).
"""

import logging
import time
from services.gemini_service import get_embedding

logger = logging.getLogger(__name__)

# Gemini free tier: 1500 requests/min for embeddings
# We process in small batches with delays to avoid 429s
BATCH_SIZE = 50
BATCH_DELAY_SECONDS = 1.0
MAX_RETRIES = 3


def embed_chunks(chunks: list[str]) -> list[list[float]]:
    """
    Embed a list of text chunks.
    Returns a list of embedding vectors in the same order.
    """
    embeddings = []
    total = len(chunks)
    logger.info(f"Embedding {total} chunks...")

    for i in range(0, total, BATCH_SIZE):
        batch = chunks[i : i + BATCH_SIZE]
        batch_embeddings = _embed_batch_with_retry(batch)
        embeddings.extend(batch_embeddings)

        if i + BATCH_SIZE < total:
            time.sleep(BATCH_DELAY_SECONDS)

        logger.info(f"  Embedded {min(i + BATCH_SIZE, total)}/{total} chunks")

    return embeddings


def _embed_batch_with_retry(chunks: list[str]) -> list[list[float]]:
    """Embed a single batch, retrying on transient errors."""
    embeddings = []
    for chunk in chunks:
        for attempt in range(MAX_RETRIES):
            try:
                emb = get_embedding(chunk)
                embeddings.append(emb)
                break
            except Exception as e:
                if attempt < MAX_RETRIES - 1:
                    wait = 2 ** attempt  # exponential backoff: 1s, 2s, 4s
                    logger.warning(f"Embedding attempt {attempt+1} failed: {e}. Retrying in {wait}s...")
                    time.sleep(wait)
                else:
                    logger.error(f"All embedding attempts failed for chunk: {chunk[:80]}...")
                    # Return zero vector as fallback so pipeline doesn't break
                    embeddings.append([0.0] * 768)
    return embeddings