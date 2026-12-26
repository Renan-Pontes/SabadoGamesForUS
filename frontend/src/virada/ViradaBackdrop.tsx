import { memo } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { scatter } from '../halloween/ui/motion'
import './virada.css'

export type BackdropIntensity = 'tv' | 'phone' | 'subtle'
export type BackdropLayer = 'back' | 'front' | 'all'

export type ViradaBackdropProps = {
  /** Quanto cenário: 'tv' (cheio), 'phone' (leve) ou 'subtle' (quase nada). */
  intensity?: BackdropIntensity
  /**
   * 'back' fica atrás do conteúdo (céu, lua, cidade, mar, areia, gente);
   * 'front' por cima, sem atrapalhar (só a vinheta); 'all' = tudo junto.
   */
  layer?: BackdropLayer
  /** 'fixed' cobre a tela; 'absolute' preenche o pai (que precisa ser position: relative). */
  position?: 'fixed' | 'absolute'
  zIndex?: number
  /** Lua e o rastro dela no mar. Desligue onde o canto direito tem texto ou botão. */
  moon?: boolean
}

type Config = {
  stars: number
  moon: string | null
  /** Praia (cidade, mar, areia). null = só céu. */
  beach: boolean
  people: boolean
  waves: number
  bulbs: number
  swags: number
  vignette: number
}

const CONFIG: Record<BackdropIntensity, Config> = {
  tv: { stars: 46, moon: '11vmin', beach: true, people: true, waves: 9, bulbs: 34, swags: 5, vignette: 0.42 },
  phone: { stars: 16, moon: '15vmin', beach: true, people: true, waves: 3, bulbs: 10, swags: 2, vignette: 0.26 },
  subtle: { stars: 10, moon: null, beach: false, people: false, waves: 0, bulbs: 0, swags: 1, vignette: 0.18 },
}

// O desenho da praia tem 1600×200 e ocupa os 22% de baixo da tela. O mar
// começa em y=73, que é o SEA_LINE (0,86) dos fogos: o reflexo cai na água.
const SEA_Y = 73
const SAND_Y = 152

const BULB_COLORS = ['#ffe9b0', '#ffd23f', '#ffe9b0', '#ff7a59', '#ffe9b0', '#38d6ff']

// ---------------------------------------------------------------------------
// Cidade
// ---------------------------------------------------------------------------

type Building = { x: number; w: number; h: number; tone: string }

function skyline(from: number, to: number, salt: number): Building[] {
  const list: Building[] = []
  let x = from
  for (let i = 0; x < to; i += 1) {
    const w = 17 + Math.round(scatter(i, salt) * 20)
    list.push({
      x,
      w,
      h: 18 + Math.round(scatter(i, salt + 1) * 34),
      tone: scatter(i, salt + 2) > 0.5 ? '#1d1746' : '#171239',
    })
    x += w + (scatter(i, salt + 3) > 0.75 ? 7 : 1)
  }
  return list
}

const CITY = [...skyline(40, 470, 41), ...skyline(1060, 1560, 61)]

/** Janelas acesas num caminho só (um nó para centenas de janelas). */
const WINDOWS = CITY.map((building, index) => {
  let path = ''
  for (let row = 0; row * 6 + 9 < building.h; row += 1) {
    for (let col = 0; col * 5 + 7 < building.w; col += 1) {
      if (scatter(index * 97 + row * 13 + col, 5) < 0.42) continue
      path += `M${building.x + 3 + col * 5} ${SEA_Y - building.h + 5 + row * 6}h2.2v2.6h-2.2z`
    }
  }
  return path
})

function City() {
  return (
    <>
      {/* Morros do fundo: silhueta inventada, não é nenhuma praia de verdade. */}
      <path
        d={`M0 ${SEA_Y} V44 Q60 30 130 40 T300 34 Q400 26 470 44 Q560 52 604 40 Q640 8 676 6 Q712 8 742 42 Q800 56 860 48 Q930 26 990 34 Q1040 42 1110 40 T1330 28 T1600 42 V${SEA_Y} Z`}
        fill="#241a55"
        opacity="0.85"
      />
      <path d={`M430 ${SEA_Y} Q540 52 640 58 T900 60 T1130 ${SEA_Y} Z`} fill="#17123c" />
      {CITY.map((building, index) => (
        <rect key={index} x={building.x} y={SEA_Y - building.h} width={building.w} height={building.h} fill={building.tone} />
      ))}
      {WINDOWS.map((path, index) => (
        <path
          key={index}
          d={path}
          fill={index % 4 === 1 ? '#9fdcff' : '#ffd98a'}
          opacity={index % 3 === 0 ? 0.75 : 0.5}
        />
      ))}
      {/* Orla acesa na beira do mar */}
      <path d={`M0 ${SEA_Y - 0.5} H1600`} stroke="#ffcf7a" strokeWidth="1.6" strokeDasharray="1.6 8" opacity="0.8" />
    </>
  )
}

