import type { ReactNode } from 'react'
import {
  DYES,
  HUES,
  SKINS,
  type AccId,
  type BeardId,
  type FaceId,
  type HairId,
  type PersonLook,
  type TopId,
} from './look'

/*
 * A pessoa montada em "Meu perfil": busto em SVG no mesmo quadro dos mascotes
 * (viewBox 64×64). Camadas, de trás para a frente: cabelo de trás, camisa,
 * pescoço, gola, cabeça, barba, rosto, cabelo da frente, acessório.
 *
 * Contorno escuro nas silhuetas: é ele que separa pele e cabelo de qualquer
 * cor de mesa. Sem filtro nem gradiente — são até 15 destes na TV.
 */

const INK = '#23203a'
const WHITE = '#ffffff'
const GOLD = '#ffcf3f'
const OUT = { stroke: INK, strokeWidth: 1.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

type Shade = { base: string; light: string; dark: string }
type Skin = (typeof SKINS)[keyof typeof SKINS]
type Dot = readonly [x: number, y: number, r: number]

/** Bolinhas fundidas numa silhueta só (contorno por fora, nunca entre elas). */
function Blob({ dots, fill }: { dots: readonly Dot[]; fill: string }) {
  return (
    <>
      <g fill={INK}>{dots.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r + 0.8} />)}</g>
      <g fill={fill}>{dots.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}</g>
    </>
  )
}

/** Mechas de largura constante (dreads), com o mesmo contorno. */
function Strands({ d, width, fill }: { d: string; width: number; fill: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={width + 1.6} />
      <path d={d} stroke={fill} strokeWidth={width} />
    </g>
  )
}

/** Estrelinha de quatro pontas. */
export function Spark({ x, y, r, fill = WHITE, className }: { x: number; y: number; r: number; fill?: string; className?: string }) {
  const q = r * 0.24
  return (
    <path
      className={className}
      d={`M${x} ${y - r} L${x + q} ${y - q} L${x + r} ${y} L${x + q} ${y + q} L${x} ${y + r} L${x - q} ${y + q} L${x - r} ${y} L${x - q} ${y - q} Z`}
      fill={fill}
    />
  )
}

/** Hibisco de cinco pétalas. */
function Flower({ x, y, r, fill, core = GOLD, outlined = false }: { x: number; y: number; r: number; fill: string; core?: string; outlined?: boolean }) {
  const petals = [0, 1, 2, 3, 4].map((i) => {
    const angle = (i * 72 - 90) * (Math.PI / 180)
    return [+(x + Math.cos(angle) * r * 0.62).toFixed(2), +(y + Math.sin(angle) * r * 0.62).toFixed(2), +(r * 0.52).toFixed(2)] as const
  })
  return (
    <>
      {outlined ? <Blob dots={petals} fill={fill} /> : <g fill={fill}>{petals.map(([px, py, pr]) => <circle key={`${px}-${py}`} cx={px} cy={py} r={pr} />)}</g>}
      <circle cx={x} cy={y} r={r * 0.3} fill={core} />
    </>
  )
}

/* ----------------------------------------------------------------- Camisas */

const TORSO = 'M7 74 V62 Q8 51.5 21.5 49 L27 46.5 H37 L42.5 49 Q56 51.5 57 62 V74 Z'
const SEAMS = 'M15.5 60 Q16.6 64 16.4 70 M48.5 60 Q47.4 64 47.6 70'
const COLLAR = 'M26.4 45.4 L22 50 L28.6 55.6 L32 51.4 L35.4 55.6 L42 50 L37.6 45.4 Q36 50 32 51.4 Q28 50 26.4 45.4 Z'

function torso(fill: string, detail: ReactNode, dark: string) {
  return (
    <>
      <path d={TORSO} fill={fill} />
      {detail}
      <path d={SEAMS} stroke={dark} strokeWidth={1.4} strokeLinecap="round" fill="none" />
      <path d={TORSO} fill="none" {...OUT} />
    </>
  )
}

const ring = (c: Shade) => <path d="M25.6 46.4 Q32 56 38.4 46.4" stroke={c.dark} strokeWidth={2.2} strokeLinecap="round" fill="none" />

