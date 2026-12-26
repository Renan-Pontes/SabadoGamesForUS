import { useId, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Box } from '@mui/material'
import { FESTIVE_ROUND_FONT, VIRADA_COLORS, scatter, useReducedMotion, withAlpha } from '../../ui'
import './duas.css'

/**
 * Cenário do "Duas Verdades, Uma Mentira", desenhado aqui (SVG leve, sem
 * sorteio no render): a fogueira na areia, a lanterna de papel que acende
 * quando a pessoa manda as frases, o peixe de história de pescador (que
 * cresce enquanto a pessoa conta), o carimbo "MENTIRA!", brilhos, o título
 * dourado e a chuva do fim. (A praia ao fundo é da camada global.)
 */

/** Fogueira na areia: fogo dançando, fagulhas subindo e troncos para sentar. */
export function Bonfire({ width = 420 }: { width?: number | string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  return (
    <svg viewBox="0 0 400 260" width={width} style={{ display: 'block', overflow: 'visible', maxWidth: '100%' }} aria-hidden>
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0%" stopColor="#ffb347" stopOpacity="0.75" />
          <stop offset="55%" stopColor="#ff6a2b" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ff6a2b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse className="dv-glow" cx="200" cy="170" rx="200" ry="130" fill={`url(#${id}-glow)`} />
      <ellipse cx="200" cy="232" rx="190" ry="24" fill="#d8b178" />
      <ellipse cx="200" cy="228" rx="120" ry="14" fill="#f0cf94" />
      {/* Troncos de sentar */}
      <g>
        <rect x="6" y="206" width="78" height="26" rx="13" fill="#6b4226" />
        <ellipse cx="80" cy="219" rx="9" ry="13" fill="#c99a63" />
        <rect x="316" y="206" width="78" height="26" rx="13" fill="#6b4226" />
        <ellipse cx="320" cy="219" rx="9" ry="13" fill="#c99a63" />
      </g>
      {/* Pedras e lenha */}
      {[132, 160, 190, 220, 248, 270].map((x, index) => (
        <ellipse key={x} cx={x} cy={232 + (index % 2) * 3} rx="17" ry="11" fill={index % 2 ? '#6d6f8c' : '#8a8ca8'} />
      ))}
      <rect x="138" y="206" width="126" height="17" rx="8" fill="#5a3418" transform="rotate(-11 201 214)" />
      <rect x="138" y="206" width="126" height="17" rx="8" fill="#7a4a26" transform="rotate(11 201 214)" />
      {/* Fogo */}
      <path className="dv-flame" d="M200 218 C 128 200, 142 128, 180 78 C 178 120, 208 128, 206 60 C 232 104, 276 160, 200 218 Z" fill="#ff5a36" />
      <path className="dv-flame" style={{ animationDelay: '-0.35s' }} d="M196 218 C 146 202, 156 152, 178 120 C 180 150, 204 154, 200 112 C 224 144, 246 188, 196 218 Z" fill="#ff9a2e" />
      <path className="dv-flame" style={{ animationDelay: '-0.6s' }} d="M200 218 C 172 206, 176 174, 194 152 C 196 174, 212 174, 210 160 C 224 180, 224 208, 200 218 Z" fill="#ffe38a" />
      {/* Fagulhas */}
      {[172, 190, 206, 222, 236].map((x, index) => (
        <circle key={x} className="dv-spark" cx={x} cy="120" r={index % 2 ? 3 : 4} fill={index % 2 ? '#ffe38a' : '#ff9a2e'} style={{ animationDelay: `${-index * 0.55}s` }} />
      ))}
    </svg>
  )
}

/** Lanterna de papel de cada jogador no varal. `lit` = já mandou as três frases. */
export function Lantern({ color, lit, size = 84, delay = 0 }: { color: string; lit: boolean; size?: number; delay?: number }) {
  return (
    <svg viewBox="0 0 80 104" width={size} className="dv-swing" style={{ display: 'block', overflow: 'visible', animationDelay: `${delay}s` }} aria-hidden>
      <path d="M40 -8 V14" stroke="#fff0c4" strokeWidth="3" />
      {lit && <circle className="dv-glow" cx="40" cy="52" r="52" fill={color} opacity="0.35" />}
      <g className={lit ? 'dv-pop' : undefined}>
        <ellipse cx="40" cy="52" rx="35" ry="36" fill={lit ? color : '#3a3b63'} />
        <path d="M40 16 V88 M22 21 Q10 52 22 83 M58 21 Q70 52 58 83" stroke={lit ? '#ffffff' : '#6c6e9c'} strokeOpacity={lit ? 0.5 : 0.7} strokeWidth="3" fill="none" />
        {lit && <ellipse cx="40" cy="56" rx="15" ry="19" fill="#fffbe0" opacity="0.92" />}
        <rect x="24" y="10" width="32" height="9" rx="4" fill="#fff0c4" />
        <rect x="26" y="85" width="28" height="8" rx="4" fill="#fff0c4" />
      </g>
      <path d="M34 93 V104 M40 93 V107 M46 93 V104" stroke={lit ? VIRADA_COLORS.gold : '#6c6e9c'} strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

/** O peixe de história de pescador: "era deste tamanho!" (estica, encolhe e jura que é verdade). */
export function TallTaleFish({ width = 220, stretch = true }: { width?: number | string; stretch?: boolean }) {
  return (
    <svg viewBox="0 0 260 150" width={width} style={{ display: 'block', overflow: 'visible', maxWidth: '100%' }} aria-hidden>
      <g className={stretch ? 'dv-stretch' : undefined}>
        <path className="dv-tail" d="M66 78 L14 38 Q28 78 14 118 Z" fill={VIRADA_COLORS.pink} />
        <path d="M54 78 C82 22 176 16 226 74 C180 134 84 134 54 78 Z" fill={VIRADA_COLORS.cyan} />
        <path d="M70 92 C104 122 176 120 212 88 C176 104 110 106 70 92 Z" fill="#fffaf0" opacity="0.85" />
        <path d="M112 34 Q136 2 164 32 Z" fill={VIRADA_COLORS.pink} />
        <path d="M96 62 q10 14 0 30 M118 56 q12 20 0 42 M140 56 q12 20 0 42" stroke="#0b6f96" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
        <circle cx="186" cy="62" r="15" fill="#ffffff" />
        <circle className="dv-look" cx="190" cy="63" r="7" fill="#12122e" />
        <path d="M172 44 L198 48" stroke="#12122e" strokeWidth="5" strokeLinecap="round" />
        <path d="M226 78 q-16 14 -34 6" stroke="#12122e" strokeWidth="5" strokeLinecap="round" fill="none" />
      </g>
      {/* A testemunha: gotas de quem saiu agora da água */}
      <circle className="dv-spark" cx="120" cy="16" r="5" fill={VIRADA_COLORS.cyan} />
      <circle className="dv-spark" cx="206" cy="20" r="4" fill={VIRADA_COLORS.cyan} style={{ animationDelay: '-1.2s' }} />
    </svg>
  )
}

/** Mostrador do prazo: uma estrela-do-mar girando atrás do número. */
export function StarfishClock({ value, color, urgent, small }: { value: ReactNode; color: string; urgent: boolean; small: boolean }) {
  return (
    <Box className={urgent ? 'animate-urgent' : undefined} sx={{ position: 'relative', flexShrink: 0, width: 'clamp(124px, 10vw, 168px)', aspectRatio: '1', display: 'grid', placeItems: 'center' }}>
      <svg viewBox="-60 -60 120 120" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', filter: `drop-shadow(0 0 14px ${withAlpha(color, 0.5)})` }}>
        <g className="dv-turn">
          {[0, 72, 144, 216, 288].map((angle) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path d="M-19 -22 Q0 -76 19 -22 Z" fill={color} stroke={color} strokeWidth="8" strokeLinejoin="round" />
              <circle cy="-46" r="3" fill="#ffffff" opacity="0.7" />
            </g>
          ))}
        </g>
        <circle r="35" fill={VIRADA_COLORS.night} stroke={color} strokeWidth="4" />
      </svg>
      <Box component="span" sx={{ position: 'relative', fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, fontSize: small ? 'clamp(1.9rem, 2.4vw, 2.7rem)' : 'clamp(2.6rem, 3.4vw, 3.8rem)', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </Box>
    </Box>
  )
}

/** A tinta do carimbo e da mentira no cartão claro. */
export const STAMP = '#d3145a'

/** Carimbo rosa-choque "MENTIRA!" (o pai precisa ser position: relative). */
export function LieStamp({ size = 'clamp(2.6rem, 4.4vw, 4.6rem)', label = 'MENTIRA!' }: { size?: string; label?: string }) {
  return (
    <Box
      className="dv-stamp"
      sx={{
        position: 'absolute',
        // Do lado direito: a frase inteira continua legível.
        left: '84%',
        top: '50%',
        transform: 'translate(-50%, -50%) rotate(-12deg)',
        px: '0.45em',
        py: '0.05em',
        border: `0.12em solid ${STAMP}`,
        borderRadius: '0.2em',
        color: STAMP,
        background: withAlpha('#fff6f8', 0.9),
        fontFamily: FESTIVE_ROUND_FONT,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: '0.08em',
        lineHeight: 1.1,
        whiteSpace: 'nowrap',
        boxShadow: `0 0 0 0.06em ${withAlpha(STAMP, 0.35)}, 0 10px 30px rgba(0, 0, 0, 0.45)`,
        pointerEvents: 'none',
        zIndex: 2,
      }}
    >
      {label} 🤥
    </Box>
  )
}

const SPARKLE_SPOTS = [
  { left: '4%', top: '10%', size: '2.4rem', delay: 0 },
  { left: '93%', top: '6%', size: '3rem', delay: -0.7 },
  { left: '2%', top: '62%', size: '1.8rem', delay: -1.3 },
  { left: '95%', top: '56%', size: '2.2rem', delay: -0.4 },
  { left: '16%', top: '90%', size: '1.6rem', delay: -1 },
  { left: '80%', top: '92%', size: '2rem', delay: -1.6 },
] as const

/** Brilhinhos piscando em volta (o pai precisa ser position: relative). */
export function Sparkles({ color = VIRADA_COLORS.gold }: { color?: string }) {
  return (
    <>
      {SPARKLE_SPOTS.map((spot, index) => (
        <Box
          key={index}
          aria-hidden
          className="dv-sparkle"
          sx={{
            position: 'absolute',
            left: spot.left,
            top: spot.top,
            fontSize: spot.size,
            lineHeight: 1,
            color,
            textShadow: `0 0 14px ${withAlpha(color, 0.85)}`,
            animationDelay: `${spot.delay}s`,
            pointerEvents: 'none',
          }}
        >
          ✦
        </Box>
      ))}
    </>
  )
}

/** Título da festa: letra redonda, dourado de fogueira. */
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
      <span className={color ? undefined : 'dv-gold'}>{children}</span>
    </Box>
  )
}

const RAIN = ['🐟', '🎊', '🥂', '🤞', '🩴', '🎉', '✨', '🤥'] as const
const CONFETTI = [VIRADA_COLORS.gold, VIRADA_COLORS.pink, VIRADA_COLORS.cyan, VIRADA_COLORS.green, VIRADA_COLORS.violet, VIRADA_COLORS.white] as const

/** Chuva de confete (e uns peixes) na vitória. Tela cheia, sem clique. */
export function PartyRain({ count = 42 }: { count?: number }) {
  const reduced = useReducedMotion()
  if (reduced || typeof document === 'undefined') return null
  return createPortal(
    <div aria-hidden style={{ position: 'fixed', inset: 0, zIndex: 1150, pointerEvents: 'none', overflow: 'hidden' }}>
      {Array.from({ length: Math.max(1, Math.min(90, count)) }, (_, index) => {
        const emoji = index % 3 === 0
        const style = {
          left: `${scatter(index, 51) * 100}%`,
          fontSize: `${22 + scatter(index, 52) * 28}px`,
          '--dv-dur': `${4 + scatter(index, 53) * 4}s`,
          '--dv-delay': `${-scatter(index, 54) * 8}s`,
          '--dv-drift': `${(scatter(index, 55) - 0.5) * 180}px`,
          '--dv-spin': `${(scatter(index, 56) - 0.5) * 900}deg`,
          ...(emoji ? {} : { width: 10 + scatter(index, 57) * 8, height: 16 + scatter(index, 58) * 12, borderRadius: 3, background: CONFETTI[index % CONFETTI.length] }),
        } as CSSProperties
        return (
          <span key={index} className="dv-fall" style={style}>
            {emoji ? RAIN[(index / 3) % RAIN.length] : null}
          </span>
        )
      })}
    </div>,
    document.body,
  )
}
