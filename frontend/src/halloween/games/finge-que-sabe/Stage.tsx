import { useId, type ReactNode } from 'react'
import { Box, Typography, type SxProps } from '@mui/material'
import { ChristmasAvatar, useAvatar } from '../../../natal/avatars'
import { withAlpha } from '../../ui'
import type { GestureKind } from './content'
import { ACCENT, GOLD, INK, PAPER } from './look'
import './palco.css'

/** Peças do palco: cortina, holofotes, letreiro, avatar e o Dedinho. */

export function Face({ id, name, size, animated = false, frozen = false }: { id: number; name: string; size: number; animated?: boolean; frozen?: boolean }) {
  const avatar = useAvatar({ id, name })
  return <ChristmasAvatar avatar={avatar} size={size} animated={animated} frozen={frozen} title="" />
}

export function Big({ children, size = 'clamp(2.6rem, 3.6vw, 4.2rem)', color, className, sx }: { children: ReactNode; size?: string; color?: string; className?: string; sx?: SxProps }) {
  return (
    <Typography component="div" className={className} sx={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: size, lineHeight: 1.08, color: color ?? '#ffffff', textWrap: 'balance', ...sx }}>
      {children}
    </Typography>
  )
}

/** Cortina roxa com pregas, bandô dourado e três holofotes. */
export function Curtain() {
  const id = `fs-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', background: 'repeating-linear-gradient(90deg, #2a1466 0 34px, #35197c 34px 62px, #42209a 62px 78px, #35197c 78px 104px)' }}>
      <Box sx={{ position: 'absolute', inset: 0, background: 'radial-gradient(90% 75% at 50% 46%, rgba(20, 8, 54, 0.35), rgba(12, 5, 36, 0.86))' }} />
      <span className="fs-beam" style={{ left: '4%' }} />
      <span className="fs-beam fs-beam--b" style={{ left: '37%' }} />
      <span className="fs-beam fs-beam--c" style={{ left: '70%' }} />
      <svg width="100%" height="52" style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <pattern id={id} width="120" height="52" patternUnits="userSpaceOnUse">
            <path d="M0 0h120v14q-60 60-120 0z" fill="#7c4dff" />
            <path d="M0 14q60 60 120 0" fill="none" stroke={GOLD} strokeWidth="6" />
            <circle cx="0" cy="17" r="7" fill={GOLD} />
            <circle cx="120" cy="17" r="7" fill={GOLD} />
          </pattern>
        </defs>
        <rect width="100%" height="52" fill={`url(#${id})`} />
      </svg>
      <Box sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 64, background: 'linear-gradient(180deg, #6b3f1f, #3b2010)', borderTop: `6px solid ${GOLD}`, opacity: 0.55 }} />
    </Box>
  )
}

function Bulbs({ count, sx }: { count: number; sx: SxProps }) {
  return (
    <Box aria-hidden sx={{ position: 'absolute', display: 'flex', justifyContent: 'space-between', ...sx }}>
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className={`fs-bulb${index % 2 ? ' fs-bulb--odd' : ''}`} style={{ width: 16, height: 16, borderRadius: '50%', background: '#fff3b0', boxShadow: `0 0 12px ${GOLD}` }} />
      ))}
    </Box>
  )
}

/** Letreiro de teatro com lâmpadas em volta. */
export function Marquee({ children, sx }: { children: ReactNode; sx?: SxProps }) {
  return (
    <Box className="fs-board" sx={{ position: 'relative', p: '30px', borderRadius: '34px', background: '#5a1fb8', boxShadow: '0 14px 0 rgba(0,0,0,0.35)', ...sx }}>
      <Bulbs count={26} sx={{ left: 26, right: 26, top: 7 }} />
      <Bulbs count={26} sx={{ left: 26, right: 26, bottom: 7 }} />
      <Bulbs count={5} sx={{ top: 46, bottom: 46, left: 7, flexDirection: 'column' }} />
      <Bulbs count={5} sx={{ top: 46, bottom: 46, right: 7, flexDirection: 'column' }} />
      <Box sx={{ px: 4, py: 2.5, borderRadius: '18px', background: PAPER, color: INK, textAlign: 'center' }}>{children}</Box>
    </Box>
  )
}

export function Chip({ children, color = ACCENT.main, size = '1.9rem', sx }: { children: ReactNode; color?: string; size?: string; sx?: SxProps }) {
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: '0.8em', py: '0.25em', borderRadius: 999, fontSize: size, fontWeight: 800, lineHeight: 1.25, color: '#ffffff', background: 'rgba(16, 6, 46, 0.78)', border: `3px solid ${withAlpha(color, 0.85)}`, ...sx }}>
      {children}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Dedinho, o apresentador
// ---------------------------------------------------------------------------

/** O que o Dedinho está fazendo. */
export type MascotMood = GestureKind | 'shh' | 'cheer' | 'doubt'