/** `under` fica atrás do pescoço; `over` (gola) por cima dele. */
const TOP_ART: Record<TopId, (c: Shade, skin: Skin, white: boolean) => { under: ReactNode; over?: ReactNode }> = {
  tee: (c) => ({
    under: torso(
      c.base,
      <path d="M32 55.6 V58 M32 63 V65.4 M27.2 60.6 H29.6 M34.4 60.6 H36.8 M28.6 57.2 L30.2 58.8 M35.4 57.2 L33.8 58.8 M28.6 64 L30.2 62.4 M35.4 64 L33.8 62.4" stroke={c.light} strokeWidth={1.7} strokeLinecap="round" />,
      c.dark,
    ),
    over: ring(c),
  }),
  tank: (c, skin) => ({
    under: (
      <>
        <path d={TORSO} fill={skin.base} {...OUT} />
        <path d="M15.5 74 V61 Q21.5 57.5 22 49.4 L27 47.4 Q32 60 37 47.4 L42 49.4 Q42.5 57.5 48.5 61 V74 Z" fill={c.base} {...OUT} strokeWidth={1.2} />
        <path d="M23.4 50.6 Q23.4 58 17.6 61.8 M40.6 50.6 Q40.6 58 46.4 61.8" stroke={c.light} strokeWidth={1.3} fill="none" strokeLinecap="round" />
      </>
    ),
  }),
  polo: (c) => ({
    under: torso(c.base, <path d="M32 52 V62" stroke={c.dark} strokeWidth={3.4} strokeLinecap="round" />, c.dark),
    over: (
      <>
        <path d={COLLAR} fill={c.light} {...OUT} strokeWidth={1.2} />
        <circle cx={32} cy={56.4} r={0.9} fill={WHITE} />
        <circle cx={32} cy={60} r={0.9} fill={WHITE} />
      </>
    ),
  }),
  aloha: (c, _skin, white) => ({
    under: torso(
      c.base,
      <>
        <path d="M12 57 Q17 52.5 21.5 55 Q17 58.4 12 57 Z M52 57 Q47 52.5 42.5 55 Q47 58.4 52 57 Z M23 64 Q26 58.6 30 60.4 Q28 64.6 23 64 Z" fill={c.dark} opacity={0.75} />
        <Flower x={16.5} y={59.6} r={4.4} fill={white ? '#ff6da9' : WHITE} />
        <Flower x={47} y={58.6} r={4.6} fill={white ? '#ff8b3d' : WHITE} />
        <Flower x={35.8} y={62.4} r={3.6} fill={white ? '#1fbab5' : c.light} />
      </>,
      c.dark,
    ),
    over: <path d={COLLAR} fill={c.base} {...OUT} strokeWidth={1.2} />,
  }),
  linen: (c, skin, white) => {
    const thread = white ? '#e2a91d' : c.base
    return {
      under: torso('#fbfaff', null, '#c9c9e2'),
      over: (
        <>
          <path d="M26.8 46 L32 58.6 L37.2 46 Q32 51 26.8 46 Z" fill={skin.base} />
          <path d="M26 45.8 L32 59.6 L38 45.8" stroke={thread} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M23.6 48.8 L31 64 M40.4 48.8 L33 64" stroke={thread} strokeWidth={1.7} strokeDasharray="0 2.9" strokeLinecap="round" fill="none" />
        </>
      ),
    }
  },
  stripe: (c, _skin, white) => ({
    under: torso(
      white ? '#3b4f9e' : '#fbfaff',
      <path d="M13.4 53.6 H50.6 M9 58.6 H55 M7.4 63.4 H56.6" stroke={c.base} strokeWidth={2.5} />,
      white ? '#27366f' : '#c9c9e2',
    ),
    over: ring(white ? { ...c, dark: '#27366f' } : c),
  }),
  hoodie: (c) => ({
    under: (
      <>
        <path d="M16.6 51 Q18 40.6 32 40.6 Q46 40.6 47.4 51 Q40 57 32 57 Q24 57 16.6 51 Z" fill={c.dark} {...OUT} />
        {torso(c.base, null, c.dark)}
      </>
    ),
    over: (
      <>
        <path d="M20.6 47.4 Q23 53.4 32 53.4 Q41 53.4 43.4 47.4 Q46 49 45.4 51.6 Q41 58.6 32 58.6 Q23 58.6 18.6 51.6 Q18 49 20.6 47.4 Z" fill={c.light} {...OUT} strokeWidth={1.2} />
        <path d="M28.6 58 V64 M35.4 58 V64" stroke={c.base === DYES.white.base ? '#8a8fb0' : WHITE} strokeWidth={1.7} strokeLinecap="round" />
      </>
    ),
  }),
  sequin: (c) => ({
    under: torso(
      c.base,
      <>
        <g strokeWidth={2.5} strokeLinecap="round" strokeDasharray="0 3.8">
          <path d="M16.6 53.4 H49 M10.8 60 H54" stroke={c.light} />
          <path d="M14.6 56.7 H51 M10 63.3 H55" stroke={c.dark} opacity={0.75} />
        </g>
        <Spark x={18.4} y={56.4} r={3.4} className="xa-twinkle" />
        <Spark x={44.6} y={60.4} r={3} className="xa-twinkle" />
      </>,
      c.dark,
    ),
    over: ring({ ...c, dark: c.light }),
  }),
  button: (c) => ({
    under: torso(
      c.base,
      <>
        <path d="M32 52 V70" stroke={c.dark} strokeWidth={1.3} />
        <path d="M40 57.6 H47 V61.6 Q43.5 65 40 61.6 Z" fill={c.light} stroke={c.dark} strokeWidth={1} strokeLinejoin="round" />
      </>,
      c.dark,
    ),
    over: (
      <>
        <path d={COLLAR} fill={c.base} {...OUT} strokeWidth={1.2} />
        <circle cx={32} cy={56.6} r={1.15} fill={c.light} stroke={c.dark} strokeWidth={0.7} />
        <circle cx={32} cy={61.6} r={1.15} fill={c.light} stroke={c.dark} strokeWidth={0.7} />
      </>
    ),
  }),
  blazer: (c, _skin, white) => ({
    under: torso(
      c.base,
      <>
        <path d="M25.6 46.6 L32 70 L38.4 46.6 Z" fill={white ? '#5b4bb0' : '#fbfaff'} />
        <path d="M41 60 L42.4 56.6 L44.2 59 L46.4 57 L47 60.6 Z" fill={GOLD} />
      </>,
      c.dark,
    ),
    over: (
      <>
        <path d="M25.6 45.8 L19.4 51.4 L23.4 55 L21.4 57.6 L31.6 70 L28.4 55 Z" fill={c.light} {...OUT} strokeWidth={1.2} />
        <path d="M38.4 45.8 L44.6 51.4 L40.6 55 L42.6 57.6 L32.4 70 L35.6 55 Z" fill={c.light} {...OUT} strokeWidth={1.2} />
      </>
    ),
  }),
}

