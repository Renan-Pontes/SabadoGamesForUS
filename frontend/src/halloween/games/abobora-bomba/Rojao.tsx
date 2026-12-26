import { useId } from 'react'
import { Box } from '@mui/material'
import type { RojaoMood } from './view'

type RojaoProps = {
  /** Largura em px (a altura é 1,25×). */
  size?: number
  /** Quanto do pavio sobra (0..1); null = pavio inteiro, ainda apagado. */
  fuse?: number | null
  /** Pavio aceso (faísca na ponta). Padrão: aceso quando `fuse` vem com número. */
  lit?: boolean
  /** Cara do rojão. */
  mood?: RojaoMood
  /** 0 parado, 1 tremidinha, 2 tremendo, 3 sacudindo (segundos finais). */
  shake?: 0 | 1 | 2 | 3
  /** Cor do tubo. */
  body?: string
}

/** Ponto da curva do pavio (Bézier quadrática) em `t` (0 = no bico, 1 = na ponta). */
function fusePoint(t: number): [number, number] {
  const p0 = [60, 30]
  const p1 = [70, -6]
  const p2 = [100, 4]
  const a = (1 - t) * (1 - t)
  const b = 2 * (1 - t) * t
  const c = t * t
  return [a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]]
}

const FUSE_PATH = 'M60 30 Q70 -6 100 4'

/** Trança escura só no pedaço que sobra do pavio (traços de 0,05 até `left`). */
function stripes(left: number): string {
  const parts: number[] = []
  for (let at = 0; at < left; at += 0.1) parts.push(Math.min(0.05, left - at), 0.05)
  return [...parts, 0, 2].map((n) => n.toFixed(3)).join(' ')
}

const SHAKE_ANIMATION = [
  'none',
  'abbRojaoWiggle 1.1s ease-in-out infinite',
  'abbRojaoShake 0.3s linear infinite',
  'abbRojaoPanic 0.13s linear infinite',
] as const

/**
 * O rojão-bomba: um tubo gordinho com faixas douradas, bico de foguete e o
 * pavio saindo da ponta. Tem carinha (feliz, nervoso, em pânico) e treme
 * cada vez mais conforme o pavio acaba.
 *
 *   <Rojao size={120} fuse={0.4} mood="nervous" shake={2} />
 */
export default function Rojao({ size = 120, fuse = null, lit, mood = 'happy', shake = 0, body = '#ff4057' }: RojaoProps) {
  const uid = useId().replace(/:/g, '')
  const shine = `abb-shine-${uid}`
  const left = fuse === null ? 1 : Math.max(0, Math.min(1, fuse))
  const sparking = (lit ?? fuse !== null) && left > 0
  const [sx, sy] = fusePoint(left)
  return (
    <Box
      aria-hidden
      sx={{
        width: size,
        height: size * 1.25,
        transformOrigin: '50% 90%',
        animation: SHAKE_ANIMATION[shake],
        '@keyframes abbRojaoWiggle': {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(-3deg)' },
          '75%': { transform: 'rotate(3deg)' },
        },
        '@keyframes abbRojaoShake': {
          '0%, 100%': { transform: 'translate(0, 0) rotate(0deg)' },
          '25%': { transform: 'translate(-3px, 1px) rotate(-6deg)' },
          '50%': { transform: 'translate(2px, -2px) rotate(4deg)' },
          '75%': { transform: 'translate(3px, 1px) rotate(6deg)' },
        },
        '@keyframes abbRojaoPanic': {
          '0%, 100%': { transform: 'translate(0, 0) rotate(0deg) scale(1.04)' },
          '25%': { transform: 'translate(-5px, 2px) rotate(-10deg) scale(0.98)' },
          '50%': { transform: 'translate(4px, -4px) rotate(7deg) scale(1.08)' },
          '75%': { transform: 'translate(5px, 2px) rotate(10deg) scale(1)' },
        },
      }}
    >
      <svg viewBox="0 -12 120 162" width={size} height={size * 1.25} style={{ overflow: 'visible', display: 'block' }}>
        <defs>
          <linearGradient id={shine} x1="0" x2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.38" />
            <stop offset="0.35" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.7" stopColor="#000000" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.34" />
          </linearGradient>
        </defs>

        {/* Pavio: o pedaço queimado fica cinza; o que sobra é corda trançada. */}
        <path d={FUSE_PATH} fill="none" stroke="rgba(120, 116, 150, 0.7)" strokeWidth="5" strokeLinecap="round" />
        {left > 0 && (
          <>
            <path d={FUSE_PATH} pathLength={1} fill="none" stroke="#fff6dc" strokeWidth="5.5" strokeLinecap="round" strokeDasharray={`${left} 2`} />
            <path d={FUSE_PATH} pathLength={1} fill="none" stroke="#c8803a" strokeWidth="5.5" strokeDasharray={stripes(left)} />
          </>
        )}
        {sparking && (
          <>
            <g transform={`translate(${sx} ${sy})`}>
              <circle r="9" fill="#ff9a3d" opacity="0.6">
                <animate attributeName="r" values="7;11;7" dur="0.3s" repeatCount="indefinite" />
              </circle>
              <path d="M0 -10 L2.4 -2.4 L10 0 L2.4 2.4 L0 10 L-2.4 2.4 L-10 0 L-2.4 -2.4 Z" fill="#fffbe8">
                <animateTransform attributeName="transform" type="rotate" values="0;45;0" dur="0.24s" repeatCount="indefinite" />
              </path>
            </g>
          </>
        )}

        {/* Sombra no chão */}
        <ellipse cx="60" cy="144" rx="46" ry="5" fill="rgba(0, 0, 0, 0.3)" />

        {/* Vareta (atrás do tubo) */}
        <path d="M92 70 L101 70 L101 146 L95 146 Z" fill="#a8713a" stroke="#5b3a18" strokeWidth="1.5" />

        {/* Tubo */}
        <path d="M18 62 Q60 72 102 62 L102 136 Q60 150 18 136 Z" fill={body} stroke="#2a0509" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M18 62 Q60 72 102 62 L102 74 Q60 84 18 74 Z" fill="#ffd23f" />
        <path d="M18 126 Q60 140 102 126 L102 136 Q60 150 18 136 Z" fill="#ffd23f" />
        <path d="M18 62 Q60 72 102 62 L102 136 Q60 150 18 136 Z" fill={`url(#${shine})`} />

        {/* Bico de foguete */}
        <path d="M60 24 Q70 28 108 58 Q110 64 102 65 Q60 76 18 65 Q10 64 12 58 Q50 28 60 24 Z" fill="#7c3ff2" stroke="#2a0509" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M60 24 Q50 28 12 58 Q10 64 18 65 L36 69 Q44 42 60 24 Z" fill="rgba(255, 255, 255, 0.24)" />
        <path d="M60 36 L63.4 43.6 L71.6 44.4 L65.4 49.8 L67.2 57.8 L60 53.6 L52.8 57.8 L54.6 49.8 L48.4 44.4 L56.6 43.6 Z" fill="#ffd23f" />

        <Face mood={mood} />
      </svg>
    </Box>
  )
}

