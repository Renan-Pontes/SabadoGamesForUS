import type { CSSProperties, ReactNode } from 'react'
import { Box } from '@mui/material'
import { ChristmasAvatar, useAvatar } from '../../../natal/avatars'
import { VIRADA_COLORS, scatter, withAlpha } from '../../ui'
import './cidade.css'

/**
 * A casa de praia da "Cidade Dorme": céu que escurece com as horas, mar,
 * varal de luz, o sofá (quem capotou) e o portão (quem foi expulso). Tudo em
 * SVG e CSS; em laço, só transform e opacity.
 */

const BULBS = ['#ffd23f', '#ff4f9a', '#38d6ff', '#3ee08f', '#ff7a59', '#9b6bff']
const STARS = Array.from({ length: 46 }, (_, index) => ({
  x: scatter(index, 3) * 1600,
  y: 170 + scatter(index, 5) * 300,
  r: 1 + scatter(index, 7) * 2,
  delay: -scatter(index, 9) * 3.4,
}))
/** Altura do varal de luz (uma corda com três barrigas). */
const ropeY = (x: number) => 236 + Math.sin(((x % 534) / 534) * Math.PI) * 46

/** `progress` 0 = começo da noite (céu ainda rosado) … 1 = quase meia-noite. */
export function Backdrop({ progress, dark }: { progress: number; dark: boolean }) {
  const dusk = Math.max(0, 1 - progress * 1.5)
  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, overflow: 'hidden', background: VIRADA_COLORS.night }}>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" width="100%" height="100%" style={{ display: 'block' }}>
        <defs>
          <linearGradient id="cd-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a0c30" />
            <stop offset="0.6" stopColor="#1d1b57" />
            <stop offset="1" stopColor="#3a2a78" />
          </linearGradient>
          <linearGradient id="cd-dusk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2b2a72" />
            <stop offset="0.55" stopColor="#a0478f" />
            <stop offset="1" stopColor="#ff8f63" />
          </linearGradient>
          <linearGradient id="cd-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b4f86" />
            <stop offset="1" stopColor="#0c2c52" />
          </linearGradient>
          <linearGradient id="cd-deck" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7a5236" />
            <stop offset="1" stopColor="#3f2820" />
          </linearGradient>
          <radialGradient id="cd-moon">
            <stop offset="0" stopColor="#fff7dc" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fff7dc" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1600" height="560" fill="url(#cd-night)" />
        <rect width="1600" height="560" fill="url(#cd-dusk)" opacity={dusk} />
        <g opacity={0.35 + progress * 0.65}>
          {STARS.map((star, index) => (
            <circle key={index} className="cd-star" style={{ animationDelay: `${star.delay}s` }} cx={star.x} cy={star.y} r={star.r} fill="#fffaf0" />
          ))}
        </g>
        <g transform={`translate(${1080 - progress * 160} ${420 - progress * 90})`}>
          <circle r="120" fill="url(#cd-moon)" />
          <circle r="42" fill="#fff3cf" />
          <circle cx="-12" cy="-8" r="8" fill="#e9d9a8" />
          <circle cx="14" cy="12" r="6" fill="#e9d9a8" />
        </g>

        {/* Mar e o cruzeiro passando lá no fundo */}
        <rect y="520" width="1600" height="150" fill="url(#cd-sea)" />
        <g className="cd-ship">
          <path d="M560 522 h190 l-18 22 h-152 Z" fill="#f4efe6" />
          <rect x="586" y="500" width="130" height="22" rx="4" fill="#fffaf0" />
          <rect x="612" y="482" width="80" height="18" rx="4" fill="#fffaf0" />
          <rect x="664" y="464" width="16" height="18" fill="#ff7a59" />
          {[596, 616, 636, 656, 676, 696].map((x) => (
            <rect key={x} x={x} y="507" width="9" height="8" fill="#ffd23f" />
          ))}
        </g>
        <path className="cd-wave" d="M-60 575 q40 -14 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 V600 H-60 Z" fill="#2d6aa6" opacity="0.7" />
        <path className="cd-wave cd-wave--b" d="M-60 612 q40 -16 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 V650 H-60 Z" fill="#4e8dc4" opacity="0.6" />
        <path d="M0 640 Q400 618 800 636 T1600 628 V720 H0 Z" fill="#d9b684" />
        <path d="M0 640 Q400 618 800 636 T1600 628" stroke="#fff6e0" strokeWidth="5" fill="none" opacity="0.7" />

        <Palm x={455} y={690} scale={1.05} />
        <Palm x={1265} y={690} scale={0.9} flip />

        {/* Deck de madeira */}
        <rect y="690" width="1600" height="210" fill="url(#cd-deck)" />
        {[728, 772, 822].map((y) => (
          <path key={y} d={`M0 ${y} H1600`} stroke="rgba(0,0,0,0.28)" strokeWidth="3" />
        ))}

        {/* A casa, à esquerda */}
        <path d="M-10 270 H350 L405 318 H-10 Z" fill="#c7583f" />
        <rect y="318" width="380" height="380" fill="#efe2cd" />
        <rect y="318" width="380" height="18" fill="rgba(0,0,0,0.18)" />
        <rect x="36" y="372" width="118" height="118" rx="6" fill={dark ? '#1a2140' : '#ffd98a'} stroke="#8a5a3a" strokeWidth="8" />
        <path d="M95 372 v118 M36 431 h118" stroke="#8a5a3a" strokeWidth="6" />
        <rect x="246" y="372" width="98" height="326" rx="6" fill={dark ? '#141a34' : '#ffc76b'} stroke="#8a5a3a" strokeWidth="8" />

        {/* O muro e o portão, à direita */}
        <rect x="1330" y="430" width="270" height="270" fill="#e2d0b6" />
        <rect x="1322" y="414" width="290" height="24" rx="6" fill="#c7583f" />
        <rect x="1376" y="470" width="190" height="230" fill="#26304e" />

        {/* Varal de luz */}
        <path
          d={`M0 236 ${Array.from({ length: 54 }, (_, index) => `L${index * 30 + 10} ${ropeY(index * 30 + 10).toFixed(1)}`).join(' ')}`}
          stroke="#1a1430"
          strokeWidth="4"
          fill="none"
        />
        {Array.from({ length: 27 }, (_, index) => {
          const x = index * 60 + 22
          return (
            <g key={index} className={dark ? undefined : 'cd-bulb'} style={{ animationDelay: `${-(index % 4) * 0.45}s` }} opacity={dark ? 0.16 : 1}>
              {!dark && <circle cx={x} cy={ropeY(x) + 16} r="20" fill={BULBS[index % BULBS.length]} opacity="0.22" />}
              <circle cx={x} cy={ropeY(x) + 16} r="9" fill={BULBS[index % BULBS.length]} />
            </g>
          )
        })}
      </svg>
      {dark ? (
        <Box className="cd-dark" sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(3, 4, 20, 0.72), rgba(3, 4, 20, 0.86))' }} />
      ) : (
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(6, 6, 30, 0.55) 0%, rgba(6, 6, 30, 0.12) 60%, transparent 100%)' }} />
      )}
    </Box>
  )
}

