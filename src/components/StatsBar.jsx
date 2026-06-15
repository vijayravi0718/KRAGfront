import { Box, Chip } from '@mui/material'
import StorageIcon from '@mui/icons-material/Storage'

export default function StatsBar({ stats }) {
  return (
    <Box sx={{ display: 'flex', gap: 1, p: '8px 14px', borderTop: '1px solid rgba(255,255,255,0.07)', flexWrap: 'wrap', alignItems: 'center' }}>
      <StorageIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
      <Chip label={`${stats?.total_chunks ?? 0} vectors`}   size="small" color="secondary" variant="outlined" sx={{ height: 18, fontSize: '0.65rem' }} />
      <Chip label={`${stats?.total_docs   ?? 0} docs`}      size="small" color="success"   variant="outlined" sx={{ height: 18, fontSize: '0.65rem' }} />
      <Chip label={stats?.embed_model ?? 'MiniLM'}          size="small" color="primary"   variant="outlined" sx={{ height: 18, fontSize: '0.65rem' }} />
    </Box>
  )
}