function Face({ mood }: { mood: RojaoMood }) {
  const ink = '#2a0509'
  const cheeks = (
    <>
      <ellipse cx="28" cy="104" rx="7" ry="4.5" fill="#ff9aa8" opacity="0.75" />
      <ellipse cx="92" cy="104" rx="7" ry="4.5" fill="#ff9aa8" opacity="0.75" />
    </>
  )
  if (mood === 'happy') {
    return (
      <g>
        <circle cx="34" cy="90" r="6" fill={ink} />
        <circle cx="86" cy="90" r="6" fill={ink} />
        <circle cx="36" cy="88" r="2" fill="#ffffff" />
        <circle cx="88" cy="88" r="2" fill="#ffffff" />
        {cheeks}
        <path d="M42 108 Q60 126 78 108" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />
      </g>
    )
  }
  if (mood === 'nervous') {
    return (
      <g>
        <circle cx="34" cy="90" r="9" fill="#ffffff" stroke={ink} strokeWidth="2.5" />
        <circle cx="86" cy="90" r="9" fill="#ffffff" stroke={ink} strokeWidth="2.5" />
        <circle cx="38" cy="90" r="4" fill={ink} />
        <circle cx="90" cy="90" r="4" fill={ink} />
        <path d="M24 77 L40 80" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        <path d="M96 77 L80 80" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        <path d="M40 116 Q45 110 50 116 T60 116 T70 116 T80 116" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        <path d="M104 70 Q100 78 104 82 Q108 78 104 70 Z" fill="#9fdcff" />
      </g>
    )
  }
  if (mood === 'panic') {
    return (
      <g>
        <circle cx="34" cy="88" r="12" fill="#ffffff" stroke={ink} strokeWidth="2.5" />
        <circle cx="86" cy="88" r="12" fill="#ffffff" stroke={ink} strokeWidth="2.5" />
        <circle cx="34" cy="88" r="3" fill={ink} />
        <circle cx="86" cy="88" r="3" fill={ink} />
        <path d="M20 72 L42 70" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        <path d="M100 72 L78 70" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="60" cy="118" rx="14" ry="13" fill={ink} />
        <ellipse cx="60" cy="124" rx="8" ry="5" fill="#ff6b81" />
        <path d="M106 66 Q101 76 106 81 Q111 76 106 66 Z" fill="#9fdcff" />
        <path d="M14 70 Q10 78 14 82 Q18 78 14 70 Z" fill="#9fdcff" />
      </g>
    )
  }
  // surprised
  return (
    <g>
      <circle cx="34" cy="90" r="9" fill="#ffffff" stroke={ink} strokeWidth="2.5" />
      <circle cx="86" cy="90" r="9" fill="#ffffff" stroke={ink} strokeWidth="2.5" />
      <circle cx="34" cy="90" r="4" fill={ink} />
      <circle cx="86" cy="90" r="4" fill={ink} />
      {cheeks}
      <ellipse cx="60" cy="114" rx="7" ry="8" fill={ink} />
    </g>
  )
}