// ---------------------------------------------------------------------------
// Gente de branco na areia
// ---------------------------------------------------------------------------

const SKINS = ['#6b4232', '#8d5a3f', '#4d2e24', '#a87052']

type Pose = 'bracos' | 'brinde' | 'danca' | 'celular'

/** Uma pessoa de branco, de costas para nós, olhando o céu. (0,0) = pés. */
function Person({ x, y = SAND_Y + 34, scale = 1, pose, skin, dress = false, index }: {
  x: number
  y?: number
  scale?: number
  pose: Pose
  skin: number
  dress?: boolean
  index: number
}) {
  const tone = SKINS[skin % SKINS.length]
  const arms: Record<Pose, ReactNode> = {
    bracos: <path d="M-4 -26 L-10 -38 M4 -26 L10 -38" />,
    brinde: <path d="M-4 -26 L-8 -17 M4 -26 L10 -37" />,
    danca: <path d="M-4 -26 L-12 -29 M4 -26 L9 -35" />,
    celular: <path d="M-3 -26 L-1 -38 M4 -26 L3 -38" />,
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="vd-sway" style={{ animationDelay: `${-scatter(index, 12) * 3}s` }}>
        <g stroke={tone} strokeWidth="2.6" strokeLinecap="round" fill="none">
          {arms[pose]}
          <path d={dress ? 'M-2 -7 V0 M2.4 -7 V0' : 'M-2.4 -3 V0 M2.4 -3 V0'} />
        </g>
        {dress ? (
          <path d="M-4.6 -28 H4.6 L4 -20 L8 -6 Q0 -3 -8 -6 L-4 -20 Z" fill="#e9e6f4" />
        ) : (
          <>
            <path d="M-5 -28 H5 L5.4 -14 H-5.4 Z" fill="#f1eef9" />
            <path d="M-5 -14.5 H5 L4.4 -2 H1 L0 -11 L-1 -2 H-4.4 Z" fill="#cfcbe4" />
          </>
        )}
        <circle cx="0" cy="-33" r="4.4" fill={tone} />
        <path d="M-4.5 -33 A4.5 4.5 0 0 1 4.5 -33 Q4 -29 3 -29.4 H-3 Q-4 -29 -4.5 -33 Z" fill={index % 3 === 0 ? '#2b1a14' : '#17101a'} />
        {pose === 'brinde' && <path d="M9 -44 H13 L12 -39.5 H10 Z M11 -39.5 V-36" fill="#ffe9b0" stroke="#ffe9b0" strokeWidth="0.8" />}
        {pose === 'celular' && <rect x="-1.6" y="-43.5" width="5.4" height="7.6" rx="1" fill="#9fdcff" />}
      </g>
    </g>
  )
}

const PEOPLE: { x: number; pose: Pose; skin: number; dress?: boolean; scale?: number }[] = [
  { x: 128, pose: 'bracos', skin: 0, scale: 1.12 },
  { x: 152, pose: 'brinde', skin: 1, dress: true, scale: 1.05 },
  { x: 205, pose: 'danca', skin: 2, dress: true, scale: 1.08 },
  { x: 262, pose: 'celular', skin: 3 },
  { x: 330, pose: 'bracos', skin: 1, scale: 0.72 },
  { x: 398, pose: 'brinde', skin: 0, scale: 1.05 },
  { x: 420, pose: 'bracos', skin: 3, dress: true, scale: 0.98 },
  { x: 610, pose: 'brinde', skin: 2, dress: true, scale: 0.95 },
  { x: 636, pose: 'bracos', skin: 0 },
  { x: 705, pose: 'danca', skin: 1, scale: 0.74 },
  { x: 930, pose: 'celular', skin: 3, dress: true, scale: 0.98 },
  { x: 986, pose: 'bracos', skin: 2, scale: 1.06 },
  { x: 1010, pose: 'bracos', skin: 0, dress: true, scale: 0.72 },
  { x: 1150, pose: 'danca', skin: 1, scale: 1.06 },
  { x: 1176, pose: 'brinde', skin: 2, dress: true },
  { x: 1300, pose: 'bracos', skin: 0, dress: true, scale: 1.1 },
  { x: 1392, pose: 'brinde', skin: 3, scale: 1.05 },
  { x: 1416, pose: 'celular', skin: 1, scale: 0.92 },
]

