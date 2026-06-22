'use client'

/**
 * AssetBrain Global Store
 * Lightweight React context for sharing metrics + modal state across pages.
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { getHealth, listDocuments, type HealthResponse, type DocumentMeta } from './api'

interface StoreState {
  // Health / metrics
  health: HealthResponse | null
  healthLoading: boolean
  // Documents
  documents: DocumentMeta[]
  documentsLoading: boolean
  // Upload modal
  uploadModalOpen: boolean
  setUploadModalOpen: (v: boolean) => void
  // Refresh
  refreshAll: () => Promise<void>
}

const StoreContext = createContext<StoreState | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [healthLoading, setHealthLoading] = useState(true)
  const [documents, setDocuments] = useState<DocumentMeta[]>([])
  const [documentsLoading, setDocumentsLoading] = useState(true)
  const [uploadModalOpen, setUploadModalOpen] = useState(false)

  const refreshAll = useCallback(async () => {
    setHealthLoading(true)
    setDocumentsLoading(true)
    try {
      const [h, d] = await Promise.all([getHealth(), listDocuments()])
      setHealth(h)
      setDocuments(d.documents)
    } catch (e) {
      console.warn('AssetBrain: backend not reachable', e)
    } finally {
      setHealthLoading(false)
      setDocumentsLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshAll()
    // Poll health every 30s
    const id = setInterval(() => {
      getHealth()
        .then(setHealth)
        .catch(() => {})
    }, 30_000)
    return () => clearInterval(id)
  }, [refreshAll])

  return (
    <StoreContext.Provider
      value={{
        health,
        healthLoading,
        documents,
        documentsLoading,
        uploadModalOpen,
        setUploadModalOpen,
        refreshAll,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}