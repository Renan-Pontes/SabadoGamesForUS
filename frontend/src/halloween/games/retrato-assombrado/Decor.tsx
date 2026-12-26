import { useId, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Box } from '@mui/material'
import { FESTIVE_ROUND_FONT, VIRADA_COLORS, scatter, useReducedMotion, withAlpha } from '../../ui'
import './retrato.css'

/**
 * Cenário do "Retrato da Virada", o museu do meme, desenhado aqui mesmo (SVG
 * leve, sem sorteio no render): a capivara de boina no cavalete, a parede do
 * museu, o pote de tinta que esvazia com o prazo, o título dourado, brilhos e
 * a chuva do fim. (A praia ao fundo é da camada global.)
 */

/** A artista residente: uma capivara de boina, pincelando sem a menor pressa. */
export function ArtistCapybara({ size = '18rem' }: { size?: string }) {
  return (
    <svg viewBox="0 0 330 260" aria-hidden style={{ display: 'inline-block', height: size, width: 'auto', overflow: 'visible' }}>
      {/* Cavalete e a obra-prima */}
      <path d="M232 250 L262 40 M322 250 L286 40 M276 60 V236" stroke="#8a5a2a" strokeWidth="9" strokeLinecap="round" />
      <rect x="206" y="66" width="122" height="104" rx="5" fill="#fffaf0" stroke="#e0a93a" strokeWidth="8" />
      <path className="ra-paint" d="M222 84 Q236 74 250 84 T278 84 T312 82 V98 Q298 92 284 98 T250 98 T222 98 Z" fill={VIRADA_COLORS.pink} />
      <path d="M224 128 Q238 112 252 128 T280 128 T310 128" stroke={VIRADA_COLORS.cyan} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M224 148 Q238 132 252 148 T280 148 T310 148" stroke="#2f7de1" strokeWidth="9" fill="none" strokeLinecap="round" />
      <rect x="212" y="168" width="112" height="10" rx="4" fill="#6b4226" />
      {/* Corpo */}
      <g className="ra-breathe">
        <path d="M18 250 C6 176 40 138 92 138 C146 138 168 180 164 250 Z" fill="#a8703c" />
        <path d="M46 250 C44 212 62 190 92 190 C120 190 136 212 134 250 Z" fill="#c48a52" />
        <ellipse cx="52" cy="248" rx="26" ry="11" fill="#7c4e27" />
        <ellipse cx="132" cy="248" rx="26" ry="11" fill="#7c4e27" />
        {/* Cabeça de perfil, olhando a tela */}
        <path d="M46 92 C46 54 82 44 116 52 L168 66 C190 72 194 112 176 126 C150 144 92 150 66 138 C50 130 46 112 46 92 Z" fill="#b67c45" />
        <path d="M150 62 L170 67 C190 73 193 112 176 126 C166 132 156 134 148 134 C160 112 160 84 150 62 Z" fill="#8f5c2e" />
        <ellipse cx="176" cy="84" rx="5" ry="7" fill="#3a2413" />
        <path d="M150 122 q12 8 24 -2" stroke="#3a2413" strokeWidth="4" strokeLinecap="round" fill="none" />
        <circle cx="66" cy="60" r="13" fill="#8f5c2e" />
        <circle cx="66" cy="62" r="6" fill="#5f3a1b" />
        <ellipse className="ra-blink" cx="118" cy="82" rx="7" ry="8" fill="#1d120a" />
        <path d="M108 70 q10 -6 20 0" stroke="#5f3a1b" strokeWidth="5" strokeLinecap="round" fill="none" />
        {/* Boina */}
        <path d="M52 56 C40 28 84 10 122 22 C146 30 148 50 130 54 C104 46 76 48 52 56 Z" fill={VIRADA_COLORS.pink} />
        <path d="M90 18 q2 -12 10 -14" stroke={VIRADA_COLORS.pink} strokeWidth="6" strokeLinecap="round" fill="none" />
        {/* Lenço branco de réveillon */}
        <path d="M64 138 C92 152 134 150 156 138 L148 158 C124 166 92 166 70 156 Z" fill="#fffaf0" />
      </g>
      {/* Braço com o pincel */}
      <g className="ra-brush">
        <path d="M118 190 C140 196 158 180 178 150" stroke="#a8703c" strokeWidth="24" strokeLinecap="round" fill="none" />
        <path d="M168 168 L208 122" stroke="#e0a93a" strokeWidth="7" strokeLinecap="round" />
        <path d="M202 130 L220 104 L212 134 Z" fill={VIRADA_COLORS.pink} stroke={VIRADA_COLORS.pink} strokeWidth="5" strokeLinejoin="round" />
      </g>
    </svg>
  )
}

/** A parede do museu, onde os quadros ficam pendurados. */
export function MuseumWall({ children, sx }: { children: ReactNode; sx?: object }) {
  return (
    <Box className="ra-wall" sx={{ px: { xs: 2, md: 4 }, pt: 3.5, pb: 2.5, ...sx }}>
      {children}
    </Box>
  )
}

