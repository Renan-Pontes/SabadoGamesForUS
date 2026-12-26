import type { CSSProperties } from 'react'
import { Box } from '@mui/material'
import type { SxProps, Theme } from '@mui/material'
import { NUMBER_FONT, NIGHT } from './look'

/**
 * Carta da Mente da Virada (1–100). Tudo em `em`: o tamanho da carta vem do
 * `size` (font-size da raiz), então a mesma carta serve de miniatura no
 * celular e de cartaz na TV, sem JavaScript medindo tela.
 *
 *   <MenteCard value={34} size="clamp(18px, 2.4vh, 34px)" anim="land" />
 *   <MenteCard faceDown size="6px" />
 *
 * Frente: número grande (azul nos baixos, dourado no meio, rosa nos
 * altos), foguinho no canto, número repetido nos dois cantos de cima (dá
 * para ler no leque) e um pavio que queima de 1 a 100.
 */

export type CardAnim = 'none' | 'deal' | 'land' | 'flip'

type MenteCardProps = {
  value?: number
  faceDown?: boolean
  /** font-size da raiz: a carta mede 6em × 8.4em. */
  size?: string
  highlight?: boolean
  /** Carimbo "OPS!" de carta jogada cedo demais. */
  mistake?: boolean
  dim?: boolean
  anim?: CardAnim
  /** Atraso da animação de entrada, em ms. */
  delay?: number
  /** Rotação final, em graus. */
  tilt?: number
  label?: string
  sx?: SxProps<Theme>
}

function inkFor(value: number): string {
  if (value <= 33) return NIGHT.inkLow
  if (value <= 66) return NIGHT.inkMid
  return NIGHT.ink
}

const ANIMS: Record<CardAnim, string | undefined> = {
  none: undefined,
  deal: 'rmmDeal 520ms cubic-bezier(0.22, 1, 0.36, 1) both',
  land: 'rmmLand 760ms cubic-bezier(0.2, 1.3, 0.4, 1) both',
  flip: 'rmmFlip 640ms cubic-bezier(0.22, 1, 0.36, 1) both',
}

const KEYFRAMES = {
  '@keyframes rmmDeal': {
    '0%': { opacity: 0, transform: 'translateY(-2.5em) rotate(-14deg) scale(0.7)' },
    '70%': { opacity: 1, transform: 'translateY(0.2em) rotate(calc(var(--tilt) + 3deg)) scale(1.03)' },
    '100%': { opacity: 1, transform: 'rotate(var(--tilt))' },
  },
  '@keyframes rmmLand': {
    '0%': { opacity: 0, transform: 'translate(-3em, -9em) rotate(-40deg) scale(1.6)' },
    '55%': { opacity: 1, transform: 'translate(0, 0.3em) rotate(calc(var(--tilt) + 6deg)) scale(0.96)' },
    '75%': { transform: 'translate(0, -0.15em) rotate(calc(var(--tilt) - 2deg)) scale(1.03)' },
    '100%': { opacity: 1, transform: 'rotate(var(--tilt))' },
  },
  '@keyframes rmmFlip': {
    '0%': { opacity: 0, transform: 'rotateY(90deg) scale(0.85)' },
    '60%': { opacity: 1, transform: 'rotateY(-12deg) scale(1.05) rotate(var(--tilt))' },
    '100%': { opacity: 1, transform: 'rotateY(0deg) rotate(var(--tilt))' },
  },
} as const

