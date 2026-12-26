/** Botões do celular do Palavra-Chave: grandes, sem caixa alta, uma cor por ação. */
export const bigButton = (color: string, ink: string) =>
  ({
    width: '100%',
    minHeight: 56,
    px: 1.5,
    borderRadius: '16px',
    fontSize: '1.15rem',
    fontWeight: 800,
    lineHeight: 1.15,
    letterSpacing: 0,
    textTransform: 'none',
    backgroundImage: 'none',
    bgcolor: color,
    color: ink,
    boxShadow: '0 4px 0 rgba(0,0,0,0.35)',
    '&:hover': { bgcolor: color, backgroundImage: 'none', filter: 'brightness(1.08)' },
    '&.Mui-disabled': { bgcolor: 'rgba(255,255,255,0.12)', color: 'var(--text-secondary)', boxShadow: 'none' },
  }) as const

export const softButton = {
  minHeight: 46,
  px: 1.5,
  borderRadius: '14px',
  border: '2px solid rgba(255,255,255,0.24)',
  bgcolor: 'rgba(8,10,36,0.7)',
  color: '#fffaf0',
  fontSize: '1.02rem',
  fontWeight: 700,
  letterSpacing: 0,
  lineHeight: 1.15,
  textTransform: 'none',
  '&:hover': { bgcolor: 'rgba(40,34,90,0.85)' },
} as const
