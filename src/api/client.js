import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
})

// ── Documents ─────────────────────────────────────────────
export const getDocuments  = ()              => api.get('/documents/')
export const uploadFile    = (formData)      => api.post('/documents/upload', formData)
export const addURL        = (url)           => api.post('/documents/url', { url })
export const addText       = (title, text)   => api.post('/documents/text', { title, text })
export const deleteDoc     = (doc_id)        => api.delete(`/documents/${doc_id}`)
export const clearAll      = ()              => api.delete('/documents/')
export const getHealth     = ()              => api.get('/health')

// ── Chat ──────────────────────────────────────────────────
export const sendChat = (query, history = []) =>
  api.post('/chat/', { query, history })
