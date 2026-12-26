import { useId, type CSSProperties } from 'react'
import { PART_BY_ID, type PartDef, type TubeShape } from './content'
import './fp.css'

/**
 * Desenhos da fábrica (SVG, sem imagem): o fogo sendo montado peça por peça,
 * o ícone de cada peça (botões do celular e o pedido na TV), a balsa que leva
 * os fogos para o mar e o lixo da bagunça.
 */

const RAW = '#c9b08a'
const INK = '#2a1840'
const CAP = '#7c3ff2'

type Shape = {
  /** Onde a estampa entra. */
  body: string
  /** Bico, tampa e asinhas (sempre roxos). */
  cap: string
  /** O caminho do pavio e onde fica a faísca dele. */
  fuse: string
  spark: readonly [number, number]
  /** Centro do selo. */
  seal: readonly [number, number]
  /** Meia largura da sombra. */
  half: number
}

/** Quatro silhuetas bem diferentes: dá para gritar o nome sem ler. */
const SHAPES: Record<TubeShape, Shape> = {
  foguete: {
    body: 'M42,48 L78,48 L78,106 L42,106 Z',
    cap: 'M37,49 Q42,24 60,8 Q78,24 83,49 Z M42,82 L26,112 L42,106 Z M78,82 L94,112 L78,106 Z',
    fuse: 'M60,106 C60,122 42,128 26,121',
    spark: [24, 120],
    seal: [60, 78],
    half: 34,
  },
  vulcao: {
    body: 'M47,38 L73,38 L104,106 L16,106 Z',
    cap: 'M44,28 L76,28 L76,40 L44,40 Z M10,104 L110,104 L110,114 L10,114 Z',
    fuse: 'M60,28 C58,10 76,4 90,14',
    spark: [92, 16],
    seal: [60, 82],
    half: 50,
  },
  bateria: {
    body: 'M10,56 L110,56 L110,112 L10,112 Z',
    cap: 'M16,36 L40,36 L40,57 L16,57 Z M48,30 L72,30 L72,57 L48,57 Z M80,36 L104,36 L104,57 L80,57 Z',
    fuse: 'M60,30 C58,10 80,4 94,16',
    spark: [96, 18],
    seal: [60, 84],
    half: 52,
  },
  vela: {
    body: 'M47,24 L73,24 L73,110 L47,110 Z',
    cap: 'M43,18 L77,18 L77,30 L43,30 Z M43,104 L77,104 L77,115 L43,115 Z',
    fuse: 'M60,18 C60,2 80,-2 92,10',
    spark: [94, 12],
    seal: [60, 68],
    half: 24,
  },
}

function safeId(raw: string) {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '')
}