export default function MenteCard({
  value,
  faceDown = false,
  size = '16px',
  highlight = false,
  mistake = false,
  dim = false,
  anim = 'none',
  delay = 0,
  tilt = 0,
  label,
  sx,
}: MenteCardProps) {
  const root: SxProps<Theme> = {
    ...KEYFRAMES,
    '--tilt': `${tilt}deg`,
    fontSize: size,
    width: '6em',
    height: '8.4em',
    flexShrink: 0,
    position: 'relative',
    borderRadius: '0.55em',
    transform: 'rotate(var(--tilt))',
    animation: ANIMS[anim],
    animationDelay: `${delay}ms`,
    opacity: dim ? 0.6 : 1,
    userSelect: 'none',
    transition: 'transform 220ms ease, box-shadow 220ms ease, opacity 220ms ease',
  } as SxProps<Theme>

  if (faceDown || value === undefined) {
    return (
      <Box
        role="img"
        aria-label={label ?? 'Carta virada para baixo'}
        sx={[
          root,
          {
            background: [
              'radial-gradient(circle at 50% 50%, rgba(255, 210, 63, 0.28) 0 1.2em, transparent 1.25em)',
              'repeating-linear-gradient(45deg, rgba(255,255,255,0.09) 0 0.35em, transparent 0.35em 0.7em)',
              `linear-gradient(160deg, #6a35d6, ${NIGHT.clothDark})`,
            ].join(', '),
            border: `0.14em solid ${NIGHT.goldLight}`,
            boxShadow: highlight
              ? `0 0.6em 1.4em rgba(0,0,0,0.5), 0 0 1.6em ${NIGHT.gold}`
              : '0 0.45em 1em rgba(0,0,0,0.45)',
          },
          ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
        ]}
      >
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: '0.35em',
            borderRadius: '0.35em',
            border: '0.06em solid rgba(255, 250, 240, 0.6)',
          }}
        />
        <Box
          component="svg"
          viewBox="0 0 40 40"
          aria-hidden
          sx={{ position: 'absolute', left: '50%', top: '50%', width: '3em', height: '3em', transform: 'translate(-50%, -50%)' }}
        >
          {/* Relógio a um minutinho da meia-noite */}
          <circle cx="20" cy="20" r="16" fill={NIGHT.cream} stroke={NIGHT.gold} strokeWidth="3" />
          {[0, 90, 180, 270].map((deg) => (
            <line key={deg} x1="20" y1="7" x2="20" y2="10.5" stroke={NIGHT.cloth} strokeWidth="2" strokeLinecap="round" transform={`rotate(${deg} 20 20)`} />
          ))}
          <line x1="20" y1="20" x2="20" y2="12" stroke={NIGHT.cloth} strokeWidth="2.8" strokeLinecap="round" transform="rotate(-6 20 20)" />
          <line x1="20" y1="20" x2="20" y2="8.5" stroke={NIGHT.pink} strokeWidth="2" strokeLinecap="round" transform="rotate(-20 20 20)" />
          <circle cx="20" cy="20" r="2" fill={NIGHT.pink} />
        </Box>
      </Box>
    )
  }

  const ink = inkFor(value)
  const digits = String(value)
  const corner: CSSProperties = {
    position: 'absolute',
    fontFamily: NUMBER_FONT,
    fontWeight: 700,
    fontSize: '1.15em',
    lineHeight: 1,
    color: ink,
  }

  return (
    <Box
      role="img"
      aria-label={label ?? `Carta ${value}`}
      sx={[
        root,
        {
          background: `linear-gradient(160deg, #ffffff 0%, ${NIGHT.cream} 45%, ${NIGHT.creamShade} 100%)`,
          border: highlight ? `0.14em solid ${NIGHT.gold}` : '0.1em solid rgba(120, 80, 30, 0.25)',
          boxShadow: highlight
            ? `0 0.7em 1.6em rgba(0,0,0,0.55), 0 0 1.8em rgba(255, 210, 63, 0.75)`
            : '0 0.45em 1.1em rgba(0,0,0,0.45)',
          filter: mistake ? 'saturate(0.8)' : undefined,
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {/* Moldura rosa com filete dourado */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: '0.3em',
          borderRadius: '0.35em',
          border: `0.09em solid ${NIGHT.pink}`,
          boxShadow: `inset 0 0 0 0.07em ${NIGHT.goldLight}`,
        }}
      />
      {/* Fogo de artifício de marca d'água */}
      <Box
        aria-hidden
        component="svg"
        viewBox="0 0 40 40"
        sx={{ position: 'absolute', left: '50%', top: '46%', width: '4.6em', height: '4.6em', transform: 'translate(-50%, -50%)', opacity: 0.09 }}
      >
        {Array.from({ length: 10 }, (_, index) => (
          <g key={index} transform={`rotate(${index * 36} 20 20)`} stroke={ink} strokeWidth="2.2" strokeLinecap="round">
            <line x1="20" y1="13" x2="20" y2={index % 2 ? 7 : 4} />
            <circle cx="20" cy={index % 2 ? 3.5 : 0.8} r="0.6" />
          </g>
        ))}
      </Box>

      <span aria-hidden style={{ ...corner, top: '0.55em', left: '0.55em' }}>
        {digits}
      </span>
      <span aria-hidden style={{ ...corner, top: '0.55em', right: '0.55em' }}>
        {digits}
      </span>
      <Spark sx={{ position: 'absolute', bottom: '1.35em', left: '0.5em', width: '1.2em' }} />
      <Spark sx={{ position: 'absolute', bottom: '1.35em', right: '0.5em', width: '1.2em', transform: 'rotate(22deg)' }} />

      {/* O número, grande */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          pb: '0.5em',
          fontFamily: NUMBER_FONT,
          fontWeight: 700,
          fontSize: digits.length >= 3 ? '2.35em' : '3.2em',
          letterSpacing: '-0.03em',
          lineHeight: 1,
          color: ink,
          textShadow: '0 0.04em 0 rgba(255,255,255,0.9), 0 0.06em 0.12em rgba(0,0,0,0.12)',
        }}
      >
        {digits}
      </Box>

      {/* Pavio: onde o número cai entre 1 e 100 */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          left: '0.75em',
          right: '0.75em',
          bottom: '0.72em',
          height: '0.32em',
          borderRadius: '1em',
          background: 'rgba(120, 80, 30, 0.14)',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            width: `${Math.max(4, Math.min(100, value))}%`,
            height: '100%',
            borderRadius: '1em',
            background: `linear-gradient(90deg, ${NIGHT.cyan}, ${NIGHT.gold} 50%, ${NIGHT.pink})`,
          }}
        />
      </Box>

      {mistake && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            left: '50%',
            top: '72%',
            transform: 'translate(-50%, -50%) rotate(-12deg)',
            px: '0.35em',
            py: '0.05em',
            border: `0.12em solid ${NIGHT.pink}`,
            borderRadius: '0.3em',
            color: NIGHT.pink,
            background: 'rgba(255, 250, 240, 0.82)',
            fontFamily: NUMBER_FONT,
            fontWeight: 700,
            fontSize: '1.05em',
            letterSpacing: '0.06em',
            lineHeight: 1.1,
            whiteSpace: 'nowrap',
          }}
        >
          OPS!
        </Box>
      )}
    </Box>
  )
}