/* ------------------------------------------------------------------ Rosto */

const HEAD = 'M20 28.6 Q20 16.4 32 16.4 Q44 16.4 44 28.6 Q44 43.6 32 43.6 Q20 43.6 20 28.6 Z'

/** Olho aberto, com branco: lê igual em qualquer tom de pele. */
export function Eye({ x, y = 31, r = 2.9, pupil = INK }: { x: number; y?: number; r?: number; pupil?: string }) {
  return (
    <>
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.12} fill={WHITE} />
      <circle cx={x} cy={y + 0.2} r={r * 0.74} fill={pupil} />
      <circle cx={x + r * 0.26} cy={y - r * 0.32} r={r * 0.25} fill={WHITE} />
    </>
  )
}

const MOUTH = '#6b1a2b'
const grin = (
  <>
    <path d="M26.4 36.4 Q32 38 37.6 36.4 Q37 42 32 42 Q27 42 26.4 36.4 Z" fill={MOUTH} />
    <path d="M27 36.8 Q32 38.1 37 36.8 L36.5 38.6 Q32 39.8 27.5 38.6 Z" fill={WHITE} />
  </>
)

const FACE_ART: Record<FaceId, (skin: Skin, brow: string) => ReactNode> = {
  joy: (_skin, brow) => (
    <>
      <g className="xa-blink"><Eye x={27} /><Eye x={37} /></g>
      <Brows d="M24.4 26.2 Q27 24.6 29.4 26 M34.6 26 Q37 24.6 39.6 26.2" color={brow} />
      {grin}
    </>
  ),
  calm: (skin, brow) => (
    <>
      <g className="xa-blink"><Eye x={27} /><Eye x={37} /></g>
      <Brows d="M24.6 26.6 H29.2 M34.8 26.6 H39.4" color={brow} />
      <path d="M28 38 Q32 41.2 36 38" stroke={skin.lip} strokeWidth={2} strokeLinecap="round" fill="none" />
    </>
  ),
  wink: (skin, brow) => (
    <>
      <g className="xa-blink"><Eye x={27} /></g>
      <path d="M34.2 32 Q37 29.2 39.8 32" stroke={skin.line} strokeWidth={2.1} strokeLinecap="round" fill="none" />
      <Brows d="M24.4 25.8 Q27 24 29.4 25.6 M34.6 27 Q37 26 39.6 27.2" color={brow} />
      {grin}
    </>
  ),
  lol: (skin, brow) => (
    <>
      <path d="M24.2 32 Q27 28.4 29.8 32 M34.2 32 Q37 28.4 39.8 32" stroke={skin.line} strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <Brows d="M24.4 25.6 Q27 24 29.4 25.4 M34.6 25.4 Q37 24 39.6 25.6" color={brow} />
      <path d="M25.6 35.4 Q32 37 38.4 35.4 Q38 42.8 32 42.8 Q26 42.8 25.6 35.4 Z" fill={MOUTH} />
      <path d="M26.2 35.8 Q32 37.2 37.8 35.8 L37.2 37.8 Q32 39 26.8 37.8 Z" fill={WHITE} />
      <path d="M28.6 41.6 Q32 38.6 35.4 41.6 Q32 43.2 28.6 41.6 Z" fill="#ff7f93" />
    </>
  ),
  smug: (skin, brow) => (
    <>
      <g className="xa-blink"><Eye x={27} y={31.4} /><Eye x={37} y={31.4} /></g>
      {/* Pálpebra pesada: "aham, sei". */}
      <path d="M23.6 31 V27.6 H30.4 V31 Z M33.6 31 V27.6 H40.4 V31 Z" fill={skin.base} />
      <path d="M23.8 31 H30.2 M33.8 31 H40.2" stroke={skin.line} strokeWidth={1.5} strokeLinecap="round" />
      <Brows d="M24.4 27.2 L29.4 27.6 M34.6 25.6 Q37.4 23 40 25" color={brow} />
      <path d="M28 39.2 Q33.6 40.4 37.2 36.8" stroke={skin.lip} strokeWidth={2} strokeLinecap="round" fill="none" />
    </>
  ),
  wow: (skin, brow) => (
    <>
      <g className="xa-blink"><Eye x={27} y={30.8} r={3.4} /><Eye x={37} y={30.8} r={3.4} /></g>
      <Brows d="M24.2 25 Q27 22.6 29.6 24.6 M34.4 24.6 Q37 22.6 39.8 25" color={brow} />
      <ellipse cx={32} cy={39.4} rx={2.7} ry={3} fill={MOUTH} stroke={skin.lip} strokeWidth={1.1} />
    </>
  ),
}

function Brows({ d, color }: { d: string; color: string }) {
  return <path d={d} stroke={color} strokeWidth={1.8} strokeLinecap="round" fill="none" />
}

const JAW = 'M20.3 33.2 Q21.6 37 25.4 36.3 Q28.6 35 32 36 Q35.4 35 38.6 36.3 Q42.4 37 43.7 33.2 Q44.4 '