/** Coqueiro das pontas. (0,0) = base. */
function Palm({ x, flip = false }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 200) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-5 0 Q2 -60 22 -112 L27 -110 Q12 -58 7 0 Z" fill="#120d2c" />
      <g className="vd-palm" fill="#150f33">
        <path d="M24 -112 Q52 -136 86 -118 Q56 -122 28 -108 Z" />
        <path d="M24 -112 Q60 -112 80 -84 Q52 -102 26 -106 Z" />
        <path d="M24 -112 Q8 -146 -28 -142 Q0 -132 20 -108 Z" />
        <path d="M24 -112 Q-8 -122 -32 -96 Q-4 -110 22 -106 Z" />
        <path d="M24 -112 Q38 -148 66 -152 Q44 -138 28 -108 Z" />
        <circle cx="22" cy="-105" r="3.4" />
        <circle cx="28" cy="-104" r="3.4" />
      </g>
    </g>
  )
}

/** Barquinho com varal de luz. */
function Boat({ x, y, scale, delay }: { x: number; y: number; scale: number; delay: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="vd-boat" style={{ animationDelay: delay }}>
        <path d="M-22 0 H22 L16 8 H-17 Z" fill="#0c0a26" />
        <path d="M-6 0 V-9 H8 V0 Z" fill="#1a1545" />
        <path d="M1 -9 V-26" stroke="#0c0a26" strokeWidth="1.4" />
        <path d="M-20 -1 L1 -26 L20 -1" stroke="#ffd98a" strokeWidth="1.8" strokeDasharray="1.8 4" fill="none" />
        <rect x="-3" y="-7" width="3.4" height="3.4" fill="#ffd98a" />
        <rect x="3" y="-7" width="3.4" height="3.4" fill="#ffd98a" />
      </g>
    </g>
  )
}

function Beach({ people, waves, moon }: { people: boolean; waves: number; moon: boolean }) {
  return (
    <svg className="vd-beach" viewBox="0 0 1600 200" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="vd-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a2f86" />
          <stop offset="22%" stopColor="#1d3d7c" />
          <stop offset="100%" stopColor="#0c2a52" />
        </linearGradient>
        <linearGradient id="vd-sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6d5a72" />
          <stop offset="100%" stopColor="#3a2d4e" />
        </linearGradient>
      </defs>
      <City />
      <rect x="0" y={SEA_Y} width="1600" height={SAND_Y - SEA_Y + 20} fill="url(#vd-sea)" />
      {/* Rastro da lua na água */}
      <g fill="#ffe9b0">
        {moon && [0, 1, 2, 3, 4, 5].map((i) => (
          <rect
            key={i}
            className="vd-glint"
            x={1322 - i * 5 - 14}
            y={SEA_Y + 5 + i * 11}
            width={44 + i * 10}
            height="2.2"
            rx="1.1"
            opacity={0.5 - i * 0.05}
            style={{ animationDelay: `${-i * 0.7}s` }}
          />
        ))}
      </g>
      {/* Ondinhas com o reflexo da cidade */}
      {Array.from({ length: waves }, (_, i) => (
        <rect
          key={i}
          className="vd-glint"
          x={scatter(i, 31) * 1500}
          y={SEA_Y + 6 + scatter(i, 32) * (SAND_Y - SEA_Y - 18)}
          width={50 + scatter(i, 33) * 110}
          height="1.8"
          rx="0.9"
          fill={['#ff8fc0', '#8fe6ff', '#ffd98a'][i % 3]}
          opacity="0.3"
          style={{ animationDelay: `${-scatter(i, 34) * 5}s` }}
        />
      ))}
      <Boat x={760} y={SEA_Y + 14} scale={0.8} delay="-1s" />
      <Boat x={1080} y={SEA_Y + 22} scale={1.1} delay="-2.4s" />
      <Boat x={520} y={SEA_Y + 26} scale={1.15} delay="-3.1s" />

      {/* Espuma e areia */}
      <g className="vd-foam">
        <path
          d={`M-80 ${SAND_Y} Q40 ${SAND_Y - 10} 160 ${SAND_Y - 1} T400 ${SAND_Y - 1} T640 ${SAND_Y - 1} T880 ${SAND_Y - 1} T1120 ${SAND_Y - 1} T1360 ${SAND_Y - 1} T1680 ${SAND_Y - 1} V${SAND_Y + 12} H-80 Z`}
          fill="#e9f3ff"
          opacity="0.55"
        />
      </g>
      <path
        d={`M0 ${SAND_Y + 6} Q200 ${SAND_Y - 3} 420 ${SAND_Y + 5} T860 ${SAND_Y + 3} T1260 ${SAND_Y + 5} T1600 ${SAND_Y} V200 H0 Z`}
        fill="url(#vd-sand)"
      />
      {people && PEOPLE.map((person, index) => <Person key={index} {...person} index={index} />)}
      <Palm x={34} />
      <Palm x={1566} flip />
    </svg>
  )
}

