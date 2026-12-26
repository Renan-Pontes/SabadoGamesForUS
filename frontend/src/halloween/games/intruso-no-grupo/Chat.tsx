import { useId, type ReactNode } from 'react'
import { Box, Typography, type SxProps } from '@mui/material'
import { ChristmasAvatar, useAvatar } from '../../../natal/avatars'
import { FESTIVE_ROUND_FONT, withAlpha } from '../../ui'
import { INK, PAPER } from './look'
import './grupo.css'

/**
 * Peças do aplicativo de conversa da Virada (desenho próprio): papel de
 * parede de réveillon, balão com a cor de cada um, "digitando…", aviso cinza.
 */

/** Taça, foguete, onda e estrela em traço fino, andando devagar no fundo. */
export function Wallpaper({ color = '#8fe8b8', opacity = 0.1 }: { color?: string; opacity?: number }) {
  const id = `ig-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <div className="ig-wallpaper" aria-hidden style={{ opacity }}>
      <svg>
        <defs>
          <pattern id={id} width="160" height="160" patternUnits="userSpaceOnUse">
            <g fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 18h22l-4 18a8 8 0 0 1-14 0zM33 42v16M24 58h18" />
              <path d="M104 62l14-34 12 6-14 34zM118 28l10-10M108 68l-6 16" />
              <path d="M12 112q10-12 20 0t20 0 20 0M22 126q10-12 20 0t20 0" />
              <path d="M124 104v14M124 134v14M102 126h14M132 126h14M109 111l9 9M130 132l9 9M139 111l-9 9M118 132l-9 9" />
              <circle cx="78" cy="92" r="4" />
              <circle cx="74" cy="20" r="3" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
    </div>
  )
}

export function Dots() {
  return (
    <span aria-label="digitando">
      <i className="ig-dot" />
      <i className="ig-dot" />
      <i className="ig-dot" />
    </span>
  )
}

export function Face({ id, name, size, animated = false, frozen = false }: { id: number; name: string; size: number; animated?: boolean; frozen?: boolean }) {
  const avatar = useAvatar({ id, name })
  return <ChristmasAvatar avatar={avatar} size={size} animated={animated} frozen={frozen} title="" />
}

type BubbleProps = {
  by: number
  name: string
  /** null = visualizou e não respondeu. */
  text: ReactNode | null
  quote?: { name: string; text: string } | null
  right?: boolean
  /** Tamanho da letra (rem na TV, menor no celular). */
  size?: string
  avatar?: number
  enter?: boolean
  showName?: boolean
  sx?: SxProps
}

/** Balão com a cor da pessoa: nome, citação, texto e os dois tiques. */
export function Bubble({ by, name, text, quote = null, right = false, size = '2.1rem', avatar = 64, enter = false, showName = true, sx }: BubbleProps) {
  const look = useAvatar({ id: by, name })
  const tint = look.color
  const silent = text === null
  return (
    <Box
      className={enter ? `ig-bubble${right ? ' ig-bubble--right' : ''}` : undefined}
      sx={{ display: 'flex', flexDirection: right ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 1.25, maxWidth: '100%', minWidth: 0, ...sx }}
    >
      {avatar > 0 && <ChristmasAvatar avatar={look} size={avatar} title="" />}
      <Box
        sx={{
          position: 'relative',
          minWidth: 0,
          px: '0.75em',
          py: '0.45em',
          fontSize: size,
          color: silent ? 'rgba(255,255,255,0.72)' : INK,
          background: silent ? 'rgba(255,255,255,0.08)' : `color-mix(in srgb, ${tint} 26%, ${PAPER})`,
          border: silent ? '2px dashed rgba(255,255,255,0.28)' : `3px solid ${tint}`,
          borderRadius: right ? '1em 1em 0.2em 1em' : '1em 1em 1em 0.2em',
          boxShadow: silent ? 'none' : `0 6px 0 ${withAlpha('#000000', 0.28)}`,
        }}
      >
        {showName && (
          <Typography noWrap sx={{ fontSize: '0.78em', fontWeight: 800, lineHeight: 1.1, color: silent ? 'inherit' : `color-mix(in srgb, ${tint} 55%, ${INK})` }}>
            {name}
          </Typography>
        )}
        {quote && (
          <Box sx={{ my: '0.2em', pl: '0.5em', py: '0.1em', borderLeft: `0.2em solid ${withAlpha(INK, 0.45)}`, background: withAlpha(INK, 0.08), borderRadius: '0.3em', fontSize: '0.74em', lineHeight: 1.15, opacity: 0.85 }}>
            <b>{quote.name}:</b> {quote.text}
          </Box>
        )}
        <Typography component="div" sx={{ fontSize: silent ? '0.82em' : '1em', fontWeight: silent ? 600 : 700, fontStyle: silent ? 'italic' : 'normal', lineHeight: 1.16, overflowWrap: 'anywhere' }}>
          {silent ? '👀 visualizou e não respondeu' : text}
          {!silent && typeof text === 'string' && (
            <Box component="span" aria-hidden sx={{ ml: '0.4em', fontSize: '0.62em', color: '#1487c9', letterSpacing: '-0.35em', pr: '0.35em', whiteSpace: 'nowrap' }}>
              ✓✓
            </Box>
          )}
        </Typography>
      </Box>
    </Box>
  )
}

/** Aviso cinza no meio da conversa. */
export function Pill({ children, size = '1.7rem', color, enter = false }: { children: ReactNode; size?: string; color?: string; enter?: boolean }) {
  return (
    <Box
      className={enter ? 'animate-pop-in' : undefined}
      sx={{ alignSelf: 'center', maxWidth: '92%', textAlign: 'center', px: '1em', py: '0.3em', borderRadius: 999, fontSize: size, fontWeight: 700, lineHeight: 1.25, color: color ?? 'rgba(255,255,255,0.82)', background: 'rgba(7, 10, 32, 0.72)', border: `2px solid ${color ? withAlpha(color, 0.6) : 'rgba(255,255,255,0.14)'}` }}
    >
      {children}
    </Box>
  )
}

/** Foto do grupo: o emoji numa roda de confete. */
export function GroupPhoto({ icon, size }: { icon: string; size: number }) {
  return (
    <Box
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: '50%',
        display: 'grid',
        placeItems: 'center',
        fontSize: size * 0.52,
        lineHeight: 1,
        background: 'conic-gradient(from 20deg, #ff4f9a, #ffd23f, #3ee08f, #38d6ff, #9b6bff, #ff4f9a)',
        p: `${Math.max(3, size * 0.05)}px`,
      }}
    >
      <Box sx={{ width: '100%', height: '100%', borderRadius: '50%', display: 'grid', placeItems: 'center', background: '#141a45' }}>
        <span className="ig-breathe">{icon}</span>
      </Box>
    </Box>
  )
}

/** Título grande da casa. */
export function Big({ children, size = 'clamp(3rem, 4.6vw, 5.4rem)', color = '#fff', className, sx }: { children: ReactNode; size?: string; color?: string; className?: string; sx?: SxProps }) {
  return (
    <Typography className={className} component="div" sx={{ fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, fontSize: size, lineHeight: 1.05, color, textWrap: 'balance', ...sx }}>
      {children}
    </Typography>
  )
}