function Palm({ x, y, scale, flip = false }: { x: number; y: number; scale: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <g className="cd-palm">
        <path d="M-10 0 Q 8 -150 38 -270 L 50 -266 Q 26 -140 12 0 Z" fill="#5c3b2a" />
        {[-150, -110, -60, -20, 25].map((angle) => (
          <path key={angle} transform={`translate(44 -268) rotate(${angle + 60})`} d="M0 0 Q 60 -46 128 -8 Q 70 -16 0 10 Z" fill="#1f6b4d" />
        ))}
        <circle cx="38" cy="-256" r="10" fill="#4a2e20" />
        <circle cx="54" cy="-252" r="10" fill="#4a2e20" />
      </g>
    </g>
  )
}

/** Sofá da varanda: cabe quem capotar. */
export function Sofa() {
  return (
    <svg aria-hidden viewBox="0 0 400 170" preserveAspectRatio="none" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
      <rect x="22" y="10" width="356" height="110" rx="26" fill="#1f7f8c" />
      <rect x="40" y="70" width="320" height="66" rx="18" fill="#2fa6b3" />
      <path d="M200 74 V134" stroke="#1f7f8c" strokeWidth="5" />
      <rect x="4" y="50" width="50" height="96" rx="20" fill="#27929f" />
      <rect x="346" y="50" width="50" height="96" rx="20" fill="#27929f" />
      <rect x="40" y="146" width="18" height="22" rx="4" fill="#4a2e20" />
      <rect x="342" y="146" width="18" height="22" rx="4" fill="#4a2e20" />
    </svg>
  )
}

