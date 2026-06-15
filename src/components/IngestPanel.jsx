import { useState, useRef } from 'react'
import {
  Box, Button, Tab, Tabs, TextField, Typography,
  LinearProgress, Alert
} from '@mui/material'
import UploadFileIcon from '@mui/icons-material/UploadFile'
import LanguageIcon from '@mui/icons-material/Language'
import TextFieldsIcon from '@mui/icons-material/TextFields'
import { uploadFile, addURL, addText } from '../api/client'

export default function IngestPanel({ onAdded }) {
  const [tab, setTab] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [drag, setDrag] = useState(false)
  const [url, setUrl] = useState('')
  const [textTitle, setTextTitle] = useState('')
  const [textBody, setTextBody] = useState('')
  const fileRef = useRef()

  const notify = (msg, isError = false) => {
    if (isError) { setError(msg); setSuccess('') }
    else { setSuccess(msg); setError('') }
    setTimeout(() => { setError(''); setSuccess('') }, 3500)
  }

  const handleFiles = async (files) => {
    setLoading(true)
    let ok = 0
    for (const f of Array.from(files)) {
      try {
        const fd = new FormData()
        fd.append('file', f)
        await uploadFile(fd)
        ok++
      } catch (e) {
        notify(`${f.name}: ${e.response?.data?.detail || e.message}`, true)
      }
    }
    if (ok) { notify(`Indexed ${ok} file${ok > 1 ? 's' : ''}`); onAdded() }
    setLoading(false)
  }

  const handleURL = async () => {
    if (!url.trim()) return
    setLoading(true)
    try {
      const r = await addURL(url.trim())
      notify(`Indexed: ${r.data.doc_name} (${r.data.chunk_count} chunks)`)
      onAdded(); setUrl('')
    } catch (e) {
      notify(e.response?.data?.detail || e.message, true)
    }
    setLoading(false)
  }

  const handleText = async () => {
    if (!textBody.trim()) return
    setLoading(true)
    try {
      const title = textTitle.trim() || `Note ${new Date().toLocaleTimeString()}`
      const r = await addText(title, textBody)
      notify(`Indexed: "${r.data.doc_name}" (${r.data.chunk_count} chunks)`)
      onAdded(); setTextTitle(''); setTextBody('')
    } catch (e) {
      notify(e.response?.data?.detail || e.message, true)
    }
    setLoading(false)
  }

  return (
    <Box>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="fullWidth" sx={{ mb: 1.5, minHeight: 36 }}>
        <Tab icon={<UploadFileIcon sx={{ fontSize: 16 }} />} label="Files" iconPosition="start" sx={{ minHeight: 36, fontSize: 12 }} />
        <Tab icon={<LanguageIcon sx={{ fontSize: 16 }} />} label="URL" iconPosition="start" sx={{ minHeight: 36, fontSize: 12 }} />
        <Tab icon={<TextFieldsIcon sx={{ fontSize: 16 }} />} label="Text" iconPosition="start" sx={{ minHeight: 36, fontSize: 12 }} />
      </Tabs>

      {loading && <LinearProgress color="primary" sx={{ mb: 1.5, borderRadius: 1 }} />}
      {error   && <Alert severity="error"   sx={{ mb: 1.5, fontSize: 12 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 1.5, fontSize: 12 }}>{success}</Alert>}

      {/* File Upload */}
      {tab === 0 && (
        <Box
          onClick={() => fileRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDrag(true) }}
          onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files) }}
          sx={{
            border: `2px dashed ${drag ? '#818CF8' : 'rgba(129,140,248,0.25)'}`,
            borderRadius: 2, p: 3, textAlign: 'center', cursor: 'pointer',
            background: drag ? 'rgba(129,140,248,0.08)' : 'rgba(255,255,255,0.02)',
            transition: 'all 0.2s',
          }}
        >
          <input ref={fileRef} type="file" accept=".pdf,.txt,.md,.csv,.json" multiple hidden
            onChange={e => handleFiles(e.target.files)} />
          <Typography sx={{ fontSize: 28, mb: 1 }}>📂</Typography>
          <Typography variant="body2" color="text.secondary">
            Drop files or <Box component="span" sx={{ color: 'primary.main', fontWeight: 600 }}>browse</Box>
          </Typography>
          <Typography variant="caption" color="text.disabled" sx={{ fontFamily: 'JetBrains Mono' }}>
            PDF · TXT · MD · CSV · JSON
          </Typography>
        </Box>
      )}

      {/* URL */}
      {tab === 1 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Typography variant="caption" color="text.secondary">Scrape any public webpage</Typography>
          <TextField fullWidth placeholder="https://docs.example.com/guide" value={url}
            onChange={e => setUrl(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleURL()} />
          <Button variant="contained" fullWidth onClick={handleURL} disabled={!url.trim() || loading}>
            Fetch & Index URL
          </Button>
        </Box>
      )}

      {/* Text */}
      {tab === 2 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <TextField fullWidth placeholder="Document title (optional)" value={textTitle}
            onChange={e => setTextTitle(e.target.value)} />
          <TextField fullWidth placeholder="Paste any text, notes, or content…" value={textBody}
            onChange={e => setTextBody(e.target.value)} multiline rows={5} />
          <Button variant="contained" fullWidth onClick={handleText} disabled={!textBody.trim() || loading}>
            Add to Knowledge Base
          </Button>
        </Box>
      )}
    </Box>
  )
}