/** Dedos na ordem: polegar, indicador, médio, anelar, mindinho. */
const FINGERS = [
  { x: 76, y: 206, tipX: 22, tipY: 158, foldX: 62, foldY: 192 },
  { x: 86, y: 156, tipX: 72, tipY: 52, foldX: 83, foldY: 132 },
  { x: 110, y: 148, tipX: 106, tipY: 28, foldX: 109, foldY: 124 },
  { x: 136, y: 148, tipX: 144, tipY: 36, foldX: 137, foldY: 124 },
  { x: 160, y: 158, tipX: 182, tipY: 70, foldX: 163, foldY: 136 },
] as const

const UP: Record<MascotMood, readonly boolean[]> = {
  mao: [true, true, true, true, true],
  apontar: [false, true, false, false, false],
  dedos: [false, true, true, true, false],
  careta: [true, true, false, false, true],
  pose: [true, true, true, true, true],
  shh: [false, true, false, false, false],
  cheer: [true, true, true, true, true],
  doubt: [false, false, false, false, false],
}

/**
 * Seu Dedinho: uma luva branca com cara, desenho próprio. `count` manda nos
 * dedos levantados quando o gesto é de contar (0 a 5).
 */
export function Mascot({ mood, size, count, className }: { mood: MascotMood; size: number; count?: number; className?: string }) {
  const up = count === undefined ? UP[mood] : [4, 0, 1, 2, 3].map((order) => count > order)
  const lines = FINGERS.map((finger, index) => ({ x1: finger.x, y1: finger.y, x2: up[index] ? finger.tipX : finger.foldX, y2: up[index] ? finger.tipY : finger.foldY }))
  const silly = mood === 'careta'
  const pose = mood === 'pose'
  const pointing = mood === 'apontar'
  const limb = (d: string, color: string, width: number) => <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
  const legs = ['M98 266 L74 300 L52 300', 'M142 266 L166 290 L160 316 L184 318']
  return (
    <svg className={className} viewBox="-20 0 280 330" width={size} height={(size * 330) / 280} aria-hidden style={{ overflow: 'visible' }}>
      <g transform={pointing ? 'rotate(62 120 180)' : undefined}>
        {pose && legs.map((d) => <g key={d}>{limb(d, INK, 26)}{limb(d, ACCENT.main, 16)}</g>)}
        {lines.map((line, index) => <line key={`o${index}`} {...line} stroke={INK} strokeWidth="44" strokeLinecap="round" />)}
        <rect x="60" y="134" width="124" height="116" rx="46" fill={INK} stroke={INK} strokeWidth="12" />
        {lines.map((line, index) => <line key={`f${index}`} {...line} stroke="#ffffff" strokeWidth="32" strokeLinecap="round" />)}
        <rect x="60" y="134" width="124" height="116" rx="46" fill="#ffffff" />
        <path d="M66 214q8 34 46 36h22q38-2 46-36-20 22-56 22t-58-22z" fill="#e4dcff" />
        <rect x="76" y="242" width="92" height="30" rx="12" fill={ACCENT.main} stroke={INK} strokeWidth="7" />
        <circle cx="122" cy="257" r="6" fill={GOLD} />
        <g transform={pointing ? 'rotate(-62 122 194)' : undefined}>
          <ellipse cx="102" cy="184" rx={silly ? 15 : 9} ry={silly ? 17 : 12} fill={silly ? '#ffffff' : INK} stroke={INK} strokeWidth={silly ? 5 : 0} />
          <ellipse cx="144" cy="184" rx={silly ? 8 : 9} ry={mood === 'doubt' ? 5 : silly ? 9 : 12} fill={silly ? '#ffffff' : INK} stroke={INK} strokeWidth={silly ? 5 : 0} />
          {silly ? (
            <>
              <circle cx="108" cy="187" r="6" fill={INK} />
              <circle cx="141" cy="185" r="4" fill={INK} />
              <path d="M96 210q28 14 54-2" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
              <path d="M118 215q2 24 14 22t10-26z" fill="#ff6f91" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
            </>
          ) : (
            <>
              <circle cx="105" cy="180" r="3.4" fill="#ffffff" />
              <circle cx="147" cy="180" r="3.4" fill="#ffffff" />
              {mood === 'shh' && <ellipse cx="123" cy="214" rx="8" ry="9" fill={INK} />}
              {mood === 'doubt' && <path d="M108 216q12-9 28 2M90 164l22 6M134 168l22-10" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />}
              {mood !== 'shh' && mood !== 'doubt' && <path d="M102 206q21 26 42 0z" fill="#ff6f91" stroke={INK} strokeWidth="6" strokeLinejoin="round" />}
            </>
          )}
          <circle cx="86" cy="204" r="8" fill="#ffb3cf" />
          <circle cx="160" cy="204" r="8" fill="#ffb3cf" />
          {(pose || mood === 'cheer') && (
            <g fill="none" stroke={GOLD} strokeWidth="7">
              <circle cx="102" cy="184" r="20" />
              <circle cx="144" cy="184" r="20" />
              <path d="M122 184h2" />
            </g>
          )}
        </g>
      </g>
    </svg>
  )
}
