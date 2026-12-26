import { useId, type CSSProperties } from 'react'
import { ChristmasAvatar, useAvatar } from '../../../natal/avatars'
import { VIRADA_COLORS } from '../../ui'

/** Os desenhos do jogo: o taco, a cabeça com galo e o estouro da pancada. */

const C = VIRADA_COLORS

/**
 * O taco, em pé: cabo embaixo, ponta em cima (viewBox 90×440, eixo no x = 45).
 * Quem gira é o pai, com a origem no cabo.
 */
export function Bat({ gold = false, className, style }: { gold?: boolean; className?: string; style?: CSSProperties }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const wood = gold ? ['#fff3b8', '#ffd23f', '#c78a00'] : ['#f3cf98', '#d39a56', '#8f5a27']
  const body = 'M45 4 C66 4 74 20 74 46 C74 120 66 180 58 262 C55 296 54 330 54 392 L36 392 C36 330 35 296 32 262 C24 180 16 120 16 46 C16 20 24 4 45 4 Z'
  return (
    <svg viewBox="0 0 90 440" className={className} style={{ display: 'block', overflow: 'visible', ...style }} aria-hidden>
      <defs>
        <linearGradient id={`${uid}w`} x1="0" x2="1">
          <stop offset="0" stopColor={wood[1]} />
          <stop offset="0.32" stopColor={wood[0]} />
          <stop offset="0.62" stopColor={wood[1]} />
          <stop offset="1" stopColor={wood[2]} />
        </linearGradient>
        <clipPath id={`${uid}c`}>
          <path d={body} />
        </clipPath>
      </defs>
      <path d={body} fill={`url(#${uid}w)`} stroke="#4a2a10" strokeWidth={5} strokeLinejoin="round" />
      <g clipPath={`url(#${uid}c)`}>
        {/* Veios da madeira e o nó. */}
        <g fill="none" stroke={gold ? '#b27a00' : '#8f5a27'} strokeWidth={2} opacity={0.5}>
          <path d="M30 10 C26 90 34 170 40 262" />
          <path d="M44 6 C48 100 44 190 46 270" />
          <path d="M60 14 C66 90 56 180 52 260" />
          <ellipse cx={34} cy={196} rx={4} ry={9} />
          <ellipse cx={34} cy={196} rx={8} ry={16} />
        </g>
        {/* Fita no cabo: rosa e dourada, enrolada. */}
        <rect x={28} y={284} width={34} height={112} fill={C.pink} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M26 ${300 + i * 18} L64 ${288 + i * 18}`} stroke={i % 2 ? C.gold : '#c42a72'} strokeWidth={5} />
        ))}
        <rect x={14} y={24} width={62} height={9} fill={C.violet} />
        <rect x={14} y={36} width={62} height={4} fill={C.gold} />
        <path d="M22 30 C20 100 27 160 33 240" stroke="#fff" strokeWidth={6} opacity={0.38} fill="none" strokeLinecap="round" />
      </g>
      {/* Adesivos da Virada. */}
      <g transform="rotate(-8 45 78)">
        <rect x={21} y={60} width={48} height={34} rx={8} fill={C.night} stroke="#fff" strokeWidth={3} />
        <text x={45} y={84} textAnchor="middle" fontFamily="'Fredoka', sans-serif" fontWeight={700} fontSize={20} fill={C.gold}>2027</text>
      </g>
      <g transform="translate(45 128) rotate(10)">
        <path d="M0 -17 L5 -6 L17 -5 L8 3 L11 15 L0 9 L-11 15 L-8 3 L-17 -5 L-5 -6 Z" fill={C.gold} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
      </g>
      <g transform="translate(46 172)">
        <circle r={13} fill={C.cyan} stroke="#fff" strokeWidth={3} />
        <path d="M-5 -3 h0.1 M5 -3 h0.1" stroke={C.night} strokeWidth={4} strokeLinecap="round" />
        <path d="M-6 3 Q0 9 6 3" stroke={C.night} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      </g>
      <rect x={24} y={392} width={42} height={24} rx={11} fill={`url(#${uid}w)`} stroke="#4a2a10" strokeWidth={5} />
    </svg>
  )
}

const BUMPS = [
  { x: 32, y: 3, r: 1, tilt: 0 },
  { x: 17, y: 8, r: 0.82, tilt: -24 },
  { x: 47, y: 8, r: 0.82, tilt: 24 },
] as const

/** A cabeça da pessoa: o avatar da mesa, com os galos que já levou e o capacete. */
export function Head({
  id,
  name,
  galos = 0,
  helmet = false,
  dizzy = false,
  fresh = false,
  size = '100%',
}: {
  id: number
  name: string
  galos?: number
  helmet?: boolean
  /** Estrelinhas girando em volta. */
  dizzy?: boolean
  /** O último galo acabou de nascer (cresce na hora). */
  fresh?: boolean
  size?: number | string
}) {
  const avatar = useAvatar({ id, name })
  const bumps = BUMPS.slice(0, Math.min(3, galos))
  return (
    <span style={{ position: 'relative', display: 'block', width: size, aspectRatio: '1', flexShrink: 0 }}>
      <ChristmasAvatar avatar={avatar} animated size={64} style={{ width: '100%', height: '100%' }} />
      <svg viewBox="0 0 64 64" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
        {!helmet &&
          bumps.map((bump, index) => (
            <g key={index} transform={`translate(${bump.x} ${bump.y}) rotate(${bump.tilt}) scale(${bump.r})`}>
              <g className={fresh && index === bumps.length - 1 ? 'nap-bump' : undefined}>
                <path d="M-11 6 C-11 -5 -7 -14 0 -14 C7 -14 11 -5 11 6 Q0 10 -11 6 Z" fill="#ff8fa3" stroke="#8c2f4b" strokeWidth={2} />
                <ellipse cx={-3.6} cy={-6} rx={2.4} ry={3.4} fill="#ffd3db" />
                {index === 0 && (
                  <g transform="rotate(-28 2 0)">
                    <rect x={-8} y={-3} width={19} height={7} rx={3.4} fill="#ffe6bd" stroke="#8c6a3c" strokeWidth={1.4} />
                    <rect x={-2} y={-3} width={7} height={7} fill="#f3c98b" />
                    <path d="M0 -0.8 h0.1 M3 -0.8 h0.1 M0 1.8 h0.1 M3 1.8 h0.1" stroke="#8c6a3c" strokeWidth={1.2} strokeLinecap="round" />
                  </g>
                )}
              </g>
            </g>
          ))}
        {helmet && <HelmetShape />}
        {galos > 3 && !helmet && (
          <g transform="translate(56 4)">
            <rect x={-9} y={-9} width={22} height={17} rx={8} fill="#8c2f4b" stroke="#fff" strokeWidth={1.8} />
            <text x={2} y={4} textAnchor="middle" fontFamily="'Fredoka', sans-serif" fontWeight={700} fontSize={12} fill="#fff">×{galos}</text>
          </g>
        )}
        {dizzy && (
          <g transform="translate(32 -6)"><g className="nap-dizzy">
            {[0, 1, 2, 3].map((i) => (
              <path key={i} transform={`rotate(${i * 90}) translate(30 0) scale(0.42)`} d="M0 -12 L3.4 -4 L12 -3.4 L5.4 2.4 L7.6 11 L0 6.4 L-7.6 11 L-5.4 2.4 L-12 -3.4 L-3.4 -4 Z" fill={C.gold} stroke="#7a5200" strokeWidth={2} />
            ))}
          </g></g>
        )}
      </svg>
    </span>
  )
}

export function HelmetShape() {
  return (
    <g>
      <path d="M3 24 C2 -2 18 -13 34 -13 C52 -13 62 0 61 22 C44 15 20 15 3 24 Z" fill={C.violet} stroke="#2c1660" strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M48 17 C58 16 70 19 75 24 C72 29 58 27 48 25 Z" fill="#7a4ae0" stroke="#2c1660" strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M12 6 C16 -4 24 -8 32 -8" stroke="#fff" strokeWidth={3.4} opacity={0.55} fill="none" strokeLinecap="round" />
      <text x={34} y={9} textAnchor="middle" fontFamily="'Fredoka', sans-serif" fontWeight={700} fontSize={15} fill={C.gold}>27</text>
    </g>
  )
}

/** O capacete sozinho, para voar da cabeça. */
export function Helmet({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={{ overflow: 'visible', ...style }} aria-hidden>
      <HelmetShape />
    </svg>
  )
}

/** Estrela de gibi da pancada. */
export function Burst({ word, className, style }: { word: string; className?: string; style?: CSSProperties }) {
  const spikes = 14
  const points = Array.from({ length: spikes * 2 }, (_, i) => {
    const r = i % 2 ? 62 : i % 4 ? 98 : 84
    const angle = (i / (spikes * 2)) * Math.PI * 2
    return `${(Math.cos(angle) * r * 1.25).toFixed(1)},${(Math.sin(angle) * r).toFixed(1)}`
  }).join(' ')
  return (
    <svg viewBox="-125 -100 250 200" className={className} style={{ overflow: 'visible', ...style }} aria-hidden>
      <polygon points={points} fill={C.coral} transform="scale(1.12)" />
      <polygon points={points} fill={C.gold} />
      <polygon points={points} fill={C.white} transform="scale(0.72)" />
      <text y={16} textAnchor="middle" fontFamily="'Fredoka', sans-serif" fontWeight={700} fontSize={word.length > 5 ? 34 : 46} fill="#d3264f" stroke="#fff" strokeWidth={6} paintOrder="stroke" transform="rotate(-8)">
        {word}
      </text>
    </svg>
  )
}

/** Sino da feira: a vítima sobe e toca com a cabeça. */
export function BellArt({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={{ overflow: 'visible', ...style }} aria-hidden>
      <path d="M60 -30 V14" stroke="#8f5a27" strokeWidth={8} strokeLinecap="round" />
      <circle cx={60} cy={100} r={12} fill="#c78a00" stroke="#6b4a00" strokeWidth={4} />
      <path d="M14 96 C26 84 22 14 60 14 C98 14 94 84 106 96 Z" fill={C.gold} stroke="#6b4a00" strokeWidth={5} strokeLinejoin="round" />
      <path d="M36 74 C40 50 40 32 54 26" stroke="#fff" strokeWidth={7} opacity={0.6} fill="none" strokeLinecap="round" />
    </svg>
  )
}

/** Alvo do NA MOSCA. */
export function Target({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={{ overflow: 'visible', ...style }} aria-hidden>
      {[56, 44, 32, 20, 8].map((r, i) => (
        <circle key={r} cx={60} cy={60} r={r} fill={i % 2 ? C.white : '#e5304f'} stroke={i === 0 ? '#fff' : 'none'} strokeWidth={4} />
      ))}
    </svg>
  )
}
