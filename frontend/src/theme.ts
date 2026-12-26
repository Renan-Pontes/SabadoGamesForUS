import { createTheme } from '@mui/material/styles'

/**
 * Tema MUI do Sabado Games — Virada 2027.
 *
 * Regra geral: o tema cuida dos controles (botões, campos, diálogos). A
 * aparência de card fica com `components/ui/Panel` — por isso não há override
 * global de `MuiPaper` aqui: ele também atingia `Alert` e `Menu`, brigando com
 * as cores de severidade.
 *
 * As cores repetem as variáveis de `index.css` em hexadecimal porque o MUI
 * calcula contraste e variações a partir delas (e não entende `var(--...)`).
 */
const CANDY = { main: '#ff4f9a', light: '#ff8fc0', dark: '#c2266e', contrastText: '#ffffff' }
const PINE = { main: '#7c4dff', light: '#b79bff', dark: '#5227c9', contrastText: '#ffffff' }
const MINT = { main: '#3ee08f', light: '#93f0c0', dark: '#1f9d68', contrastText: '#04210f' }
const BERRY = { main: '#ff4d6d', light: '#ff8098', dark: '#b3203f', contrastText: '#ffffff' }
const STAR = { main: '#ffd23f', light: '#ffe9b0', dark: '#c98a10', contrastText: '#1f1402' }
const ICE = { main: '#38d6ff', light: '#a8efff', dark: '#1f9fd0', contrastText: '#03182a' }

