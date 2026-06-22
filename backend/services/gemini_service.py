"""
Gemini Service for AssetBrain.

Handles:
- Text embedding via text-embedding-004
- Answer generation via gemini-2.5-flash
- Confidence score extraction
"""

import os
import logging
import google.generativeai as genai
from typing import Optional

logger = logging.getLogger(__name__)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
EMBEDDING_MODEL = "models/text-embedding-004"
GENERATION_MODEL = "gemini-2.5-flash"


def _configure():
    """Configure the Gemini SDK (idempotent)."""
    if not GEMINI_API_KEY:
        raise EnvironmentError(
            "GEMINI_API_KEY is not set. Add it to your .env file."
        )
    genai.configure(api_key=GEMINI_API_KEY)


def get_embedding(text: str) -> list[float]:
    """
    Generate a single embedding vector for the given text.
    Uses text-embedding-004 (768 dimensions).
    """
    _configure()
    result = genai.embed_content(
        model=EMBEDDING_MODEL,
        content=text,
        task_type="retrieval_document",
    )
    return result["embedding"]


def get_query_embedding(text: str) -> list[float]:
    """
    Generate an embedding optimised for query/retrieval (not document storage).
    """
    _configure()
    result = genai.embed_content(
        model=EMBEDDING_MODEL,
        content=text,
        task_type="retrieval_query",
    )
    return result["embedding"]


def generate_rag_answer(
    question: str,
    context_chunks: list[str],
    doc_names: list[str],
) -> tuple[str, int]:
    """
    Generate an answer using retrieved context chunks.

    Returns:
        (answer_text, confidence_score_0_to_100)
    """
    _configure()

    context_block = "\n\n---\n\n".join(
        f"[Source: {doc_names[i] if i < len(doc_names) else 'Unknown'}]\n{chunk}"
        for i, chunk in enumerate(context_chunks)
    )

    prompt = f"""You are AssetBrain, an expert Industrial Knowledge Intelligence assistant.
You answer questions about industrial equipment, maintenance, compliance, and operations
using ONLY the provided context documents.

CONTEXT DOCUMENTS:
{context_block}

QUESTION: {question}

INSTRUCTIONS:
1. Answer using ONLY the provided context. Do not invent information.
2. If the context does not contain enough information to answer, say so clearly.
3. Be precise, technical, and cite which document your answer comes from.
4. At the END of your answer, on a new line, output exactly:
   CONFIDENCE: <number between 0 and 100>
   where the number reflects how well the context supports your answer.
   High confidence (80-100): context directly answers the question.
   Medium confidence (50-79): context partially answers or requires inference.
   Low confidence (0-49): context is marginally relevant.

ANSWER:"""

    model = genai.GenerativeModel(GENERATION_MODEL)
    response = model.generate_content(prompt)
    full_text = response.text.strip()

    # Extract confidence score from response
    confidence = 75  # default
    answer = full_text
    if "CONFIDENCE:" in full_text:
        parts = full_text.rsplit("CONFIDENCE:", 1)
        answer = parts[0].strip()
        try:
            confidence = int(parts[1].strip().split()[0])
            confidence = max(0, min(100, confidence))
        except (ValueError, IndexError):
            confidence = 75

    return answer, confidence


def generate_compliance_analysis(context_chunks: list[str], regulation_focus: Optional[str] = None) -> str:
    """
    Analyse industrial documents for compliance gaps.
    Returns structured JSON-like text describing findings.
    """
    _configure()

    reg_note = f"Focus on {regulation_focus} requirements." if regulation_focus else "Apply general industrial safety and maintenance compliance standards (ISO 55001, OSHA, IEC)."

    context_block = "\n\n---\n\n".join(context_chunks[:20])  # cap at 20 chunks

    prompt = f"""You are an Industrial Compliance Intelligence analyst for AssetBrain.
Analyse the following industrial documents and identify compliance gaps.
{reg_note}

DOCUMENTS:
{context_block}

Return a JSON object with this exact structure (no markdown, just raw JSON):
{{
  "summary": "One paragraph executive summary",
  "audit_ready": true or false,
  "gaps": [
    {{
      "severity": "critical" | "warning" | "info",
      "category": "Documentation" | "Inspection" | "Maintenance" | "Training" | "Safety" | "Records",
      "description": "What is missing or non-compliant",
      "recommendation": "Specific corrective action",
      "source_document": "filename if applicable or null"
    }}
  ]
}}

Identify 3-8 realistic gaps. Be specific and actionable.
JSON:"""

    model = genai.GenerativeModel(GENERATION_MODEL)
    response = model.generate_content(prompt)
    return response.text.strip()