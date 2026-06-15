import { useState, useRef, useEffect } from 'react'
import { ThemeProvider, CssBaseline } from '@mui/material'
import {
  Box, Drawer, AppBar, Toolbar, Typography, Divider,
  IconButton, Button, TextField, Paper, Tabs, Tab,
  Chip, Tooltip, Alert, Snackbar
} from '@mui/material'
import SendIcon from '@mui/icons-material/Send'
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep'
import theme from './theme'
import IngestPanel from './components/IngestPanel'
import DocList from './components/DocList'
import ChatMessage from './components/ChatMessage'
import StatsBar from './components/StatsBar'
import { getDocuments, deleteDoc, clearAll, sendChat, getHealth } from './api/client'

const DRAWER_WIDTH = 300

export default function App() {
  const [messages, setMessages]   = useState([])
  const [input, setInput]         = useState('')
  const [loading, setLoading]     = useState(false)
  const [docs, setDocs]           = useState([])
  const [stats, setStats]         = useState({})
  const [sideTab, setSideTab]     = useState(0)
  const [snack, setSnack]         = useState({ open: false, msg: '', severity: 'success' })
  const endRef = useRef()
  const inputRef = useRef()

  const toast = (msg, severity = 'success') => setSnack({ open: true, msg, severity })

  const loadDocs = async () => {
    try {
      const r = await getDocuments()
      setDocs(r.data.documents || [])
      setStats(r.data.stats || {})
    } catch { /* backend not ready yet */ }
  }

  useEffect(() => { loadDocs() }, [])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const handleSend = async () => {
    const q = input.trim()
    if (!q || loading) return
    setInput('')
    setLoading(true)

    const uid = Date.now()
    const tid = uid + 1
    setMessages(m => [
      ...m,
      { id: uid, role: 'user', content: q },
      { id: tid, role: 'thinking', content: '' }
    ])

    try {
      const history = messages
        .filter(m => m.role === 'user' || m.role === 'assistant')
        .slice(-8)
        .map(m => ({ role: m.role, content: m.content }))

      const r = await sendChat(q, history)
      setMessages(m => m.filter(x => x.id !== tid).concat({
        id: Date.now(),
        role: 'assistant',
        content:      r.data.answer,
        has_context:  r.data.has_context,
        source_count: r.data.source_count,
        sources:      r.data.sources,
      }))
    } catch (e) {
      setMessages(m => m.filter(x => x.id !== tid).concat({
        id: Date.now(), role: 'assistant',
        content: `Error: ${e.response?.data?.detail || e.message}`,
        error: true
      }))
      toast(e.message, 'error')
    }

    setLoading(false)
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const handleDelete = async (doc_id) => {
    try {
      await deleteDoc(doc_id)
      toast('Document removed', 'warning')
      loadDocs()
    } catch (e) { toast(e.message, 'error') }
  }

  const handleClear = async () => {
    try {
      await clearAll()
      toast('Knowledge base cleared', 'warning')
      loadDocs()
    } catch (e) { toast(e.message, 'error') }
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>

        {/* ── Sidebar ── */}
        <Drawer variant="permanent" sx={{
          width: DRAWER_WIDTH, flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH, boxSizing: 'border-box',
            bgcolor: 'background.paper', borderRight: '1px solid rgba(255,255,255,0.07)',
            display: 'flex', flexDirection: 'column'
          }
        }}>
          {/* Logo */}
          <Box sx={{ p: 2, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{
                width: 38, height: 38, borderRadius: 2,
                bgcolor: 'rgba(129,140,248,0.12)',
                border: '1px solid rgba(129,140,248,0.25)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18
              }}>🧠</Box>
              <Box>
                <Typography variant="h6" sx={{ fontSize: 16, lineHeight: 1 }}>
                  know<Box component="span" sx={{ color: 'primary.main' }}>ledge</Box>
                </Typography>
                <Typography variant="subtitle2" sx={{ color: 'text.disabled', fontSize: 10 }}>
                  RAG · ChromaDB · FastAPI
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Tabs */}
          <Tabs value={sideTab} onChange={(_, v) => setSideTab(v)} variant="fullWidth"
            sx={{ borderBottom: '1px solid rgba(255,255,255,0.07)', minHeight: 40 }}>
            <Tab label="⊕ Ingest"    sx={{ minHeight: 40, fontSize: 12 }} />
            <Tab label="Documents"   sx={{ minHeight: 40, fontSize: 12 }} />
          </Tabs>

          {/* Tab content */}
          <Box sx={{ flex: 1, overflowY: 'auto', p: 1.5 }}>
            {sideTab === 0 && <IngestPanel onAdded={loadDocs} />}
            {sideTab === 1 && <DocList docs={docs} onDelete={handleDelete} />}
          </Box>

          {/* Clear button */}
          {sideTab === 1 && docs.length > 0 && (
            <Box sx={{ p: 1.5, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
              <Button fullWidth variant="outlined" color="error" size="small"
                startIcon={<DeleteSweepIcon />} onClick={handleClear}>
                Clear All Documents
              </Button>
            </Box>
          )}

          <StatsBar stats={stats} />
        </Drawer>

        {/* ── Main Chat ── */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* App Bar */}
          <AppBar position="static" elevation={0} sx={{
            bgcolor: 'background.paper',
            borderBottom: '1px solid rgba(255,255,255,0.07)'
          }}>
            <Toolbar variant="dense" sx={{ gap: 2 }}>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 600, fontSize: 15 }}>Chat</Typography>
                <Typography variant="caption" color="text.secondary">
                  {stats.total_chunks > 0
                    ? `${stats.total_chunks} vectors indexed · semantic search active`
                    : 'Add documents on the left to enable RAG'}
                </Typography>
              </Box>
              {messages.length > 0 && (
                <Button size="small" variant="outlined"
                  onClick={() => setMessages([])}>
                  Clear Chat
                </Button>
              )}
            </Toolbar>
          </AppBar>

          {/* Messages */}
          <Box sx={{ flex: 1, overflowY: 'auto', p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {messages.length === 0 ? (
              <Box sx={{ m: 'auto', textAlign: 'center', maxWidth: 420 }}>
                <Typography sx={{ fontSize: 48, mb: 2 }}>🧠</Typography>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, letterSpacing: '-0.02em' }}>
                  Knowledge <Box component="span" sx={{ color: 'primary.main' }}>RAG</Box>
                </Typography>
                <Typography color="text.secondary" sx={{ fontSize: 13.5, lineHeight: 1.8, mb: 3 }}>
                 
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
                  {[
                    'What is in my knowledge base?',
                    'Summarize the main topics',
                    'How does RAG work?'
                  ].map(q => (
                    <Chip key={q} label={q} clickable onClick={() => { setInput(q); inputRef.current?.focus() }}
                      sx={{ fontSize: 12, bgcolor: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        '&:hover': { borderColor: 'primary.main' } }} />
                  ))}
                </Box>
              </Box>
            ) : (
              messages.map(m => <ChatMessage key={m.id} msg={m} />)
            )}
            <div ref={endRef} />
          </Box>

          {/* Input */}
          <Box sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.07)', bgcolor: 'background.paper' }}>
            <Paper elevation={2} sx={{
              display: 'flex', gap: 1, p: '10px 12px', borderRadius: 3,
              bgcolor: '#1A2540', border: '1px solid rgba(255,255,255,0.08)',
              '&:focus-within': { borderColor: 'primary.main' }, transition: 'border-color 0.2s'
            }}>
              <TextField
                inputRef={inputRef}
                multiline maxRows={4} fullWidth variant="standard"
                placeholder={stats.total_chunks > 0
                  ? 'Ask anything about your documents…'
                  : 'Add documents first, then ask questions…'}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
                InputProps={{ disableUnderline: true, sx: { fontSize: 14, color: 'text.primary' } }}
                sx={{ '& .MuiInputBase-root': { background: 'none' } }}
              />
              <IconButton onClick={handleSend} disabled={!input.trim() || loading}
                sx={{
                  alignSelf: 'flex-end', bgcolor: input.trim() && !loading ? 'primary.dark' : 'transparent',
                  border: `1px solid ${input.trim() && !loading ? 'primary.dark' : 'rgba(255,255,255,0.1)'}`,
                  borderRadius: 2, width: 38, height: 38, flexShrink: 0,
                  color: input.trim() && !loading ? '#fff' : 'text.disabled',
                  transition: 'all 0.2s', '&:hover': { bgcolor: 'primary.main' }
                }}>
                <SendIcon sx={{ fontSize: 17 }} />
              </IconButton>
            </Paper>
            <Typography variant="caption" color="text.disabled" sx={{ display: 'block', textAlign: 'center', mt: 0.75 }}>
              Enter to send · Shift+Enter for new line · Powered by Claude + ChromaDB
            </Typography>
          </Box>
        </Box>
      </Box>

      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.severity} sx={{ fontSize: 13 }}>{snack.msg}</Alert>
      </Snackbar>
    </ThemeProvider>
  )
}