function starPoints(cx: number, cy: number, r: number, tips = 5, inner = 0.45): string {
  const points: string[] = []
  for (let i = 0; i < tips * 2; i += 1) {
    const radius = i % 2 === 0 ? r : r * inner
    const angle = -Math.PI / 2 + (i * Math.PI) / tips
    points.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`)
  }
  return points.join(' ')
}

function PrintPattern({ id, part }: { id: string; part: PartDef }) {
  const base = part.color
  const second = part.color2 ?? '#ffffff'
  switch (part.pattern) {
    case 'xadrez':
      return (
        <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="16" height="16" fill={base} />
          <rect width="8" height="8" fill={second} />
          <rect x="8" y="8" width="8" height="8" fill={second} />
        </pattern>
      )
    case 'listrada':
      return (
        <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="14" height="14" fill={base} />
          <rect width="7" height="14" fill={second} />
        </pattern>
      )
    case 'bolinhas':
      return (
        <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="16" height="16" fill={base} />
          <circle cx="4" cy="4" r="3" fill={second} />
          <circle cx="12" cy="12" r="3" fill={second} />
        </pattern>
      )
    case 'estrelas':
      return (
        <pattern id={id} width="22" height="22" patternUnits="userSpaceOnUse">
          <rect width="22" height="22" fill={base} />
          <polygon points={starPoints(6, 6, 5)} fill={second} />
          <polygon points={starPoints(16.5, 16.5, 4)} fill={second} />
        </pattern>
      )
    default:
      return (
        <pattern id={id} width="22" height="20" patternUnits="userSpaceOnUse">
          <rect width="22" height="20" fill={base} />
          <path d="M3,6 Q3,2 7,2 Q11,3 10,7 M8,10 Q4,11 3,8" fill="none" stroke={second} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="6.6" cy="6.2" r="1.6" fill="#c9762a" />
          <path d="M13,15 Q13,11 17,11 Q21,12 19,16 M17,18.5 Q14,19 13,17" fill="none" stroke={second} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="16.4" cy="14.8" r="1.6" fill="#c9762a" />
          <circle cx="17" cy="4" r="1.7" fill={second} />
          <circle cx="5" cy="16" r="1.7" fill={second} />
        </pattern>
      )
  }
}

/** Corda trançada na cor do pavio, com a faísca na ponta. */
function Fuse({ d, spark, color, width = 6 }: { d: string; spark: readonly [number, number]; color: string; width?: number }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth={width + 3} />
      <path d={d} stroke={color} strokeWidth={width} />
      <path d={d} stroke="rgba(255, 255, 255, 0.6)" strokeWidth={width} strokeDasharray="1.5 6" strokeLinecap="butt" />
      <polygon points={starPoints(spark[0], spark[1], width * 1.9, 8, 0.5)} fill="#ffe9b0" stroke="#ff9a3d" strokeWidth="1.4" />
    </g>
  )
}

/** Selo de lata de biscoito, com o desenho no meio. */
function Seal({ cx, cy, r, part }: { cx: number; cy: number; r: number; part: PartDef }) {
  return (
    <g transform={`rotate(-8 ${cx} ${cy})`}>
      <polygon points={starPoints(cx, cy, r, 14, 0.86)} fill={part.color} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={r * 0.68} fill="#fffaf0" stroke={INK} strokeWidth="1" />
      <text x={cx} y={cy + r * 0.32} textAnchor="middle" fontSize={r * 0.92}>
        {part.emoji}
      </text>
    </g>
  )
}

/**
 * O fogo na bancada: o contorno do tubo do pedido (tracejado até o tubo
 * chegar) e, por cima, o que já entrou: estampa, pavio, selo.
 */
export function FogoArt({
  parts,
  tube,
  size = 160,
  style,
  className,
}: {
  /** Peças já colocadas (qualquer ordem). */
  parts: readonly string[]
  /** O tubo do pedido (para o contorno antes de ele chegar). */
  tube?: string | null
  size?: number | string
  style?: CSSProperties
  className?: string
}) {
  const uid = safeId(useId())
  const placed = parts.map((id) => PART_BY_ID[id]).filter(Boolean)
  const base = placed.find((part) => part.cat === 'tubo')
  const print = placed.find((part) => part.cat === 'estampa')
  const fuse = placed.find((part) => part.cat === 'pavio')
  const seal = placed.find((part) => part.cat === 'selo')
  const shape = SHAPES[base?.shape ?? (tube ? PART_BY_ID[tube]?.shape : undefined) ?? 'foguete']
  const stroke = base ? INK : 'rgba(255, 255, 255, 0.6)'
  const line = { stroke, strokeWidth: 2.6, strokeLinejoin: 'round' as const, strokeDasharray: base ? undefined : '6 5' }
  return (
    <svg viewBox="0 0 120 130" width={size} height={size} aria-hidden className={className} style={{ display: 'block', overflow: 'visible', ...style }}>
      <defs>
        {print && <PrintPattern id={`p${uid}`} part={print} />}
        <linearGradient id={`s${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.32" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.32" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="121" rx={shape.half} ry="5" fill="rgba(0, 0, 0, 0.3)" />
      <path d={shape.body} fill={print ? `url(#p${uid})` : base ? RAW : 'rgba(255, 255, 255, 0.05)'} {...line} />
      {(base || print) && <path d={shape.body} fill={`url(#s${uid})`} />}
      <path d={shape.cap} fill={base ? CAP : 'rgba(255, 255, 255, 0.05)'} {...line} />
      {base && <path d={shape.cap} fill={`url(#s${uid})`} />}
      {!base && (
        <text x="60" y="88" textAnchor="middle" fontSize="26" fill="rgba(255, 255, 255, 0.7)" fontFamily="Fredoka, sans-serif" fontWeight="700">
          ?
        </text>
      )}
      {fuse && <Fuse d={shape.fuse} spark={shape.spark} color={fuse.color} />}
      {seal && <Seal cx={shape.seal[0]} cy={shape.seal[1]} r={19} part={seal} />}
    </svg>
  )
}

/** Ícone de uma peça (botão do celular, linha do pedido na TV). */
export function PartIcon({ part, size = 48 }: { part: string; size?: number | string }) {
  const uid = safeId(useId())
  const def = PART_BY_ID[part]
  if (!def) return null
  if (def.cat === 'tubo') return <FogoArt parts={[part]} size={size} />
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden style={{ display: 'block', overflow: 'visible' }}>
      {def.cat === 'estampa' && (
        <>
          <defs>
            <PrintPattern id={`p${uid}`} part={def} />
          </defs>
          <path d="M5,7 L43,5 L41,38 Q30,45 22,39 Q14,34 7,41 Z" fill={`url(#p${uid})`} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M7,41 Q14,34 22,39 Q18,43 12,45 Z" fill="#fffaf0" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        </>
      )}
      {def.cat === 'pavio' && <Fuse d="M7,41 C5,20 21,18 23,29 C25,40 36,34 32,20" spark={[33, 13]} color={def.color} width={5.5} />}
      {def.cat === 'selo' && <Seal cx={24} cy={24} r={22} part={def} />}
    </svg>
  )
}