const BEARD_ART: Record<BeardId, (hair: Shade) => ReactNode> = {
  stub: (hair) => <path d={`${JAW}43.4 32 43.4 Q19.6 43.4 20.3 33.2 Z`} fill={hair.dark} opacity={0.4} />,
  full: (hair) => (
    <>
      <path d={`${JAW}47.6 32 47.6 Q19.6 47.6 20.3 33.2 Z`} fill={hair.base} {...OUT} strokeWidth={1.2} />
      <path d="M25 42.6 Q26 44.6 27.6 45.2 M39 42.6 Q38 44.6 36.4 45.2 M32 44.4 V46" stroke={hair.light} strokeWidth={1.2} strokeLinecap="round" fill="none" />
    </>
  ),
  stache: (hair) => (
    <path d="M32 35.4 Q27.6 33 24 37.6 Q28.4 39.4 32 37 Q35.6 39.4 40 37.6 Q36.4 33 32 35.4 Z" fill={hair.base} {...OUT} strokeWidth={0.9} />
  ),
}

/* ----------------------------------------------------------------- Cabelo */

const SCALP = 'M19.8 28 Q19.4 15 32 15 Q44.6 15 44.2 28 Q42.8 22 38.4 21.4 Q32 20.4 25.6 21.4 Q21.2 22 19.8 28 Z'
/** Lados raspados (degradê, moicano). */
const shaved = (h: Shade) => <path d={SCALP} fill={h.base} opacity={0.5} />
const shine = (h: Shade, d: string, width = 1.6) => (
  <path d={d} stroke={h.light} strokeWidth={width} strokeLinecap="round" fill="none" />
)
/** Borda crespa: um círculo pontilhado grosso faz os cachinhos. */
function Puff({ x, y, r, h }: { x: number; y: number; r: number; h: Shade }) {
  const around = 2 * Math.PI * (r - 2.6)
  const step = around / Math.round(around / 5)
  return (
    <>
      <g fill="none" strokeLinecap="round" strokeDasharray={`0 ${step.toFixed(3)}`}>
        <circle cx={x} cy={y} r={r - 2.6} stroke={INK} strokeWidth={7.6} />
        <circle cx={x} cy={y} r={r - 2.6} stroke={h.base} strokeWidth={6} />
      </g>
      <circle cx={x} cy={y} r={r - 2} fill={h.base} />
    </>
  )
}