/** Foguinho do canto da carta: um estouro de oito pontas. */
export function Spark({ sx }: { sx?: SxProps<Theme> }) {
  return (
    <Box component="svg" viewBox="0 0 24 24" aria-hidden sx={[{ display: 'block', height: 'auto' }, ...(Array.isArray(sx) ? sx : sx ? [sx] : [])]}>
      {Array.from({ length: 8 }, (_, index) => (
        <line
          key={index}
          x1="12"
          y1="8"
          x2="12"
          y2="2.5"
          stroke={[NIGHT.pink, NIGHT.gold, NIGHT.violet, NIGHT.coral][index % 4]}
          strokeWidth="2.8"
          strokeLinecap="round"
          transform={`rotate(${index * 45} 12 12)`}
        />
      ))}
      <circle cx="12" cy="12" r="2" fill={NIGHT.gold} />
    </Box>
  )
}

/** Verso miniatura (barato) para contar cartas na mão de cada um. */
export function MiniBack({ size = 14, tilt = 0 }: { size?: number; tilt?: number }) {
  return (
    <Box
      aria-hidden
      sx={{
        width: size,
        height: Math.round(size * 1.4),
        borderRadius: `${Math.max(2, size / 6)}px`,
        background: `repeating-linear-gradient(45deg, rgba(255,255,255,0.14) 0 2px, transparent 2px 4px), linear-gradient(160deg, #6a35d6, ${NIGHT.clothDark})`,
        border: `1.5px solid ${NIGHT.goldLight}`,
        boxShadow: '0 2px 4px rgba(0,0,0,0.4)',
        transform: `rotate(${tilt}deg)`,
        flexShrink: 0,
      }}
    />
  )
}
