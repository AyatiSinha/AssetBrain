"""
Citation Service for AssetBrain.

Transforms raw ChromaDB query results into structured CitationSource objects.
"""

from models.query_models import CitationSource
import math


def build_citations(
    chroma_results: dict,
    max_sources: int = 5,
    min_relevance: float = 0.0,
) -> list[CitationSource]:
    """
    Convert ChromaDB query results into CitationSource objects.

    ChromaDB returns cosine distance [0, 2], where 0 = identical.
    We convert to similarity score [0, 1] for display.
    """
    documents = chroma_results.get("documents", [[]])[0]
    metadatas = chroma_results.get("metadatas", [[]])[0]
    distances = chroma_results.get("distances", [[]])[0]

    citations = []
    seen_docs = {}  # deduplicate by (filename, page)

    for doc_text, meta, distance in zip(documents, metadatas, distances):
        if not meta:
            continue

        # Convert cosine distance to similarity (1 = perfect match)
        similarity = max(0.0, 1.0 - (distance / 2.0))

        if similarity < min_relevance:
            continue

        filename = meta.get("filename", "Unknown Document")
        page = meta.get("page", None)
        key = f"{filename}:{page}"

        # Deduplicate: keep highest-relevance chunk per (doc, page)
        if key in seen_docs:
            if similarity > seen_docs[key].relevance_score:
                seen_docs[key] = CitationSource(
                    document=filename,
                    page=page,
                    excerpt=_truncate_excerpt(doc_text),
                    relevance_score=round(similarity, 3),
                )
        else:
            seen_docs[key] = CitationSource(
                document=filename,
                page=page,
                excerpt=_truncate_excerpt(doc_text),
                relevance_score=round(similarity, 3),
            )

    # Sort by relevance descending and cap
    sorted_citations = sorted(seen_docs.values(), key=lambda c: c.relevance_score, reverse=True)
    return sorted_citations[:max_sources]


def _truncate_excerpt(text: str, max_len: int = 300) -> str:
    """Truncate excerpt for display without cutting mid-word."""
    if len(text) <= max_len:
        return text.strip()
    truncated = text[:max_len]
    # Cut at last space
    last_space = truncated.rfind(" ")
    if last_space > max_len * 0.8:
        truncated = truncated[:last_space]
    return truncated.strip() + "…"