const HAIR_ART: Record<HairId, (h: Shade, trim: string) => { back?: ReactNode; front?: ReactNode }> = {
  bald: () => ({
    front: <path d="M24 22.4 Q25.6 19.2 29 18.4" stroke="rgba(255,255,255,0.6)" strokeWidth={2} strokeLinecap="round" fill="none" />,
  }),
  buzz: (h) => ({ front: <path d={SCALP} fill={h.base} opacity={0.88} /> }),
  short: (h) => ({
    front: (
      <>
        <path d="M19.2 29.6 Q16.4 10.8 32.6 10.8 Q47.8 10.8 44.8 29.6 L43 27.2 Q43.2 22.8 40.8 20.6 Q33 24 25.6 19.6 Q21.8 22.4 21 27.2 Z" fill={h.base} {...OUT} />
        {shine(h, 'M24.4 16.4 Q28 13.6 33 13.8')}
      </>
    ),
  }),
  fringe: (h) => ({
    front: (
      <>
        <path d="M18 34 Q15.4 10.6 32 10.6 Q48.6 10.6 46 34 L43 33 Q43.4 28.6 42.4 24.4 L38.6 25.8 L35.4 24.4 L32 25.9 L28.6 24.4 L25.4 25.8 L21.6 24.4 Q20.6 28.6 21 33 Z" fill={h.base} {...OUT} />
        {shine(h, 'M23.4 17.6 Q27 14 32.6 13.8 M28.6 20.4 V22 M35.4 20.4 V22')}
      </>
    ),
  }),
  quiff: (h) => ({
    front: (
      <>
        <path d="M19.4 29 Q17.8 21.4 20.8 18 Q17.4 9.6 26.6 9 Q33 2.8 42.4 6.2 Q49.4 9.8 44.2 18.4 Q46 22.6 44.6 29 L43 26 Q42.8 22 39.4 20.6 Q31 23.2 24.8 20.2 Q21.6 22 21 26 Z" fill={h.base} {...OUT} />
        {shine(h, 'M26 14 Q32 6.8 40.6 9.6 M30.6 15.4 Q35.4 10.8 41.6 13')}
      </>
    ),
  }),
  curly: (h) => ({
    front: (
      <>
        <Blob
          fill={h.base}
          dots={[
            [18.8, 28, 4], [17.6, 21.6, 4.6], [21.4, 15.4, 5], [27.6, 11.4, 5.2], [34.6, 10.6, 5.4], [41.2, 13.8, 5.2],
            [45.6, 19.4, 4.8], [45.8, 26.4, 4.2], [25.4, 19, 4.2], [31.6, 17.8, 4.4], [38.2, 18.8, 4.4],
          ]}
        />
        <g stroke={h.light} strokeWidth={1.4} strokeLinecap="round" fill="none">
          <path d="M19.8 15.6 a2.3 2.3 0 1 1 3 2.1 M26 11 a2.4 2.4 0 1 1 3.2 2.2 M34 10 a2.4 2.4 0 1 1 3 2.4 M41 13.6 a2.2 2.2 0 1 1 2.6 2.4 M30 18 a2 2 0 1 1 2.6 1.8" />
        </g>
      </>
    ),
  }),
  afro: (h) => ({
    back: <Puff x={32} y={22.6} r={20.4} h={h} />,
    front: (
      <>
        <path d={SCALP} fill={h.base} />
        <path d="M15.6 20 q1.6 -3 4 -4.4 M22.4 10.6 q2.4 -2.4 5.6 -3 M33.4 7 q3.6 0.2 6 2 M25 16 q1.8 -1.6 4 -1.8 M36 13.6 q2.6 0.6 4 2.2 M44.4 15 q2.2 2 2.8 4.6" stroke={h.light} strokeWidth={1.6} strokeLinecap="round" fill="none" />
      </>
    ),
  }),
  fade: (h) => ({
    front: (
      <>
        {shaved(h)}
        <Blob fill={h.base} dots={[[23.4, 17.4, 3.7], [26.4, 13.2, 3.9], [31.8, 11.4, 4.2], [37.4, 13, 3.9], [40.6, 17.4, 3.7], [32, 16.4, 4.8], [27.6, 17.6, 3.6], [36.4, 17.6, 3.6]]} />
        <path d="M24.8 13.6 q1 -1.6 2.6 -1.8 M30.6 10.4 q1.6 -0.8 3 0 M36.4 12.2 q1.6 0 2.4 1.4 M27.8 16.6 q1 -1 2.4 -0.8 M34 16 q1.4 -0.4 2.4 0.6" stroke={h.light} strokeWidth={1.3} strokeLinecap="round" fill="none" />
      </>
    ),
  }),
  puffs: (h, trim) => ({
    back: (
      <>
        <Puff x={15.8} y={15} r={9.4} h={h} />
        <Puff x={48.2} y={15} r={9.4} h={h} />
        <path d="M12 12.6 q1.4 -2.4 3.8 -2.8 M46 10 q2.6 0 4.2 2" stroke={h.light} strokeWidth={1.6} strokeLinecap="round" fill="none" />
      </>
    ),
    front: (
      <>
        <path d="M19.6 28 Q18.8 14 32 14 Q45.2 14 44.4 28 Q42.6 21.8 32.6 20.4 L32 18 L31.4 20.4 Q21.4 21.8 19.6 28 Z" fill={h.base} {...OUT} />
        <path d="M32 15 V20" stroke={h.dark} strokeWidth={1.2} />
        <path d="M20.4 19.8 L22.8 16.2 M43.6 19.8 L41.2 16.2" stroke={trim} strokeWidth={3} strokeLinecap="round" />
      </>
    ),
  }),
  dreads: (h) => ({
    back: <Strands d="M21 18 Q13 26 13.4 41 M23 16 Q15.6 30 18.4 49 M43 18 Q51 26 50.6 41 M41 16 Q48.4 30 45.6 49" width={4.4} fill={h.base} />,
    front: (
      <>
        <path d="M19.4 29 Q17 11.6 32 11.6 Q47 11.6 44.6 29 Q42.6 22.4 37.6 21 Q31 23 25.6 20.4 Q21.4 22.4 19.4 29 Z" fill={h.base} {...OUT} />
        <Strands d="M27 13.6 Q19.4 16 18.8 34 M37 13.6 Q44.6 16 45.2 34 M33 12.4 Q26 15.4 23.6 24" width={3.8} fill={h.base} />
        <g stroke={h.light} strokeWidth={1.3} strokeLinecap="round" strokeDasharray="1.4 3.2" fill="none">
          <path d="M26.4 14.4 Q19.6 17.6 18.8 34 M37.6 14.4 Q44.4 17.6 45.2 34 M32 13.4 Q26 16 23.6 24" />
        </g>
        <path d="M12 37 H15 M49 37 H52" stroke={GOLD} strokeWidth={2.4} strokeLinecap="round" />
      </>
    ),
  }),
  braids: (h, trim) => ({
    front: (
      <>
        <Blob fill={h.base} dots={[[17, 33, 3.9], [15.8, 38.4, 3.9], [15.6, 44, 3.7], [16, 49.2, 3.3], [16.6, 56, 3]]} />
        <Blob fill={h.base} dots={[[47, 33, 3.9], [48.2, 38.4, 3.9], [48.4, 44, 3.7], [48, 49.2, 3.3], [47.4, 56, 3]]} />
        <path d="M14.6 32 L17.4 35.6 M13.4 37.4 L16.4 41 M13.4 43 L16.4 46.4 M49.4 32 L46.6 35.6 M50.6 37.4 L47.6 41 M50.6 43 L47.6 46.4" stroke={h.light} strokeWidth={1.4} strokeLinecap="round" />
        <path d="M14 52.8 H18.6 M45.4 52.8 H50" stroke={trim} strokeWidth={3} strokeLinecap="round" />
        <path d="M18.6 31 Q16.4 12 32 12 Q47.6 12 45.4 31 Q43.4 23.6 32.8 21 L32 17.6 L31.2 21 Q20.6 23.6 18.6 31 Z" fill={h.base} {...OUT} />
        {shine(h, 'M22 20 Q24.4 15.8 28.8 15 M42 20 Q39.6 15.8 35.2 15')}
      </>
    ),
  }),
  bun: (h, trim) => ({
    back: (
      <>
        <circle cx={32} cy={8.6} r={6.8} fill={h.base} {...OUT} />
        {shine(h, 'M28.2 8 Q29.4 4.8 32.8 4.4 M31 9.6 Q33 7.6 35.6 8.4')}
      </>
    ),
    front: (
      <>
        <path d="M19.4 29 Q17.8 13 32 13 Q46.2 13 44.6 29 Q43.4 21.4 32 20.6 Q20.6 21.4 19.4 29 Z" fill={h.base} {...OUT} />
        <path d="M27.6 14.4 Q32 12.4 36.4 14.4" stroke={trim} strokeWidth={2.6} strokeLinecap="round" fill="none" />
        {shine(h, 'M23.4 19.6 Q25 17.4 28 16.8')}
      </>
    ),
  }),
  long: (h) => ({
    back: <path d="M17.4 26 Q15 9.6 32 9.6 Q49 9.6 46.6 26 L49 56 H15 Z" fill={h.dark} {...OUT} />,
    front: (
      <>
        <path d="M18.6 27 Q13.6 42 14.4 57.4 Q18.8 60 23 57 Q20.4 44 21.4 29 Z" fill={h.base} {...OUT} />
        <path d="M45.4 27 Q50.4 42 49.6 57.4 Q45.2 60 41 57 Q43.6 44 42.6 29 Z" fill={h.base} {...OUT} />
        <path d="M17.8 33 Q14.6 10 32 10 Q49.4 10 46.2 33 Q44.4 26 39 22.8 Q34.4 20.4 32.6 16 Q29.8 21 25 22.8 Q19.6 26 17.8 33 Z" fill={h.base} {...OUT} />
        {shine(h, 'M21.8 20.6 Q23.4 15.6 28.6 13.4 M17.8 40 Q17 47 17.6 53 M46.2 40 Q47 47 46.4 53')}
      </>
    ),
  }),
  wavy: (h) => ({
    back: <path d="M17 26 Q14 9 32 9 Q50 9 47 26 L49 55 H15 Z" fill={h.dark} {...OUT} />,
    front: (
      <>
        <path d="M19 27 Q12 33 14.8 39.6 Q10.4 45.6 13.8 51.4 Q12 57.6 17.4 60 Q23.6 59 23 53 Q25.6 47.6 21.8 42.4 Q23.4 35.6 21.2 29 Z" fill={h.base} {...OUT} />
        <path d="M45 27 Q52 33 49.2 39.6 Q53.6 45.6 50.2 51.4 Q52 57.6 46.6 60 Q40.4 59 41 53 Q38.4 47.6 42.2 42.4 Q40.6 35.6 42.8 29 Z" fill={h.base} {...OUT} />
        <path d="M17.6 32 Q13.4 24.4 17.8 18.6 Q20 9 31 9.4 Q43.8 7.8 46 18.4 Q50.6 24.4 46.4 32 Q45.4 26.4 41.6 23.6 Q32 23.6 26.6 17.6 Q24.8 23.4 21.2 25.4 Q18.8 27.6 17.6 32 Z" fill={h.base} {...OUT} />
        {shine(h, 'M30 13.4 Q37 12 41.4 17 M17.4 38 Q15.4 43 17.4 48.6 M46.6 38 Q48.6 43 46.6 48.6')}
      </>
    ),
  }),
  mohawk: (h) => ({
    front: (
      <>
        {shaved(h)}
        <path d="M26.4 23 Q24 17.6 21.4 11.4 L26.4 12.6 L26 5 L31 9.4 L34.6 3 L36.4 10 L42 6.6 L40 14 L43.6 14.8 Q39.6 18.4 37.6 23 Q32 20.4 26.4 23 Z" fill={h.base} {...OUT} />
        {shine(h, 'M28.6 18 L28.4 11.6 M32.8 17.4 L33.6 8.6 M36.6 18 L38.8 12')}
      </>
    ),
  }),
}

