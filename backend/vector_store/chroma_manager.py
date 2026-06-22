"""
ChromaDB Vector Store Manager for AssetBrain.

Handles:
- Collection initialization
- Embedding storage (upsert)
- Semantic retrieval
- Document deletion
- Stats
"""

import chromadb
from chromadb.config import Settings
import os
import logging
from typing import Optional

logger = logging.getLogger(__name__)

# Persist data to disk so it survives server restarts
CHROMA_PERSIST_DIR = os.getenv("CHROMA_PERSIST_DIR", "./chroma_db")


class ChromaManager:
    """Singleton-style manager wrapping a persistent ChromaDB client."""

    _client: Optional[chromadb.PersistentClient] = None
    _collection = None
    COLLECTION_NAME = "assetbrain_docs"

    @classmethod
    def get_client(cls) -> chromadb.PersistentClient:
        if cls._client is None:
            os.makedirs(CHROMA_PERSIST_DIR, exist_ok=True)
            cls._client = chromadb.PersistentClient(path=CHROMA_PERSIST_DIR)
            logger.info(f"ChromaDB client initialized at {CHROMA_PERSIST_DIR}")
        return cls._client

    @classmethod
    def get_collection(cls):
        """Get or create the main document collection."""
        if cls._collection is None:
            client = cls.get_client()
            cls._collection = client.get_or_create_collection(
                name=cls.COLLECTION_NAME,
                metadata={"hnsw:space": "cosine"},
            )
            logger.info(f"ChromaDB collection '{cls.COLLECTION_NAME}' ready. Count: {cls._collection.count()}")
        return cls._collection

    @classmethod
    def upsert_chunks(
        cls,
        chunk_ids: list[str],
        embeddings: list[list[float]],
        documents: list[str],
        metadatas: list[dict],
    ) -> None:
        """Store or update chunks in the vector store."""
        collection = cls.get_collection()
        collection.upsert(
            ids=chunk_ids,
            embeddings=embeddings,
            documents=documents,
            metadatas=metadatas,
        )
        logger.info(f"Upserted {len(chunk_ids)} chunks into ChromaDB")

    @classmethod
    def query(
        cls,
        query_embedding: list[float],
        n_results: int = 5,
        where: Optional[dict] = None,
    ) -> dict:
        """
        Run semantic search against stored chunks.
        Returns ChromaDB results dict with ids, documents, metadatas, distances.
        """
        collection = cls.get_collection()
        kwargs = {
            "query_embeddings": [query_embedding],
            "n_results": min(n_results, max(collection.count(), 1)),
            "include": ["documents", "metadatas", "distances"],
        }
        if where:
            kwargs["where"] = where

        results = collection.query(**kwargs)
        return results

    @classmethod
    def delete_by_file_id(cls, file_id: str) -> int:
        """Remove all chunks belonging to a given file_id. Returns count deleted."""
        collection = cls.get_collection()
        existing = collection.get(where={"file_id": file_id})
        ids_to_delete = existing.get("ids", [])
        if ids_to_delete:
            collection.delete(ids=ids_to_delete)
            logger.info(f"Deleted {len(ids_to_delete)} chunks for file_id={file_id}")
        return len(ids_to_delete)

    @classmethod
    def total_chunks(cls) -> int:
        """Return total number of stored chunks."""
        return cls.get_collection().count()

    @classmethod
    def list_unique_files(cls) -> list[str]:
        """Return list of unique filenames stored in the collection."""
        collection = cls.get_collection()
        if collection.count() == 0:
            return []
        # Fetch all metadatas (limited - fine for hackathon scale)
        results = collection.get(include=["metadatas"])
        filenames = set()
        for meta in results.get("metadatas", []):
            if meta and "filename" in meta:
                filenames.add(meta["filename"])
        return list(filenames)