/** Grade do portão, na frente de quem foi expulso. */
export function GateBars() {
  return (
    <svg aria-hidden viewBox="0 0 300 200" preserveAspectRatio="none" width="100%" height="100%" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {Array.from({ length: 11 }, (_, index) => (
        <rect key={index} x={6 + index * 28.4} y="8" width="5" height="190" rx="2" fill="#ffd23f" opacity="0.55" />
      ))}
      <rect x="0" y="18" width="300" height="7" fill="#ffd23f" opacity="0.7" />
      <rect x="0" y="184" width="300" height="9" fill="#ffd23f" opacity="0.7" />
    </svg>
  )
}

const DANCES = ['cd-dance', 'cd-dance cd-dance--b', 'cd-dance cd-dance--c']

/**
 * Uma pessoa da festa: avatar com roupa branca de réveillon e o nome embaixo.
 *
 *   <Guest id={3} name="Ana" size={120} mood="dance" done />
 */
export function Guest({
  id,
  name,
  size,
  mood = 'dance',
  done = false,
  offline = false,
  glow,
  faded = false,
  bubble,
  phone = false,
  tag,
}: {
  id: number
  name: string
  /** Largura da pessoa em px (o nome usa a mesma). */
  size: number
  /** 'face' = só o rosto, parado (cartões). */
  mood?: 'dance' | 'still' | 'sleep' | 'face'
  /** Já respondeu (✓). */
  done?: boolean
  offline?: boolean
  /** Cor do destaque em volta. */
  glow?: string
  faded?: boolean
  /** Balão de fala. */
  bubble?: ReactNode
  /** Segurando o celular aceso (apagão). */
  phone?: boolean
  /** Etiqueta embaixo do nome (papel, votos...). */
  tag?: ReactNode
}) {
  const avatar = useAvatar({ id, name })
  const head = Math.round(size * 0.66)
  const asleep = mood === 'sleep'
  const face = mood === 'face'
  const move: CSSProperties = { animationDelay: `${-((id * 0.37) % 1.3).toFixed(2)}s` }
  return (
    <Box sx={{ position: 'relative', width: size, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: faded ? 0.4 : offline ? 0.6 : 1, transition: 'opacity 400ms ease' }}>
      {bubble && (
        <Box
          className="cd-pop"
          sx={{
            position: 'absolute',
            bottom: 'calc(100% + 4px)',
            zIndex: 4,
            px: 1.5,
            py: 0.5,
            maxWidth: size * 1.7,
            borderRadius: 3,
            background: VIRADA_COLORS.white,
            color: '#1b1440',
            fontWeight: 800,
            fontSize: Math.max(22, size * 0.21),
            lineHeight: 1.15,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            boxShadow: '0 4px 14px rgba(0,0,0,0.4)',
          }}
        >
          {bubble}
        </Box>
      )}
      <Box className={asleep ? 'cd-snore' : face ? undefined : mood === 'still' ? 'cd-still' : DANCES[id % DANCES.length]} style={move} sx={{ position: 'relative', width: size, height: head * (asleep || face ? 1.12 : 1.5) }}>
        {!asleep && !face && <Body color={avatar.color} raised={mood === 'dance'} size={size} top={head * 0.82} />}
        <Box sx={{ position: 'absolute', left: (size - head) / 2, top: 0, borderRadius: '50%', boxShadow: glow ? `0 0 0 6px ${glow}, 0 0 34px 8px ${withAlpha(glow, 0.7)}` : '0 4px 12px rgba(0,0,0,0.35)' }}>
          <ChristmasAvatar avatar={avatar} size={head} animated={!asleep} title="" />
          {asleep && <SleepFace size={head} person={Boolean(avatar.look)} />}
        </Box>
        {phone && (
          <Box
            className="cd-glow"
            sx={{ position: 'absolute', left: size * 0.62, top: head * 0.86, width: size * 0.17, height: size * 0.27, borderRadius: 1, border: '3px solid #10142c', background: done ? VIRADA_COLORS.green : '#cfeaff', boxShadow: `0 0 26px 10px ${withAlpha(done ? VIRADA_COLORS.green : '#9fd4ff', 0.55)}`, transform: 'rotate(-8deg)' }}
          />
        )}
        {done && (
          <Box className="cd-pop" sx={{ position: 'absolute', right: size * 0.06, top: -4, width: size * 0.29, height: size * 0.29, borderRadius: '50%', display: 'grid', placeItems: 'center', background: VIRADA_COLORS.green, color: '#04160b', fontWeight: 900, fontSize: size * 0.19 }}>
            ✓
          </Box>
        )}
      </Box>
      {asleep &&
        [0, 1, 2].map((index) => (
          <Box key={index} component="span" className="cd-zzz" sx={{ left: '62%', top: -4, fontWeight: 900, fontSize: size * 0.24, color: VIRADA_COLORS.champagne }} style={{ animationDelay: `${index * 0.93 - (id % 5) * 0.4}s` }}>
            Z
          </Box>
        ))}
      <Box
        sx={{
          position: 'relative',
          zIndex: 2,
          mt: asleep || face ? 0.5 : -1,
          px: 1,
          maxWidth: size,
          borderRadius: 1.5,
          background: 'rgba(8, 10, 36, 0.86)',
          border: `2px solid ${withAlpha(glow ?? avatar.color, 0.8)}`,
          fontWeight: 800,
          fontSize: Math.max(22, Math.min(32, size * 0.21)),
          lineHeight: 1.25,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {name}
      </Box>
      {tag && <Box sx={{ mt: 0.5, fontSize: Math.max(22, size * 0.19), fontWeight: 800, lineHeight: 1.1, textAlign: 'center' }}>{tag}</Box>}
    </Box>
  )
}

/** Corpinho de roupa branca (o cinto e o short têm a cor da pessoa). */
function Body({ color, raised, size, top }: { color: string; raised: boolean; size: number; top: number }) {
  return (
    <svg aria-hidden viewBox="0 0 100 70" width={size} height={size * 0.7} style={{ position: 'absolute', left: 0, top, overflow: 'visible' }}>
      <path d={raised ? 'M34 14 Q14 12 10 -12' : 'M34 14 Q18 24 20 42'} stroke="#fffaf0" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d={raised ? 'M66 14 Q86 12 90 -12' : 'M66 14 Q82 24 80 42'} stroke="#fffaf0" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M41 46 V64 M59 46 V64" stroke="#f0c9a0" strokeWidth="8" strokeLinecap="round" />
      <path d="M34 8 Q50 2 66 8 L70 42 H30 Z" fill="#fffaf0" />
      <path d="M30 38 H70 L72 54 H53 L50 47 L47 54 H28 Z" fill={color} />
    </svg>
  )
}

/** Máscara de dormir, bigode de canetinha e a boca do ronco. */
function SleepFace({ size, person }: { size: number; person: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 64 64" width={size} height={size} style={{ position: 'absolute', inset: 0 }}>
      <circle cx="32" cy="32" r="32" fill="rgba(20, 24, 70, 0.22)" />
      {/* Avatar montado: o rosto fica mais alto que o dos mascotes, e a boca é a dele. */}
      <g transform={person ? 'translate(0 -4)' : undefined}>
      <path d="M2 27 H62" stroke="#3b2a78" strokeWidth="4" />
      <path d="M9 30 Q9 20 20 20 H44 Q55 20 55 30 Q55 41 44 41 Q37 41 32 36 Q27 41 20 41 Q9 41 9 30 Z" fill="#7a5cf0" stroke="#3b2a78" strokeWidth="2" />
      <g stroke="#fffaf0" strokeWidth="2.6" fill="none" strokeLinecap="round">
        <path d="M15 29 q5.5 5 11 0" />
        <path d="M38 29 q5.5 5 11 0" />
      </g>
      </g>
      <path transform={person ? 'translate(0 -7.5)' : undefined} d="M32 47 q-5 -5 -10 -1 q-4 3 -7 -1 M32 47 q5 -5 10 -1 q4 3 7 -1" stroke="#14102e" strokeWidth="3" fill="none" strokeLinecap="round" />
      {!person && <ellipse cx="32" cy="54" rx="3.2" ry="4" fill="#14102e" />}
    </svg>
  )
}
