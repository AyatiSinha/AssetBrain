/**
 * AssetBrain API Service Layer
 * Central module for all FastAPI backend communication.
 * Base URL: http://localhost:8000
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface UploadResponse {
  status: string
  filename: string
  file_id: string
  pages: number
  chunks: number
  doc_type: string
  ocr_used: boolean
  message: string
}

export interface DocumentMeta {
  file_id: string
  filename: string
  doc_type: string
  pages: number
  chunks: number
  ocr_used: boolean
  uploaded_at: string
  tags: string[]
}

export interface DocumentListResponse {
  total: number
  documents: DocumentMeta[]
}

export interface CitationSource {
  document: string
  page: number | null
  excerpt: string
  relevance_score: number
}

export interface QueryResponse {
  answer: string
  confidence: number
  sources: CitationSource[]
  query_id: string
}

export interface ComplianceGap {
  severity: 'critical' | 'warning' | 'info'
  category: string
  description: string
  recommendation: string
  source_document: string | null
}

export interface ComplianceCheckResponse {
  total_gaps: number
  critical_count: number
  warning_count: number
  info_count: number
  gaps: ComplianceGap[]
  summary: string
  audit_ready: boolean
}

export interface HealthResponse {
  status: string
  version: string
  chroma_connected: boolean
  documents_indexed: number
  total_chunks: number
}

export interface SeedResponse {
  status: string
  seeded: number
  message: string
}

// ─── Error handling ────────────────────────────────────────────────────────────

export class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'APIError'
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `HTTP ${res.status}`
    try {
      const body = await res.json()
      detail = body.detail || detail
    } catch {}
    throw new APIError(res.status, detail)
  }
  return res.json() as Promise<T>
}

// ─── Health ───────────────────────────────────────────────────────────────────

export async function getHealth(): Promise<HealthResponse> {
  const res = await fetch(`${BASE_URL}/health`, { cache: 'no-store' })
  return handleResponse<HealthResponse>(res)
}

// ─── Upload ───────────────────────────────────────────────────────────────────

export async function uploadDocument(
  file: File,
  onProgress?: (pct: number) => void,
): Promise<UploadResponse> {
  return new Promise((resolve, reject) => {
    const form = new FormData()
    form.append('file', file)

    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${BASE_URL}/upload`)

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100))
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText))
        } catch {
          reject(new APIError(xhr.status, 'Invalid JSON response'))
        }
      } else {
        try {
          const body = JSON.parse(xhr.responseText)
          reject(new APIError(xhr.status, body.detail || `Upload failed (${xhr.status})`))
        } catch {
          reject(new APIError(xhr.status, `Upload failed (${xhr.status})`))
        }
      }
    }

    xhr.onerror = () => reject(new APIError(0, 'Network error — is the backend running?'))
    xhr.send(form)
  })
}

export async function listDocuments(): Promise<DocumentListResponse> {
  const res = await fetch(`${BASE_URL}/upload/list`, { cache: 'no-store' })
  return handleResponse<DocumentListResponse>(res)
}

export async function deleteDocument(fileId: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/upload/${fileId}`, { method: 'DELETE' })
  return handleResponse<void>(res)
}

export async function seedDemoDocuments(): Promise<SeedResponse> {
  const res = await fetch(`${BASE_URL}/upload/seed`, { method: 'POST' })
  return handleResponse<SeedResponse>(res)
}

// ─── Query ────────────────────────────────────────────────────────────────────

export async function queryKnowledgeBase(
  question: string,
  topK = 5,
  docFilter?: string,
): Promise<QueryResponse> {
  const res = await fetch(`${BASE_URL}/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, top_k: topK, doc_filter: docFilter ?? null }),
  })
  return handleResponse<QueryResponse>(res)
}

// ─── Compliance ───────────────────────────────────────────────────────────────

export async function runComplianceCheck(
  regulation?: string,
): Promise<ComplianceCheckResponse> {
  const res = await fetch(`${BASE_URL}/compliance/check`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ regulation: regulation ?? null }),
  })
  return handleResponse<ComplianceCheckResponse>(res)
}