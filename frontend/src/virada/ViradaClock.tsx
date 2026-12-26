import { Box } from '@mui/material'
import type { SxProps, Theme } from '@mui/material/styles'
import { countdownAt, pad2, shortClock, sinceText, splitTime } from './countdown'
import { useViradaTime } from './clock'
import './virada.css'

type ViradaClockProps = {
  /** 'full' = dias/horas/min/seg em plaquinhas; 'chip' = pílula de uma linha (cabeçalho da TV). */
  variant?: 'full' | 'chip'
  /** Tamanho da letra dos números (qualquer valor CSS; tudo escala junto). */
  size?: string | Record<string, string>
  sx?: SxProps<Theme>
}

/**
 * Relógio da virada: conta até 1º de janeiro de 2027 na hora do aparelho.
 * Depois da meia-noite vira "2027 começou há..." e, passados uns dias, some.
 *
 *   <ViradaClock size="clamp(1.4rem, 3vh, 2.4rem)" />
 *   <ViradaClock variant="chip" />
 */
export default function ViradaClock({ variant = 'full', size = '1.6rem', sx }: ViradaClockProps) {
  const { now, target } = useViradaTime()
  const state = countdownAt(now, target)
  const extra = Array.isArray(sx) ? sx : sx ? [sx] : []

  if (state.phase === 'gone') return null

  if (state.phase === 'party' || state.phase === 'since') {
    return (
      <Box className="vd-chip" sx={[{ fontSize: size }, ...extra]}>
        <span aria-hidden>🥂</span>
        {state.phase === 'party' ? 'FELIZ 2027!' : sinceText(state.elapsed)}
      </Box>
    )
  }

  const urgent = state.phase !== 'before'

  if (variant === 'chip') {
    return (
      <Box
        className={urgent ? 'vd-chip vd-chip--urgent' : 'vd-chip'}
        aria-label="Quanto falta para 2027"
        role="timer"
        sx={[{ fontSize: size }, ...extra]}
      >
        <span aria-hidden>🎆</span>
        <span>{shortClock(state.remaining)}</span>
      </Box>
    )
  }

  const { days, hours, minutes, seconds } = splitTime(state.remaining)
  const cells = [
    { label: days === 1 ? 'dia' : 'dias', value: String(days), show: days > 0 },
    { label: 'horas', value: pad2(hours), show: days > 0 || hours > 0 },
    { label: 'min', value: pad2(minutes), show: true },
    { label: 'seg', value: pad2(seconds), show: true },
  ].filter((cell) => cell.show)

  return (
    <Box
      role="timer"
      aria-label="Quanto falta para 2027"
      sx={[{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '0.25em', fontSize: size }, ...extra]}
    >
      <Box
        sx={{
          fontSize: '0.42em',
          fontWeight: 700,
          letterSpacing: '0.22em',
          textTransform: 'uppercase',
          color: '#ffe9b0',
          whiteSpace: 'nowrap',
          textShadow: '0 1px 6px rgba(0,0,0,0.7)',
        }}
      >
        {urgent ? 'Copo na mão! Falta' : 'Falta pra 2027'}
      </Box>
      <Box sx={{ display: 'flex', gap: '0.22em' }}>
        {cells.map((cell) => (
          <div key={cell.label} className="vd-clock-cell">
            <Box
              component="span"
              key={cell.value}
              className={cell.label === 'seg' ? 'vd-flip' : undefined}
              sx={{ fontFamily: 'var(--font-display)', fontWeight: 700, lineHeight: 1.05, color: urgent ? '#ffd23f' : '#fffaf0' }}
            >
              {cell.value}
            </Box>
            <Box component="span" sx={{ fontSize: '0.34em', fontWeight: 700, letterSpacing: '0.06em', color: '#c9bff0', lineHeight: 1 }}>
              {cell.label}
            </Box>
          </div>
        ))}
      </Box>
    </Box>
  )
}