export const appTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: CANDY,
    secondary: PINE,
    background: { default: '#080a24', paper: '#12123a' },
    text: { primary: '#fffaf0', secondary: '#c9c1ea' },
    error: BERRY,
    success: MINT,
    warning: STAR,
    info: ICE,
    divider: 'rgba(68, 58, 140, 0.8)',
  },

  typography: {
    fontFamily: '"Rajdhani", sans-serif',
    h1: { fontFamily: '"Fredoka", "Rajdhani", sans-serif', fontWeight: 600, letterSpacing: '0.03em' },
    h2: { fontFamily: '"Fredoka", "Rajdhani", sans-serif', fontWeight: 600, letterSpacing: '0.03em' },
    h3: { fontFamily: '"Fredoka", "Rajdhani", sans-serif', fontWeight: 600, letterSpacing: '0.02em' },
    h4: { fontFamily: '"Fredoka", "Rajdhani", sans-serif', fontWeight: 600, letterSpacing: '0.02em' },
    h5: { fontFamily: '"Fredoka", "Rajdhani", sans-serif', fontWeight: 600, letterSpacing: '0.02em' },
    h6: { fontFamily: '"Fredoka", "Rajdhani", sans-serif', fontWeight: 600, letterSpacing: '0.02em' },
    button: { fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, letterSpacing: '0.05em' },
  },

  shape: { borderRadius: 14 },

  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          textTransform: 'uppercase',
          fontWeight: 700,
          padding: '12px 24px',
          fontSize: '0.98rem',
          borderRadius: 14,
          transition: 'transform 180ms ease, box-shadow 180ms ease, filter 180ms ease',
          '&:active': { transform: 'translateY(1px) scale(0.99)' },
          '&.Mui-disabled': {
            // O padrão do MUI some demais; aqui precisa continuar legível.
            color: 'rgba(255, 250, 240, 0.34)',
            borderColor: 'rgba(255, 255, 255, 0.08)',
          },
        },
        // Fogo de artifício: rosa que vira coral, com brilho em cima e texto branco.
        contained: {
          backgroundImage: 'linear-gradient(120deg, #ff7a59 0%, #f0347f 52%, #b81f74 100%)',
          boxShadow:
            '0 6px 22px rgba(255, 79, 154, 0.36), inset 0 2px 0 rgba(255, 255, 255, 0.22), inset 0 -2px 0 rgba(0, 0, 0, 0.18)',
          '&:hover': {
            boxShadow:
              '0 8px 30px rgba(255, 79, 154, 0.52), inset 0 2px 0 rgba(255, 255, 255, 0.22), inset 0 -2px 0 rgba(0, 0, 0, 0.18)',
            filter: 'brightness(1.07)',
          },
          '&.Mui-disabled': { backgroundImage: 'none', background: 'rgba(255,255,255,0.06)', boxShadow: 'none' },
        },
        containedSecondary: {
          backgroundImage: 'linear-gradient(120deg, #9b6bff 0%, #7c4dff 52%, #5227c9 100%)',
          boxShadow: '0 6px 22px rgba(124, 77, 255, 0.4), inset 0 2px 0 rgba(255, 255, 255, 0.18), inset 0 -2px 0 rgba(0, 0, 0, 0.2)',
          color: '#ffffff',
          '&:hover': { boxShadow: '0 8px 30px rgba(124, 77, 255, 0.55)' },
        },
        containedSuccess: {
          backgroundImage: 'linear-gradient(135deg, #93f0c0, #3ee08f 50%, #1f9d68)',
          boxShadow: '0 6px 22px rgba(62, 224, 143, 0.3)',
          color: '#04210f',
          '&:hover': { boxShadow: '0 8px 30px rgba(62, 224, 143, 0.45)' },
        },
        containedWarning: {
          backgroundImage: 'linear-gradient(135deg, #ffe9b0, #ffd23f 50%, #c98a10)',
          boxShadow: '0 6px 22px rgba(255, 210, 63, 0.3)',
          color: '#1f1402',
        },
        containedError: {
          backgroundImage: 'linear-gradient(135deg, #ff8098, #ff4d6d 50%, #b3203f)',
          boxShadow: '0 6px 22px rgba(255, 77, 109, 0.36)',
          color: '#ffffff',
        },
        containedInfo: {
          backgroundImage: 'linear-gradient(135deg, #a8efff, #38d6ff 50%, #1f9fd0)',
          boxShadow: '0 6px 22px rgba(56, 214, 255, 0.3)',
          color: '#03182a',
        },
        outlined: {
          borderWidth: 2,
          borderColor: 'rgba(255, 128, 176, 0.55)',
          color: '#ff8fc0',
          backgroundColor: 'rgba(8, 10, 36, 0.35)',
          '&:hover': {
            borderWidth: 2,
            borderColor: 'rgba(255, 128, 176, 0.95)',
            boxShadow: '0 0 22px rgba(255, 79, 154, 0.25)',
          },
        },
        textSecondary: { color: '#cdb8ff' },
        outlinedSecondary: {
          borderColor: 'rgba(155, 107, 255, 0.6)',
          color: '#cdb8ff',
          '&:hover': {
            borderColor: '#9b6bff',
            boxShadow: '0 0 22px rgba(155, 107, 255, 0.3)',
            backgroundColor: 'rgba(124, 77, 255, 0.14)',
          },
        },
        outlinedSuccess: {
          borderColor: 'rgba(62, 224, 143, 0.55)',
          '&:hover': { borderColor: '#3ee08f', boxShadow: '0 0 22px rgba(62, 224, 143, 0.28)' },
        },
        outlinedError: {
          borderColor: 'rgba(255, 77, 109, 0.55)',
          '&:hover': { borderColor: '#ff4d6d', boxShadow: '0 0 22px rgba(255, 77, 109, 0.28)' },
        },
        text: { padding: '8px 16px' },
      },
    },

    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            fontFamily: '"JetBrains Mono", monospace',
            backgroundColor: 'rgba(16, 14, 52, 0.78)',
            backdropFilter: 'blur(6px)',
            '& fieldset': { borderColor: '#443a8c', borderWidth: 2 },
            '&:hover fieldset': { borderColor: '#b79bff' },
            '&.Mui-focused fieldset': { borderColor: '#ffd23f', borderWidth: 2 },
            '&.Mui-focused': { boxShadow: '0 0 0 4px rgba(255, 210, 63, 0.14)' },
          },
          '& .MuiInputLabel-root.Mui-focused': { color: '#ffe9b0' },
          '& .MuiFormHelperText-root': { fontSize: '0.72rem', marginLeft: 2 },
        },
      },
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: '#12123a',
          backgroundImage:
            'radial-gradient(ellipse 120% 70% at 50% -20%, rgba(155, 107, 255, 0.18), transparent 60%), linear-gradient(165deg, rgba(34, 28, 88,0.97), rgba(8, 10, 36,0.98))',
          border: '1px solid rgba(68, 58, 140, 0.9)',
          boxShadow: '0 30px 80px rgba(0, 0, 0, 0.7), 0 0 60px rgba(155, 107, 255, 0.14)',
          borderRadius: 18,
        },
      },
    },

    MuiBackdrop: {
      styleOverrides: {
        root: { backgroundColor: 'rgba(4, 4, 18, 0.72)' },
      },
    },

    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 10, border: '1px solid transparent', fontWeight: 600 },
        standardError: {
          background: 'rgba(255, 77, 109, 0.14)',
          borderColor: 'rgba(255, 77, 109, 0.45)',
          color: '#ffa3b3',
        },
        standardSuccess: {
          background: 'rgba(62, 224, 143, 0.12)',
          borderColor: 'rgba(62, 224, 143, 0.4)',
          color: '#b8f5cc',
        },
        standardWarning: {
          background: 'rgba(255, 210, 63, 0.13)',
          borderColor: 'rgba(255, 210, 63, 0.4)',
          color: '#ffe19a',
        },
        standardInfo: {
          background: 'rgba(56, 214, 255, 0.12)',
          borderColor: 'rgba(56, 214, 255, 0.42)',
          color: '#cfefff',
        },
      },
    },

    MuiSlider: {
      styleOverrides: {
        root: { height: 6 },
        thumb: {
          '&:hover, &.Mui-focusVisible': { boxShadow: '0 0 0 10px rgba(255, 77, 109, 0.16)' },
        },
        rail: { opacity: 0.22 },
      },
    },

    MuiSwitch: {
      styleOverrides: {
        track: { backgroundColor: '#443a8c', opacity: 1 },
      },
    },

    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          border: '1px solid rgba(255,255,255,0.08)',
        },
      },
    },

    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          background: 'rgba(16, 14, 52, 0.97)',
          border: '1px solid rgba(68, 58, 140, 0.9)',
          fontSize: '0.75rem',
          fontWeight: 600,
        },
      },
    },

    MuiIconButton: {
      styleOverrides: {
        root: { transition: 'color 180ms ease, border-color 180ms ease, background 180ms ease' },
      },
    },

    MuiCircularProgress: {
      styleOverrides: { root: { color: '#ffd23f' } },
    },

    MuiLinearProgress: {
      styleOverrides: {
        root: { backgroundColor: 'rgba(68, 58, 140, 0.6)', borderRadius: 999 },
        bar: { borderRadius: 999 },
      },
    },
  },
})

export default appTheme