/** Varal de luzinhas de festa: fio em curvas e lâmpadas quentes. */
function StringLights({ bulbs, swags }: { bulbs: number; swags: number }) {
  const sag = 22
  const wire = Array.from({ length: swags }, (_, index) => {
    const x0 = (index / swags) * 1000
    const x1 = ((index + 1) / swags) * 1000
    return `M${x0} 4 Q${(x0 + x1) / 2} ${4 + sag * 2} ${x1} 4`
  }).join(' ')
  return (
    <div className="vd-lights" aria-hidden>
      <svg viewBox="0 0 1000 56" preserveAspectRatio="none" style={{ width: '100%', height: '100%', display: 'block' }}>
        <path d={wire} stroke="#2b2358" strokeWidth="2.5" fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: bulbs }, (_, index) => {
        const x = ((index + 0.5) / bulbs) * 100
        const within = ((x / 100) * swags) % 1
        const color = BULB_COLORS[index % BULB_COLORS.length]
        return (
          <i
            key={index}
            className="vd-bulb"
            style={
              {
                left: `${x}%`,
                // A curva do fio é uma parábola: 4·t·(1−t).
                top: 3 + 4 * within * (1 - within) * sag,
                background: color,
                boxShadow: `0 0 12px 2px ${color}88`,
                animationDelay: `${-(index % 5) * 0.7}s`,
              } as CSSProperties
            }
          />
        )
      })}
    </div>
  )
}

/**
 * Cenário da Virada 2027: noite de réveillon na praia. Céu violeta, lua,
 * cidade acesa atrás do mar, barquinhos, areia com gente de branco olhando
 * para cima e o varal de luzinhas no topo. Os fogos são do FireworksCanvas
 * (o reflexo deles cai neste mar). Só CSS/SVG, leve, e nunca recebe clique.
 *
 * A camada global já monta um (cheio na TV, leve no celular). Num jogo, use
 * dentro de um container para um fundo próprio:
 *
 *   <Box sx={{ position: 'relative' }}>
 *     <ViradaBackdrop intensity="tv" position="absolute" />
 *     ...
 *   </Box>
 */
function ViradaBackdrop({ intensity = 'tv', layer = 'all', position = 'fixed', zIndex, moon = true }: ViradaBackdropProps) {
  const config = CONFIG[intensity]
  const showBack = layer !== 'front'
  const showFront = layer !== 'back'

  return (
    <div className="vd-backdrop" style={{ position, zIndex }} aria-hidden>
      {showBack && (
        <>
          <div className="vd-sky" />
          {Array.from({ length: config.stars }, (_, index) => (
            <span
              key={index}
              className={index % 3 === 0 ? 'vd-star vd-star--twinkle' : 'vd-star'}
              style={
                {
                  left: `${scatter(index, 21) * 100}%`,
                  top: `${scatter(index, 22) * 60}%`,
                  '--vd-star-size': `${1.4 + scatter(index, 23) * 2}px`,
                  animationDelay: `${-scatter(index, 25) * 4}s`,
                } as CSSProperties
              }
            />
          ))}
          {moon && config.moon && <div className="vd-moon" style={{ '--vd-moon-size': config.moon } as CSSProperties} />}
          {config.beach && <Beach people={config.people} waves={config.waves} moon={moon && config.moon !== null} />}
          {config.bulbs > 0 && <StringLights bulbs={config.bulbs} swags={config.swags} />}
        </>
      )}
      {showFront && config.vignette > 0 && (
        <div className="vd-vignette" style={{ '--vd-vig-a': config.vignette } as CSSProperties} />
      )}
    </div>
  )
}

export default memo(ViradaBackdrop)
