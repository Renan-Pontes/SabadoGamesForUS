import { useId, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Box } from '@mui/material'
import { FESTIVE_ROUND_FONT, VIRADA_COLORS, scatter, useReducedMotion, withAlpha } from '../../ui'
import './espiao.css'

/**
 * Cenário do "Espião da Virada", desenhado aqui mesmo (SVG leve, sem sorteio
 * no render): o caramelo espião de roupa branca, a garrafa que chacoalha no
 * rufar, a taça que seca (o cronômetro da conversa), o relógio da meia-noite,
 * o título dourado e a chuva de confete. (A praia ao fundo é da camada global.)
 */

/** O espião da casa: um caramelo de óculos escuros, chapéu e roupa branca de réveillon. */
export function SpyMascot({ size = '10rem', wiggle = true }: { size?: string; wiggle?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  return (
    <svg
      viewBox="0 0 200 212"
      aria-hidden
      className={wiggle ? 'ep-mascot' : undefined}
      style={{ display: 'inline-block', height: size, width: 'auto', overflow: 'visible', filter: `drop-shadow(0 0 28px ${withAlpha(VIRADA_COLORS.gold, 0.35)})` }}
    >
      <defs>
        <clipPath id={`${id}-lens`}>
          <rect x="54" y="82" width="40" height="25" rx="10" />
          <rect x="106" y="82" width="40" height="25" rx="10" />
        </clipPath>
      </defs>
      <path className="ep-tail" d="M146 196 C 178 192 190 168 178 146" stroke="#d58f3f" strokeWidth="13" strokeLinecap="round" fill="none" />
      {/* Camisa branca aberta e o colar de contas */}
      <path d="M44 212 C44 170 68 150 100 150 C132 150 156 170 156 212 Z" fill="#fffaf0" />
      <path d="M80 152 L100 184 L120 152 Z" fill="#e2a256" />
      <path d="M80 152 L100 184 L94 212 M120 152 L100 184" stroke="#d8cdb4" strokeWidth="3" fill="none" />
      <path d="M78 158 Q100 186 122 158" stroke={VIRADA_COLORS.coral} strokeWidth="4" strokeDasharray="1 7" strokeLinecap="round" fill="none" />
      <g className={wiggle ? 'ep-head' : undefined}>
        <path className="ep-ear" d="M56 74 C30 74 18 102 26 132 C44 134 58 116 62 96 Z" fill="#a9682a" />
        <path className="ep-ear ep-ear--r" d="M144 74 C170 74 182 102 174 132 C156 134 142 116 138 96 Z" fill="#a9682a" />
        <ellipse cx="100" cy="104" rx="50" ry="47" fill="#dc9846" />
        <ellipse cx="100" cy="126" rx="29" ry="21" fill="#f6d6a6" />
        <path d="M100 124 v7 M100 131 q-9 9 -18 2 M100 131 q9 9 18 2" stroke="#4a2a14" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M95 137 q6 14 12 0 Z" fill="#ff7a88" />
        <ellipse cx="100" cy="117" rx="11" ry="8" fill="#2b1a12" />
        <ellipse cx="96" cy="114" rx="3" ry="2" fill="#ffffff" opacity="0.6" />
        {/* Óculos escuros com o reflexo dos fogos passando */}
        <rect x="54" y="82" width="40" height="25" rx="10" fill="#12122e" stroke={VIRADA_COLORS.gold} strokeWidth="3" />
        <rect x="106" y="82" width="40" height="25" rx="10" fill="#12122e" stroke={VIRADA_COLORS.gold} strokeWidth="3" />
        <path d="M94 91 Q100 86 106 91" stroke={VIRADA_COLORS.gold} strokeWidth="4" fill="none" />
        <g clipPath={`url(#${id}-lens)`}>
          <g className="ep-glint">
            <path d="M20 112 L34 78 L44 78 L30 112 Z" fill="#ffffff" opacity="0.55" />
            <path d="M48 112 L62 78 L66 78 L52 112 Z" fill={VIRADA_COLORS.pink} opacity="0.7" />
          </g>
        </g>
        {/* Chapéu de quem foi pra Copacabana disfarçado */}
        <path d="M64 62 C62 30 80 18 100 25 C120 18 138 30 136 62 Z" fill="#fff4d8" />
        <path d="M64 62 C64 54 64 50 65 46 Q100 58 135 46 C136 52 136 56 136 62 Z" fill={VIRADA_COLORS.pink} />
        <ellipse cx="100" cy="63" rx="64" ry="11" fill="#fff4d8" />
        <ellipse cx="100" cy="66" rx="58" ry="7" fill="#000000" opacity="0.1" />
      </g>
    </svg>
  )
}

/** Garrafa de espumante. `shake` = chacoalhando no rufar, pronta para estourar. */
export function Bottle({ size = 120, shake = false, tilt = 0, style }: { size?: number | string; shake?: boolean; tilt?: number; style?: CSSProperties }) {
  return (
    <Box aria-hidden sx={{ height: size, transform: `rotate(${tilt}deg)`, ...style }}>
      <svg viewBox="0 0 80 230" className={shake ? 'ep-shake' : undefined} style={{ display: 'block', height: '100%', width: 'auto', overflow: 'visible' }}>
        <g className={shake ? 'ep-cork' : undefined}>
          <path d="M31 8 Q40 0 49 8 L47 26 L33 26 Z" fill="#d9a871" />
          <path d="M30 20 H50" stroke="#8c6a3f" strokeWidth="2" />
        </g>
        <path d="M31 24 H49 V74 C49 92 68 98 68 122 V214 Q68 226 56 226 H24 Q12 226 12 214 V122 C12 98 31 92 31 74 Z" fill="#1c6b46" />
        <path d="M31 24 H49 V74 C49 80 51 84 54 88 H26 C29 84 31 80 31 74 Z" fill={VIRADA_COLORS.gold} />
        <path d="M20 128 V206" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.28" />
        <rect x="12" y="136" width="56" height="50" fill="#fff6dc" />
        <rect x="12" y="140" width="56" height="3" fill={VIRADA_COLORS.gold} />
        <rect x="12" y="179" width="56" height="3" fill={VIRADA_COLORS.gold} />
        <text x="40" y="168" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="21" fill="#7a4a00">
          2027
        </text>
      </svg>
    </Box>
  )
}

const BOWL = 'M30 12 C30 92 40 146 62 154 C84 146 94 92 94 12 Z'
const BUBBLES = [
  { x: 46, delay: 0, dur: 2.6, r: 2.6 },
  { x: 58, delay: -1.1, dur: 2.1, r: 2 },
  { x: 68, delay: -0.5, dur: 2.9, r: 3 },
  { x: 78, delay: -1.8, dur: 2.4, r: 2.2 },
  { x: 62, delay: -2.2, dur: 3.2, r: 2.4 },
] as const

/** A taça que vai secando: `level` de 1 (cheia) a 0 (acabou a conversa). */
export function Flute({ level = 1, urgent = false, size = 260 }: { level?: number; urgent?: boolean; size?: number | string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const full = Math.min(1, Math.max(0, level))
  const drop = 26 + (1 - full) * 126
  return (
    <svg viewBox="0 0 124 260" aria-hidden style={{ display: 'block', height: size, width: 'auto', overflow: 'visible' }}>
      <defs>
        <clipPath id={`${id}-bowl`}>
          <path d={BOWL} />
        </clipPath>
        <linearGradient id={`${id}-wine`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={urgent ? '#ff9ab0' : '#ffeeb0'} />
          <stop offset="100%" stopColor={urgent ? '#ff3d6e' : '#f5a623'} />
        </linearGradient>
      </defs>
      <path d={BOWL} fill="#ffffff" opacity="0.1" />
      <g clipPath={`url(#${id}-bowl)`}>
        <g style={{ transform: `translateY(${drop}px)`, transition: 'transform 600ms linear' }}>
          <rect x="20" y="0" width="84" height="170" fill={`url(#${id}-wine)`} />
          <ellipse className="ep-surface" cx="62" cy="0" rx="36" ry="5" fill="#fffbe8" opacity="0.9" />
        </g>
        {full > 0.04 &&
          BUBBLES.map((bubble, index) => (
            <circle
              key={index}
              className="ep-bubble"
              cx={bubble.x}
              cy="148"
              r={bubble.r}
              fill="#ffffff"
              style={{ '--ep-rise': `${drop - 142}px`, animationDuration: `${bubble.dur}s`, animationDelay: `${bubble.delay}s` } as CSSProperties}
            />
          ))}
      </g>
      <path d={BOWL} fill="none" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="3" />
      <path d="M40 28 C40 78 46 116 54 132" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M62 154 V240" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="62" cy="246" rx="36" ry="8" fill="#ffffff" opacity="0.75" />
    </svg>
  )
}

/** Duas taças brindando (enfeite do placar e do fim). */
export function Toast({ size = 110 }: { size?: number | string }) {
  return (
    <Box aria-hidden sx={{ display: 'inline-flex', flexShrink: 0 }}>
      <Box className="ep-toast-l" sx={{ mr: '-14px' }}>
        <Flute size={size} />
      </Box>
      <Box className="ep-toast-r">
        <Flute size={size} urgent />
      </Box>
    </Box>
  )
}

/** Mostrador do prazo: um relógio de meia-noite com doze marcas girando devagar. */
export function MidnightClock({ value, color, urgent }: { value: ReactNode; color: string; urgent: boolean }) {
  return (
    <Box className={urgent ? 'animate-urgent' : undefined} sx={{ position: 'relative', flexShrink: 0, width: 'clamp(116px, 9.4vw, 156px)', aspectRatio: '1', display: 'grid', placeItems: 'center' }}>
      <svg viewBox="0 0 120 120" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', filter: `drop-shadow(0 0 14px ${withAlpha(color, 0.55)})` }}>
        <circle cx="60" cy="60" r="46" fill={VIRADA_COLORS.night} stroke={color} strokeWidth="5" />
        <g className="ep-turn">
          {Array.from({ length: 12 }, (_, index) => (
            <path key={index} d="M60 1 V9" stroke={index % 3 === 0 ? VIRADA_COLORS.white : color} strokeWidth={index % 3 === 0 ? 5 : 3} strokeLinecap="round" transform={`rotate(${index * 30} 60 60)`} />
          ))}
        </g>
      </svg>
      <Box component="span" sx={{ position: 'relative', fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, fontSize: 'clamp(3rem, 4vw, 4.4rem)', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </Box>
    </Box>
  )
}

/** Um estouro de fogos parado no lugar, pulsando (enfeite da carta fechada). */
export function Burst({ color, size, delay = 0, style }: { color: string; size: number; delay?: number; style?: CSSProperties }) {
  if (size <= 0) return null
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} aria-hidden className="ep-burst" style={{ position: 'absolute', overflow: 'visible', animationDelay: `${delay}s`, ...style }}>
      {Array.from({ length: 14 }, (_, index) => (
        <g key={index} transform={`rotate(${(index * 360) / 14})`}>
          <path d={index % 2 ? 'M0 -14 V-34' : 'M0 -18 V-42'} stroke={color} strokeWidth="2.6" strokeLinecap="round" />
          <circle cy={index % 2 ? -39 : -47} r="2.2" fill={VIRADA_COLORS.white} />
        </g>
      ))}
    </svg>
  )
}

const SPARKLE_SPOTS = [
  { left: '6%', top: '12%', size: '2.4rem', delay: 0 },
  { left: '90%', top: '8%', size: '3rem', delay: -0.7 },
  { left: '3%', top: '62%', size: '1.8rem', delay: -1.3 },
  { left: '94%', top: '52%', size: '2.2rem', delay: -0.4 },
  { left: '18%', top: '82%', size: '1.6rem', delay: -1 },
  { left: '78%', top: '80%', size: '2rem', delay: -1.6 },
] as const

const SPARKLE_COLORS = [VIRADA_COLORS.gold, VIRADA_COLORS.pink, VIRADA_COLORS.cyan] as const

/** Brilhos de fogos ao longe (o pai precisa ser position: relative). */
export function Sparkles({ color }: { color?: string }) {
  return (
    <>
      {SPARKLE_SPOTS.map((spot, index) => {
        const tone = color ?? SPARKLE_COLORS[index % SPARKLE_COLORS.length]
        return (
          <Box
            key={index}
            aria-hidden
            className="ep-sparkle"
            sx={{ position: 'absolute', left: spot.left, top: spot.top, fontSize: spot.size, lineHeight: 1, color: tone, textShadow: `0 0 14px ${withAlpha(tone, 0.85)}`, animationDelay: `${spot.delay}s`, pointerEvents: 'none' }}
          >
            ✦
          </Box>
        )
      })}
    </>
  )
}

/** Título da festa: letra redonda, dourado de champanhe. */
export function FestiveTitle({ children, size, align = 'center', color }: { children: ReactNode; size: string; align?: 'left' | 'center'; color?: string }) {
  const tone = color ?? VIRADA_COLORS.gold
  return (
    <Box
      component="h2"
      sx={{
        m: 0,
        fontFamily: FESTIVE_ROUND_FONT,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.04,
        letterSpacing: '-0.01em',
        textAlign: align,
        color: tone,
        filter: `drop-shadow(0 4px 0 rgba(0, 0, 0, 0.5)) drop-shadow(0 0 22px ${withAlpha(tone, 0.4)})`,
      }}
    >
      <span className={color ? undefined : 'ep-gold'}>{children}</span>
    </Box>
  )
}

const RAIN = ['🎊', '🥂', '✨', '🍾', '🩴', '🎆', '🍇', '🎉', '⭐', '🥳'] as const
const CONFETTI = [VIRADA_COLORS.gold, VIRADA_COLORS.pink, VIRADA_COLORS.cyan, VIRADA_COLORS.green, VIRADA_COLORS.violet, VIRADA_COLORS.white] as const

/** Chuva de confete (e um chinelo ou outro) na vitória. Tela cheia, sem clique. */
export function ConfettiRain({ count = 44 }: { count?: number }) {
  const reduced = useReducedMotion()
  if (reduced || typeof document === 'undefined') return null
  return createPortal(
    <div aria-hidden style={{ position: 'fixed', inset: 0, zIndex: 1150, pointerEvents: 'none', overflow: 'hidden' }}>
      {Array.from({ length: Math.max(1, Math.min(90, count)) }, (_, index) => {
        const emoji = index % 3 === 0
        const style = {
          left: `${scatter(index, 41) * 100}%`,
          fontSize: `${22 + scatter(index, 42) * 26}px`,
          '--ep-dur': `${4 + scatter(index, 43) * 4}s`,
          '--ep-delay': `${-scatter(index, 44) * 8}s`,
          '--ep-drift': `${(scatter(index, 45) - 0.5) * 180}px`,
          '--ep-spin': `${(scatter(index, 46) - 0.5) * 900}deg`,
          ...(emoji ? {} : { width: 10 + scatter(index, 47) * 8, height: 16 + scatter(index, 48) * 12, borderRadius: 3, background: CONFETTI[index % CONFETTI.length] }),
        } as CSSProperties
        return (
          <span key={index} className="ep-fall" style={style}>
            {emoji ? RAIN[(index / 3) % RAIN.length] : null}
          </span>
        )
      })}
    </div>,
    document.body,
  )
}
