import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary:   { main: '#818CF8', dark: '#6366F1', light: '#A5B4FC' },
    secondary: { main: '#22D3EE' },
    success:   { main: '#34D399' },
    warning:   { main: '#FBBF24' },
    error:     { main: '#F87171' },
    background:{ default: '#0F172A', paper: '#1E293B' },
    text:      { primary: '#F1F5F9', secondary: '#94A3B8' },
    divider:   'rgba(255,255,255,0.07)',
  },
  typography: {
    fontFamily: "'Inter', sans-serif",
    h6:  { fontWeight: 700, letterSpacing: '-0.02em' },
    subtitle2: { fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem' },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none', border: '1px solid rgba(255,255,255,0.07)' }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 500, borderRadius: 8 }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: { fontFamily: "'JetBrains Mono', monospace", fontSize: '0.68rem' }
      }
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined', size: 'small' },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            background: '#1A2540',
            '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
            '&:hover fieldset': { borderColor: '#818CF8' },
            '&.Mui-focused fieldset': { borderColor: '#818CF8' },
          }
        }
      }
    },
    MuiTab: {
      styleOverrides: { root: { textTransform: 'none', fontWeight: 500, minHeight: 40 } }
    },
    MuiDivider: {
      styleOverrides: { root: { borderColor: 'rgba(255,255,255,0.07)' } }
    },
  }
})

export default theme
