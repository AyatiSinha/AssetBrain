"""
Compliance Intelligence route for AssetBrain API.

Endpoints:
- POST /compliance/check  - Scan indexed documents for compliance gaps
"""

import json
import logging
from fastapi import APIRouter, HTTPException
from models.query_models import ComplianceCheckRequest, ComplianceCheckResponse, ComplianceGap
from services.gemini_service import generate_compliance_analysis
from vector_store.chroma_manager import ChromaManager

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/check", response_model=ComplianceCheckResponse)
async def compliance_check(request: ComplianceCheckRequest):
    """
    Analyse all indexed documents for compliance gaps.
    Returns structured findings with severity levels and recommendations.
    """
    total = ChromaManager.total_chunks()
    if total == 0:
        raise HTTPException(
            status_code=422,
            detail="No documents indexed. Please upload documents before running a compliance check.",
        )

    # Pull a representative sample of chunks for analysis
    try:
        # Use a broad embedding (zeros) to get a spread of chunks
        sample_results = ChromaManager.get_collection().get(
            limit=40,
            include=["documents"],
        )
        context_chunks = sample_results.get("documents", [])[:40]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve document chunks: {str(e)}")

    if not context_chunks:
        raise HTTPException(status_code=422, detail="Could not retrieve document content for analysis.")

    # Generate compliance analysis via Gemini
    try:
        raw_json = generate_compliance_analysis(
            context_chunks=context_chunks,
            regulation_focus=request.regulation,
        )
    except EnvironmentError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Compliance analysis failed: {str(e)}")

    # Parse JSON response
    try:
        # Strip possible markdown fences
        clean = raw_json.strip()
        if clean.startswith("```"):
            clean = clean.split("```")[1]
            if clean.startswith("json"):
                clean = clean[4:]
            clean = clean.strip()
        data = json.loads(clean)
    except json.JSONDecodeError as e:
        logger.error(f"Failed to parse Gemini compliance JSON: {e}\nRaw: {raw_json[:500]}")
        raise HTTPException(status_code=500, detail="Compliance analysis returned malformed data.")

    gaps_raw = data.get("gaps", [])
    gaps = []
    for g in gaps_raw:
        try:
            gaps.append(ComplianceGap(
                severity=g.get("severity", "info"),
                category=g.get("category", "General"),
                description=g.get("description", ""),
                recommendation=g.get("recommendation", ""),
                source_document=g.get("source_document"),
            ))
        except Exception:
            continue

    critical = sum(1 for g in gaps if g.severity == "critical")
    warning = sum(1 for g in gaps if g.severity == "warning")
    info = sum(1 for g in gaps if g.severity == "info")

    return ComplianceCheckResponse(
        total_gaps=len(gaps),
        critical_count=critical,
        warning_count=warning,
        info_count=info,
        gaps=gaps,
        summary=data.get("summary", "Compliance analysis complete."),
        audit_ready=data.get("audit_ready", False),
    )