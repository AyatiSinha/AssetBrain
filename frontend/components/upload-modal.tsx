'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X, Upload, FileText, CheckCircle2, AlertCircle,
  Trash2, Loader2, Sparkles, Database
} from 'lucide-react'
import { uploadDocument, listDocuments, deleteDocument, seedDemoDocuments, type DocumentMeta, type UploadResponse } from '@/lib/api'
import { useStore } from '@/lib/store'

interface FileItem {
  id: string
  file: File
  status: 'pending' | 'uploading' | 'done' | 'error'
  progress: number
  result?: UploadResponse
  error?: string
}

export default function UploadModal() {
  const { uploadModalOpen, setUploadModalOpen, refreshAll } = useStore()
  const [files, setFiles] = useState<FileItem[]>([])
  const [documents, setDocuments] = useState<DocumentMeta[]>([])
  const [docsLoading, setDocsLoading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [seeding, setSeeding] = useState(false)
  const [seedMessage, setSeedMessage] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const loadDocs = useCallback(async () => {
    setDocsLoading(true)
    try {
      const d = await listDocuments()
      setDocuments(d.documents)
    } catch {}
    finally { setDocsLoading(false) }
  }, [])

  useEffect(() => {
    if (uploadModalOpen) {
      loadDocs()
      setFiles([])
      setSeedMessage('')
    }
  }, [uploadModalOpen, loadDocs])

  // ── Drag handlers ──────────────────────────────────────────────────────────
  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setDragging(true) }
  const onDragLeave = () => setDragging(false)
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    addFiles(Array.from(e.dataTransfer.files))
  }
  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(Array.from(e.target.files))
  }

  const ALLOWED = ['.pdf', '.docx', '.doc', '.txt']

  const addFiles = (incoming: File[]) => {
    const valid = incoming.filter(f => {
      const ext = '.' + f.name.split('.').pop()?.toLowerCase()
      return ALLOWED.includes(ext)
    })
    const items: FileItem[] = valid.map(f => ({
      id: crypto.randomUUID(),
      file: f,
      status: 'pending',
      progress: 0,
    }))
    setFiles(prev => [...prev, ...items])
    // Auto-upload each file
    items.forEach(item => processFile(item))
  }

  const processFile = async (item: FileItem) => {
    setFiles(prev => prev.map(f => f.id === item.id ? { ...f, status: 'uploading' } : f))
    try {
      const result = await uploadDocument(item.file, (pct) => {
        setFiles(prev => prev.map(f => f.id === item.id ? { ...f, progress: pct } : f))
      })
      setFiles(prev => prev.map(f => f.id === item.id ? { ...f, status: 'done', progress: 100, result } : f))
      await loadDocs()
      await refreshAll()
    } catch (e: any) {
      setFiles(prev => prev.map(f => f.id === item.id ? { ...f, status: 'error', error: e.message } : f))
    }
  }

  const handleDelete = async (fileId: string) => {
    try {
      await deleteDocument(fileId)
      await loadDocs()
      await refreshAll()
    } catch {}
  }

  const handleSeed = async () => {
    setSeeding(true)
    setSeedMessage('')
    try {
      const r = await seedDemoDocuments()
      setSeedMessage(r.message || `Seeded ${r.seeded} demo documents.`)
      await loadDocs()
      await refreshAll()
    } catch (e: any) {
      setSeedMessage('Seed failed: ' + e.message)
    } finally {
      setSeeding(false)
    }
  }

  const close = () => setUploadModalOpen(false)

  return (
    <AnimatePresence>
      {uploadModalOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Modal */}
          <motion.div
            className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto glass rounded-2xl border border-white/10 shadow-2xl"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center">
                  <Upload className="w-4 h-4 text-slate-950" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Upload Documents</h2>
                  <p className="text-xs text-slate-400">PDF, DOCX, TXT — up to 50MB each</p>
                </div>
              </div>
              <button
                onClick={close}
                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Drop zone */}
              <div
                onClick={() => inputRef.current?.click()}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                className={`
                  border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300
                  ${dragging
                    ? 'border-teal-400 bg-teal-500/10 scale-[1.01]'
                    : 'border-white/15 hover:border-teal-500/50 hover:bg-white/3'
                  }
                `}
              >
                <input
                  ref={inputRef}
                  type="file"
                  multiple
                  accept=".pdf,.docx,.doc,.txt"
                  className="hidden"
                  onChange={onInputChange}
                />
                <motion.div
                  animate={dragging ? { scale: 1.1 } : { scale: 1 }}
                  className="flex flex-col items-center gap-3"
                >
                  <div className="w-14 h-14 rounded-full bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
                    <Upload className="w-6 h-6 text-teal-400" />
                  </div>
                  <div>
                    <p className="text-white font-semibold">
                      {dragging ? 'Drop files here' : 'Drag & drop or click to browse'}
                    </p>
                    <p className="text-sm text-slate-400 mt-1">
                      Industrial manuals, SOPs, inspection reports, work orders
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap justify-center">
                    {['.pdf', '.docx', '.txt'].map(ext => (
                      <span key={ext} className="text-xs px-2 py-1 rounded-full bg-white/5 border border-white/10 text-slate-400">
                        {ext}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* Seed button */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-xs text-slate-500">or</span>
                <div className="flex-1 h-px bg-white/10" />
              </div>
              <button
                onClick={handleSeed}
                disabled={seeding}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/15 text-purple-300 font-semibold text-sm transition-all disabled:opacity-60"
              >
                {seeding ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                {seeding ? 'Seeding demo documents...' : 'Load Demo Industrial Documents'}
              </button>
              {seedMessage && (
                <p className="text-sm text-center text-teal-400">{seedMessage}</p>
              )}

              {/* Upload queue */}
              {files.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Upload Queue</p>
                  {files.map(item => (
                    <FileStatusRow key={item.id} item={item} />
                  ))}
                </div>
              )}

              {/* Indexed documents */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Database className="w-4 h-4 text-teal-400" />
                  <p className="text-sm font-semibold text-white">
                    Indexed Documents
                    <span className="ml-2 text-xs text-slate-400 font-normal">
                      ({documents.length} total)
                    </span>
                  </p>
                </div>
                {docsLoading ? (
                  <div className="flex items-center gap-2 text-slate-400 text-sm py-4">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading...
                  </div>
                ) : documents.length === 0 ? (
                  <div className="text-center py-6 text-slate-500 text-sm">
                    No documents indexed yet. Upload files above or load demo data.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {documents.map(doc => (
                      <IndexedDocRow key={doc.file_id} doc={doc} onDelete={handleDelete} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function FileStatusRow({ item }: { item: FileItem }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-white/3 border border-white/8">
      <FileText className="w-4 h-4 text-slate-400 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-white truncate">{item.file.name}</p>
        {item.status === 'uploading' && (
          <div className="mt-1.5 h-1 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-teal-500 to-cyan-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${item.progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        )}
        {item.status === 'done' && item.result && (
          <p className="text-xs text-teal-400 mt-0.5">
            {item.result.chunks} chunks · {item.result.pages} pages
            {item.result.ocr_used && ' · OCR used'}
          </p>
        )}
        {item.status === 'error' && (
          <p className="text-xs text-red-400 mt-0.5">{item.error}</p>
        )}
      </div>
      <div className="shrink-0">
        {item.status === 'uploading' && <Loader2 className="w-4 h-4 text-teal-400 animate-spin" />}
        {item.status === 'done' && <CheckCircle2 className="w-4 h-4 text-teal-400" />}
        {item.status === 'error' && <AlertCircle className="w-4 h-4 text-red-400" />}
      </div>
    </div>
  )
}

function IndexedDocRow({ doc, onDelete }: { doc: DocumentMeta; onDelete: (id: string) => void }) {
  const [deleting, setDeleting] = useState(false)
  const ext = doc.doc_type.toUpperCase()
  const date = new Date(doc.uploaded_at).toLocaleDateString()

  const handleDelete = async () => {
    setDeleting(true)
    await onDelete(doc.file_id)
    setDeleting(false)
  }

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-white/3 border border-white/8 group">
      <div className="w-8 h-8 rounded bg-teal-500/10 border border-teal-500/20 flex items-center justify-center shrink-0">
        <span className="text-xs font-bold text-teal-400">{ext}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-white truncate">{doc.filename}</p>
        <p className="text-xs text-slate-400">{doc.chunks} chunks · {doc.pages} pages · {date}</p>
      </div>
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="shrink-0 w-7 h-7 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-500/15 text-slate-500 hover:text-red-400 transition-all disabled:opacity-50"
      >
        {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
      </button>
    </div>
  )
}