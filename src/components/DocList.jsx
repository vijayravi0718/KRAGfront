import {
  Box, Typography, IconButton, Chip, Tooltip,
  List, ListItem, ListItemIcon, ListItemText
} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import LanguageIcon from '@mui/icons-material/Language'
import TextSnippetIcon from '@mui/icons-material/TextSnippet'
import TableChartIcon from '@mui/icons-material/TableChart'
import DataObjectIcon from '@mui/icons-material/DataObject'

const icons = {
  pdf: <PictureAsPdfIcon sx={{ fontSize: 18, color: '#F87171' }} />,
  url: <LanguageIcon    sx={{ fontSize: 18, color: '#22D3EE' }} />,
  csv: <TableChartIcon  sx={{ fontSize: 18, color: '#34D399' }} />,
  json:<DataObjectIcon  sx={{ fontSize: 18, color: '#FBBF24' }} />,
  text:<TextSnippetIcon sx={{ fontSize: 18, color: '#818CF8' }} />,
}

export default function DocList({ docs, onDelete }) {
  if (!docs.length) return (
    <Typography variant="body2" color="text.disabled" sx={{ textAlign: 'center', py: 3 }}>
      No documents yet.
    </Typography>
  )

  return (
    <List dense disablePadding>
      {docs.map(doc => (
        <ListItem key={doc.doc_id} disablePadding
          sx={{ mb: 0.75, background: 'rgba(255,255,255,0.03)', borderRadius: 2,
                border: '1px solid rgba(255,255,255,0.06)', px: 1.5, py: 0.75 }}
          secondaryAction={
            <Tooltip title="Remove document">
              <IconButton size="small" onClick={() => onDelete(doc.doc_id)}
                sx={{ color: 'text.disabled', '&:hover': { color: 'error.main' } }}>
                <DeleteIcon sx={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
          }
        >
          <ListItemIcon sx={{ minWidth: 30 }}>{icons[doc.type] || icons.text}</ListItemIcon>
          <ListItemText
            primary={
              <Typography variant="body2" sx={{ fontWeight: 500, fontSize: 12,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', pr: 3 }}>
                {doc.doc_name}
              </Typography>
            }
            secondary={
              <Chip label={`${doc.chunk_count} chunks`} size="small"
                sx={{ fontSize: 9, height: 16, mt: 0.25, fontFamily: 'JetBrains Mono',
                      background: 'rgba(129,140,248,0.1)', color: 'primary.light' }} />
            }
          />
        </ListItem>
      ))}
    </List>
  )
}