/** A balsa que leva os fogos prontos para o meio do mar. */
export function Balsa({ count, size = 120, colors }: { count: number; size?: number | string; colors?: readonly string[] }) {
  const palette = colors?.length ? colors : ['#ff4f9a', '#38d6ff', '#ffd23f']
  const shown = Math.min(count, 7)
  return (
    <svg viewBox="0 0 120 80" width={size} height={typeof size === 'number' ? size * (80 / 120) : undefined} aria-hidden style={{ display: 'block', overflow: 'visible' }}>
      {Array.from({ length: shown }, (_, index) => {
        const x = 24 + index * 12
        return (
          <g key={index} stroke={INK} strokeWidth="1.4" strokeLinejoin="round">
            <rect x={x - 4.5} y="24" width="9" height="24" fill={palette[index % palette.length]} />
            <path d={`M${x - 6.5},25 L${x},10 L${x + 6.5},25 Z`} fill={CAP} />
          </g>
        )
      })}
      <path d="M8,46 L112,46 L102,66 L20,66 Z" fill="#b5693a" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M11,52 L109,52 M15,59 L105,59" stroke="rgba(42, 24, 64, 0.45)" strokeWidth="1.8" />
      <path d="M0,68 Q10,60 20,68 T40,68 T60,68 T80,68 T100,68 T120,68 L120,76 L0,76 Z" fill="#38a8e8" opacity="0.9" />
    </svg>
  )
}

/** O lixo da bagunça (bolinhas de papel amassado aparecem conforme cresce). */
export function TrashBin({ count, size = 70 }: { count: number; size?: number | string }) {
  const balls = Math.min(count, 5)
  const spots = [[22, 14], [36, 10], [30, 4], [16, 6], [42, 4]]
  const colors = ['#ff4f9a', '#3ee08f', '#ffd23f', '#38d6ff', '#fffaf0']
  return (
    <svg viewBox="0 0 60 70" width={size} height={size} aria-hidden style={{ display: 'block', overflow: 'visible' }}>
      {spots.slice(0, balls).map(([x, y], index) => (
        <circle key={index} cx={x} cy={y + 6} r="6" fill={colors[index]} stroke="rgba(0,0,0,0.35)" strokeDasharray="3 2" />
      ))}
      <rect x="8" y="16" width="44" height="6" rx="2" fill="#8aa0bf" />
      <path d="M11,22 L49,22 L45,66 L15,66 Z" fill="#5f7392" stroke="#3d4d66" strokeWidth="1.6" />
      <path d="M22,28 L23,60 M30,28 L30,60 M38,28 L37,60" stroke="#3d4d66" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