const JAR = 'M14 26 H86 V104 Q86 116 74 116 H26 Q14 116 14 104 Z'

/** O pote de tinta do prazo: `level` de 1 (cheio) a 0 (acabou a tinta). */
export function PaintJar({ level, color, size = 112 }: { level: number; color: string; size?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const drop = 34 + (1 - Math.min(1, Math.max(0, level))) * 80
  return (
    <svg viewBox="0 0 100 124" height={size} aria-hidden style={{ display: 'block', overflow: 'visible' }}>
      <defs>
        <clipPath id={`${id}-jar`}>
          <path d={JAR} />
        </clipPath>
      </defs>
      <path d={JAR} fill="rgba(8, 10, 36, 0.8)" />
      <g clipPath={`url(#${id}-jar)`}>
        <g style={{ transform: `translateY(${drop}px)`, transition: 'transform 600ms linear' }}>
          <path className="ra-wave" d="M0 4 Q10 -4 20 4 T40 4 T60 4 T80 4 T100 4 T120 4 T140 4 V110 H0 Z" fill={color} />
        </g>
      </g>
      <path d={JAR} fill="none" stroke="#fffaf0" strokeWidth="4" />
      <path d="M24 38 V92" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="5" strokeLinecap="round" />
      <rect x="8" y="14" width="84" height="14" rx="6" fill="#e0a93a" />
      <path d="M62 16 L80 -14" stroke="#c98d52" strokeWidth="7" strokeLinecap="round" />
      <path d="M78 -10 L90 -30 L92 -12 Z" fill={color} stroke={color} strokeWidth="4" strokeLinejoin="round" />
    </svg>
  )
}

const SPARKLE_SPOTS = [
  { left: '5%', top: '10%', size: '2.4rem', delay: 0 },
  { left: '92%', top: '6%', size: '3rem', delay: -0.7 },
  { left: '3%', top: '60%', size: '1.8rem', delay: -1.3 },
  { left: '94%', top: '54%', size: '2.2rem', delay: -0.4 },
] as const

/** Brilhos em volta (o pai precisa ser position: relative). */
export function Sparkles({ color = VIRADA_COLORS.gold }: { color?: string }) {
  return (
    <>
      {SPARKLE_SPOTS.map((spot, index) => (
        <Box
          key={index}
          aria-hidden
          className="ra-sparkle"
          sx={{ position: 'absolute', left: spot.left, top: spot.top, fontSize: spot.size, lineHeight: 1, color, textShadow: `0 0 14px ${withAlpha(color, 0.85)}`, animationDelay: `${spot.delay}s`, pointerEvents: 'none' }}
        >
          ✦
        </Box>
      ))}
    </>
  )
}

/** Título do museu: letra redonda, dourado de moldura (ou a cor pedida). */
export function MuseumTitle({ children, size, align = 'center', color, sx }: { children: ReactNode; size: string; align?: 'left' | 'center'; color?: string; sx?: object }) {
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
        ...sx,
      }}
    >
      <span className={color ? undefined : 'ra-gold'}>{children}</span>
    </Box>
  )
}

const RAIN = ['🎨', '🎊', '🖌️', '🥂', '🩴', '🎉', '✨', '🖼️'] as const
const CONFETTI = [VIRADA_COLORS.gold, VIRADA_COLORS.pink, VIRADA_COLORS.cyan, VIRADA_COLORS.green, VIRADA_COLORS.violet, VIRADA_COLORS.white] as const

/** Chuva de confete e material de pintura na vitória. Tela cheia, sem clique. */
export function PartyRain({ count = 42 }: { count?: number }) {
  const reduced = useReducedMotion()
  if (reduced || typeof document === 'undefined') return null
  return createPortal(
    <div aria-hidden style={{ position: 'fixed', inset: 0, zIndex: 1150, pointerEvents: 'none', overflow: 'hidden' }}>
      {Array.from({ length: Math.max(1, Math.min(90, count)) }, (_, index) => {
        const emoji = index % 3 === 0
        const style = {
          left: `${scatter(index, 41) * 100}%`,
          fontSize: `${22 + scatter(index, 42) * 28}px`,
          '--ra-dur': `${4 + scatter(index, 43) * 4}s`,
          '--ra-delay': `${-scatter(index, 44) * 8}s`,
          '--ra-drift': `${(scatter(index, 45) - 0.5) * 180}px`,
          '--ra-spin': `${(scatter(index, 46) - 0.5) * 900}deg`,
          ...(emoji ? {} : { width: 10 + scatter(index, 47) * 8, height: 16 + scatter(index, 48) * 12, borderRadius: 3, background: CONFETTI[index % CONFETTI.length] }),
        } as CSSProperties
        return (
          <span key={index} className="ra-fall" style={style}>
            {emoji ? RAIN[(index / 3) % RAIN.length] : null}
          </span>
        )
      })}
    </div>,
    document.body,
  )
}