/* -------------------------------------------------------------- Acessórios */

/** Chapéus que cobrem o topo: o cabelo só aparece abaixo da aba. */
const HATS: ReadonlySet<AccId> = new Set<AccId>(['cap', 'straw'])

const two = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const D2027 = 'M15.6 28.4 Q16 25.8 18.8 25.8 Q21.6 25.8 21.6 28.6 Q21.6 31.4 15.8 36 H22 M33.4 28.4 Q33.8 25.8 37 25.8 Q40.4 25.8 40.4 28.8 Q40.4 31.6 33.6 36 H40.8 M43 26 H48.6 L45 36.2 M27.4 25.8 Q31 25.8 31 31 Q31 36.2 27.4 36.2 Q23.8 36.2 23.8 31 Q23.8 25.8 27.4 25.8 Z'

const ACC_ART: Record<AccId, (skin: Skin, dye: Shade) => ReactNode> = {
  glasses: () => (
    <g fill="rgba(255,255,255,0.2)" stroke="#e8344a" strokeWidth={1.8} strokeLinecap="round">
      <circle cx={26.8} cy={31} r={4.7} />
      <circle cx={37.2} cy={31} r={4.7} />
      <path d="M31.2 30.2 Q32 29.4 32.8 30.2 M22.2 30.2 L20 29.4 M41.8 30.2 L44 29.4" fill="none" />
    </g>
  ),
  shades: () => (
    <>
      <path d="M19.6 28.4 H44.4 L43.8 31 Q43 36 38.4 36 Q34 36 33 31.4 Q32 30.2 31 31.4 Q30 36 25.6 36 Q21 36 20.2 31 Z" fill="#17142c" {...OUT} stroke="#ffcf3f" strokeWidth={1.1} />
      <path d="M23.4 30.6 L26.4 33.8 M35.6 30.6 L38.6 33.8" stroke="rgba(255,255,255,0.75)" strokeWidth={1.6} strokeLinecap="round" />
    </>
  ),
  y2027: () => (
    <>
      <path d={D2027} {...two} stroke={INK} strokeWidth={4.4} />
      <path d={D2027} {...two} stroke={GOLD} strokeWidth={2.5} />
      <Spark x={48.6} y={24.6} r={3} className="xa-twinkle" />
    </>
  ),
  cap: () => (
    <>
      <path d="M18 23 Q16.6 7 32 7 Q47.4 7 46 23 Q39 19.4 32 19.4 Q25 19.4 18 23 Z" fill="#f2545b" {...OUT} />
      <path d="M25.4 20 Q24.6 10.4 32 7.4 Q39.4 10.4 38.6 20 Q32 18.6 25.4 20 Z" fill="#fff4dc" />
      <Spark x={32} y={14} r={3.6} fill="#f2545b" />
      <circle cx={32} cy={7} r={1.6} fill="#fff4dc" {...OUT} strokeWidth={1} />
      <path d="M16.6 24.4 Q23 17.4 32 17.4 Q46 17.4 52 26.6 Q41.6 22 32 22.6 Q23.4 22.2 16.6 24.4 Z" fill="#b92f43" {...OUT} />
    </>
  ),
  straw: () => (
    <>
      <path d="M21.4 20 Q20.4 5.8 32 5.8 Q43.6 5.8 42.6 20 Z" fill="#f0c978" {...OUT} />
      <path d="M21.4 14 Q32 16.8 42.6 14 L42.7 19 H21.3 Z" fill="#e8434f" />
      <path d="M10.6 20.4 Q20 15.6 32 17.8 Q44 15.6 53.4 20.4 Q46 25.4 32 24 Q18 25.4 10.6 20.4 Z" fill="#f7d88e" {...OUT} />
      <path d="M15.6 20.8 Q24 19 32 20.8 Q40 19 48.4 20.8 M25 9.6 Q28 7.8 31 7.8" stroke="#c99a45" strokeWidth={1.2} strokeLinecap="round" fill="none" />
    </>
  ),
  phones: () => (
    <>
      <path d="M17.8 30 Q15.6 9.4 32 9.4 Q48.4 9.4 46.2 30" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M17.8 30 Q15.6 9.4 32 9.4 Q48.4 9.4 46.2 30" stroke="#f7f7ff" strokeWidth={3} fill="none" strokeLinecap="round" />
      <rect x={13.4} y={25.6} width={7.4} height={12} rx={3.6} fill="#38c6e8" {...OUT} />
      <rect x={43.2} y={25.6} width={7.4} height={12} rx={3.6} fill="#38c6e8" {...OUT} />
    </>
  ),
  bandana: () => (
    <>
      <path d="M44 21.6 Q50.6 18.4 52.6 22.6 Q48.6 23.6 46.4 24 Q51.4 26.6 50 31 Q45.4 28.6 43.6 24 Z" fill="#c22b45" {...OUT} />
      <path d="M18.6 26.4 Q18.2 19.6 21 16.2 Q32 12.4 43 16.2 Q45.8 19.6 45.4 26.4 Q32 18.6 18.6 26.4 Z" fill="#ef4056" {...OUT} />
      <g fill={WHITE}>
        <circle cx={23} cy={19.8} r={1.2} /><circle cx={28.6} cy={17.4} r={1.2} /><circle cx={35.4} cy={17.4} r={1.2} /><circle cx={41} cy={19.8} r={1.2} />
      </g>
    </>
  ),
  crown: () => (
    <>
      <path d="M20.4 19.6 L18 7.4 L25.6 12 L32 3.8 L38.4 12 L46 7.4 L43.6 19.6 Q32 15.8 20.4 19.6 Z" fill={GOLD} {...OUT} />
      <path d="M21.4 16.6 Q32 13 42.6 16.6" stroke="#fff0b0" strokeWidth={1.4} fill="none" />
      <circle cx={32} cy={11.4} r={1.9} fill="#ff4f9a" /><circle cx={24.4} cy={14.4} r={1.4} fill="#38c6e8" /><circle cx={39.6} cy={14.4} r={1.4} fill="#38c6e8" />
    </>
  ),
  hoops: () => (
    <g fill="none">
      <circle cx={18.8} cy={39.4} r={4} stroke={INK} strokeWidth={3.1} />
      <circle cx={45.2} cy={39.4} r={4} stroke={INK} strokeWidth={3.1} />
      <circle cx={18.8} cy={39.4} r={4} stroke={GOLD} strokeWidth={1.7} />
      <circle cx={45.2} cy={39.4} r={4} stroke={GOLD} strokeWidth={1.7} />
    </g>
  ),
  lei: () => (
    <>
      {([[19.8, 49.6, '#ff6da9'], [44.2, 49.6, '#ff6da9'], [22.4, 55.2, '#ffd043'], [41.6, 55.2, '#ffd043'], [27, 59.4, '#fbfaff'], [37, 59.4, '#fbfaff'], [32, 61, '#ff8b3d']] as const).map(([x, y, fill]) => (
        <Flower key={x} x={x} y={y} r={3.7} fill={fill} core="#c2266e" outlined />
      ))}
    </>
  ),
  flute: (skin) => (
    <g transform="rotate(8 49 48)">
      <path d="M49 47 V58" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
      <path d="M49 47 V58" stroke={WHITE} strokeWidth={1.6} strokeLinecap="round" />
      <path d="M44.6 30.6 H53.4 L52.6 43 Q52 48 49 48 Q46 48 45.4 43 Z" fill="rgba(255,255,255,0.9)" {...OUT} />
      <path d="M45.4 35 H52.6 L52 42.8 Q51.4 46.8 49 46.8 Q46.6 46.8 46 42.8 Z" fill="#ffc93a" />
      <g fill="#fff6d0"><circle cx={47.6} cy={42.6} r={0.9} /><circle cx={50.4} cy={40} r={1} /><circle cx={48.4} cy={37} r={0.8} /></g>
      <path d="M44.4 54.4 Q44.4 51 48 51 H50.6 Q54 51.4 53.6 55 Q53.2 60 48.8 60 Q44.6 59.6 44.4 54.4 Z" fill={skin.base} {...OUT} />
      <path d="M49.6 53.4 H53 M49.4 56 H52.8" stroke={skin.line} strokeWidth={1.1} strokeLinecap="round" />
    </g>
  ),
  hijab: (_skin, dye) => {
    const cloth = dye.base === DYES.violet.base || dye.base === DYES.blue.base ? DYES.teal : DYES.violet
    return (
      <>
        <path fillRule="evenodd" d="M32 8.6 Q49.4 8.6 49 29 Q48.6 42 54 51.6 Q45 61.6 32 61.6 Q19 61.6 10 51.6 Q15.4 42 15 29 Q14.6 8.6 32 8.6 Z M32 18.8 Q21.6 18.8 21.6 30 Q21.6 42.6 32 42.6 Q42.4 42.6 42.4 30 Q42.4 18.8 32 18.8 Z" fill={cloth.base} {...OUT} />
        <path d="M21.6 24.4 Q23.4 18.4 32 18.4 Q40.6 18.4 42.4 24.4 Q39.4 21 32 21 Q24.6 21 21.6 24.4 Z" fill={cloth.dark} />
        <path d="M19.4 20 Q22.4 13 30 12.2 M17.6 47 Q26 54.6 44 47.6 M20 54 Q30 58.6 43 53.4" stroke={cloth.light} strokeWidth={1.6} strokeLinecap="round" fill="none" />
        <circle cx={43} cy={46.4} r={1.8} fill={GOLD} {...OUT} strokeWidth={0.9} />
      </>
    )
  },
  flower: () => (
    <>
      <path d="M46 24.6 Q51.6 25.6 52.6 21 Q48 18.4 45 21 Z" fill="#2fae6b" {...OUT} strokeWidth={1.2} />
      <Flower x={43.4} y={18.4} r={6.4} fill="#ff5f9e" outlined />
    </>
  ),
  tiara: () => (
    <>
      <path d="M25.6 15 L21.4 6.4 M38.4 15 L42.6 6.4" stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <path d="M19 25.4 Q18.8 12.6 32 12.6 Q45.2 12.6 45 25.4" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
      <path d="M19 25.4 Q18.8 12.6 32 12.6 Q45.2 12.6 45 25.4" stroke="#ff4f9a" strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <g {...OUT} strokeWidth={1.1} fill={GOLD}>
        <path d="M20.4 0.8 L21.9 3.8 L25.2 4.2 L22.8 6.5 L23.4 9.8 L20.4 8.2 L17.4 9.8 L18 6.5 L15.6 4.2 L18.9 3.8 Z" />
        <path d="M43.6 0.8 L45.1 3.8 L48.4 4.2 L46 6.5 L46.6 9.8 L43.6 8.2 L40.6 9.8 L41.2 6.5 L38.8 4.2 L42.1 3.8 Z" />
      </g>
    </>
  ),
}

