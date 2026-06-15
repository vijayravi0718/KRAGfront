import { useState } from 'react'
import { Box, Typography, Chip, IconButton, Tooltip, Paper } from '@mui/material'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import CheckIcon from '@mui/icons-material/Check'

function formatMD(text) {
  return text
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/```([\s\S]*?)```/g, '<pre style="background:#0D1117;padding:12px;border-radius:8px;font-family:JetBrains Mono,monospace;font-size:12px;overflow:auto;margin:8px 0;border:1px solid rgba(129,140,248,0.2)">$1</pre>')
    .replace(/`([^`]+)`/g, '<code style="background:#0D1117;padding:2px 6px;border-radius:4px;font-family:JetBrains Mono,monospace;font-size:12.5px;color:#A5B4FC">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong style="color:#F1F5F9">$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/^- (.+)$/gm, '<div style="display:flex;gap:8px;margin:3px 0"><span style="color:#818CF8">›</span><span>$1</span></div>')
    .replace(/\n/g, '<br/>')
}

function ThinkingDots() {
  return (
    <Box sx={{ display: 'flex', gap: 0.6, alignItems: 'center', py: 0.5 }}>
      {[0, 1, 2].map(i => (
        <Box key={i} sx={{
          width: 7, height: 7, borderRadius: '50%', bgcolor: 'text.disabled',
          animation: `bounce 1.2s ${i * 0.2}s ease-in-out infinite`,
          '@keyframes bounce': { '0%,80%,100%': { transform: 'translateY(0)', opacity: 0.3 }, '40%': { transform: 'translateY(-5px)', opacity: 1 } }
        }} />
      ))}
    </Box>
  )
}

export default function ChatMessage({ msg }) {
  const [copied, setCopied] = useState(false)
  const isUser = msg.role === 'user'
  const isThinking = msg.role === 'thinking'

  const copy = () => {
    navigator.clipboard.writeText(msg.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Box sx={{ display: 'flex', gap: 1.5, flexDirection: isUser ? 'row-reverse' : 'row',
      alignItems: 'flex-start', animation: 'fadeIn 0.3s ease',
      '@keyframes fadeIn': { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'translateY(0)' } }
    }}>
      {/* Avatar */}
      <Box sx={{ width: 34, height: 34, borderRadius: 2, flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        bgcolor: isUser ? 'rgba(129,140,248,0.1)' : 'rgba(129,140,248,0.15)',
        border: '1px solid rgba(129,140,248,0.2)', fontSize: 16, mt: 0.25
      }}>
        {isUser ? '👤' : '🧠'}
      </Box>

      <Box sx={{ maxWidth: '80%', display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        {/* RAG badge */}
        {!isUser && !isThinking && msg.has_context && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
            <Chip label={`FAISS · ${msg.source_count} chunks retrieved`} size="small" color="secondary"
              sx={{ height: 18, fontSize: '0.65rem', bgcolor: 'rgba(34,211,238,0.1)', color: 'secondary.main', border: '1px solid rgba(34,211,238,0.2)' }} />
            {[...new Set((msg.sources || []).map(s => s.doc_name))].map((name, i) => (
              <Chip key={i} label={name} size="small"
                sx={{ height: 18, fontSize: '0.65rem', bgcolor: 'rgba(129,140,248,0.1)', color: 'primary.light', border: '1px solid rgba(129,140,248,0.2)' }} />
            ))}
          </Box>
        )}
        {!isUser && !isThinking && !msg.has_context && (
          <Chip label="⚠ No context found — general response" size="small"
            sx={{ height: 18, fontSize: '0.65rem', alignSelf: 'flex-start',
              bgcolor: 'rgba(251,191,36,0.08)', color: 'warning.main', border: '1px solid rgba(251,191,36,0.2)' }} />
        )}

        {/* Bubble */}
        <Paper elevation={isUser ? 1 : 2} sx={{
          p: '12px 16px',
          bgcolor: isUser ? 'rgba(99,102,241,0.12)' : 'background.paper',
          border: `1px solid ${isUser ? 'rgba(129,140,248,0.2)' : 'rgba(255,255,255,0.06)'}`,
          borderRadius: isUser ? '14px 4px 14px 14px' : '4px 14px 14px 14px',
          color: msg.error ? 'error.main' : 'text.primary',
        }}>
          {isThinking
            ? <ThinkingDots />
            : <Box sx={{ fontSize: 13.5, lineHeight: 1.8 }}
                dangerouslySetInnerHTML={{ __html: formatMD(msg.content) }} />
          }
        </Paper>

        {/* Copy */}
        {!isUser && !isThinking && (
          <Tooltip title={copied ? 'Copied!' : 'Copy'}>
            <IconButton size="small" onClick={copy}
              sx={{ alignSelf: 'flex-start', color: copied ? 'success.main' : 'text.disabled', p: 0.25 }}>
              {copied ? <CheckIcon sx={{ fontSize: 14 }} /> : <ContentCopyIcon sx={{ fontSize: 14 }} />}
            </IconButton>
          </Tooltip>
        )}
      </Box>
    </Box>
  )
}