/* ------------------------------------------------------------------ Pessoa */

/** Desenho da pessoa, para dentro do <svg> do avatar. `uid` = prefixo de id único. */
export default function PersonArt({ look, uid }: { look: PersonLook; uid: string }) {
  const skin = SKINS[look.skin]
  const hue = HUES[look.hue]
  const dye = DYES[look.dye]
  const covered = look.acc === 'hijab'
  // Elástico de cabelo que não some na camisa.
  const hair = covered ? {} : HAIR_ART[look.hair](hue, look.dye === 'yellow' || look.hue === 'blond' ? DYES.pink.base : GOLD)
  const top = TOP_ART[look.top](dye, skin, look.dye === 'white')
  const hat = look.acc !== undefined && HATS.has(look.acc)
  const under = hat ? `url(#${uid}-hat)` : undefined

  return (
    <>
      {hat && (
        <defs>
          <clipPath id={`${uid}-hat`}><rect x={-4} y={20} width={72} height={52} /></clipPath>
        </defs>
      )}
      {hair.back && <g clipPath={under}>{hair.back}</g>}
      {top.under}
      <path d="M26.8 38 V47 Q32 53.6 37.2 47 V38 Z" fill={skin.base} />
      <path d="M26.8 41 V45.4 Q32 49 37.2 45.4 V41 Z" fill={skin.shade} />
      {top.over}
      {!covered && (
        <g fill={skin.base} {...OUT}>
          <circle cx={19.8} cy={31.6} r={3.1} />
          <circle cx={44.2} cy={31.6} r={3.1} />
        </g>
      )}
      <path d={HEAD} fill={skin.base} {...OUT} />
      {!covered && (
        <path d="M18.6 31 Q20 30 20.6 32 M45.4 31 Q44 30 43.4 32" stroke={skin.shade} strokeWidth={1.2} strokeLinecap="round" fill="none" />
      )}
      <g fill={skin.blush} opacity={0.55}>
        <circle cx={23.6} cy={35.8} r={2.2} />
        <circle cx={40.4} cy={35.8} r={2.2} />
      </g>
      {look.beard && look.beard !== 'stache' && BEARD_ART[look.beard](hue)}
      <path d="M30.7 34 Q32 35.3 33.3 34" stroke={skin.line} strokeWidth={1.4} strokeLinecap="round" fill="none" />
      {FACE_ART[look.face](skin, look.hair === 'bald' && !look.beard ? skin.line : hue.dark)}
      {look.beard === 'stache' && BEARD_ART.stache(hue)}
      {hair.front && <g clipPath={under}>{hair.front}</g>}
      {look.acc && ACC_ART[look.acc](skin, dye)}
    </>
  )
}
