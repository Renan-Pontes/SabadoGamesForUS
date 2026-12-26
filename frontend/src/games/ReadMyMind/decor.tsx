import type { CSSProperties, ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import type { SxProps, Theme } from '@mui/material'
import { playerColor } from '../utils'
import { WINDOW_TREATS, NUMBER_FONT, GLASS_COLORS, NIGHT } from './look'
import type { Player } from './types'
import { scatter, seatLabel } from './view'
import { MiniBack } from './MenteCard'

/**
 * Enfeites da Mente da Virada: vidas que são taças (e quebram), o prédio da
 * orla dos níveis, explosão de faíscas, a canga no deck e o assento de cada
 * jogador. Só SVG + CSS (as TVs são fraquinhas).
 */

function asArray(sx?: SxProps<Theme>) {
  return Array.isArray(sx) ? sx : sx ? [sx] : []
}

// ---------------------------------------------------------------------------
// Vidas: taças penduradas pelo pé, como em bar de praia
// ---------------------------------------------------------------------------

const STRINGS = [18, 34, 24, 40, 28]

export function GlassLives({ lives, max, size = 44, label = true }: { lives: number; max: number; size?: number; label?: boolean }) {
  return (
    <Box
      role="img"
      aria-label={`${lives} de ${max} ${max === 1 ? 'vida' : 'vidas'}`}
      sx={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
    >
      {label && (
        <Typography sx={{ fontSize: size * 0.3, letterSpacing: '0.2em', fontWeight: 800, color: 'var(--text-secondary)', lineHeight: 1, mb: 0.5 }}>
          TAÇAS
        </Typography>
      )}
      {/* Cordão de luz de onde as taças pendem */}
      <Box
        aria-hidden
        sx={{
          width: '100%',
          minWidth: size * max * 1.15,
          height: size * 0.22,
          borderRadius: '0 0 50% 50% / 0 0 100% 100%',
          borderBottom: `${Math.max(2, size * 0.07)}px dotted ${NIGHT.gold}`,
        }}
      />
      <Box sx={{ display: 'flex', gap: `${size * 0.18}px`, mt: `-${size * 0.08}px` }}>
        {Array.from({ length: max }, (_, index) => (
          <Box key={index} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: size }}>
            <Box sx={{ width: 2, height: (STRINGS[index % STRINGS.length] * size) / 60, background: 'rgba(244, 248, 255, 0.55)' }} />
            {index < lives ? (
              <Glass key={`ok-${index}`} color={GLASS_COLORS[index % GLASS_COLORS.length]} size={size} index={index} />
            ) : (
              <BrokenGlass key={`lost-${index}`} color={GLASS_COLORS[index % GLASS_COLORS.length]} size={size} />
            )}
          </Box>
        ))}
      </Box>
    </Box>
  )
}

function Glass({ color, size, index }: { color: string; size: number; index: number }) {
  return (
    <Box
      aria-hidden
      sx={{
        transformOrigin: 'top center',
        animation: `ornamentSwing ${2.4 + index * 0.4}s ease-in-out infinite`,
        animationDelay: `${-index * 0.6}s`,
        filter: `drop-shadow(0 0 ${size * 0.25}px ${color}88)`,
      }}
    >
      <svg width={size} height={size * 1.1} viewBox="0 0 40 44" style={{ display: 'block', overflow: 'visible' }}>
        {/* De cabeça para cima, com o espumante na cor da vida */}
        <path d="M11 3 L29 3 L26.5 21 Q25.5 27 20 27 Q14.5 27 13.5 21 Z" fill="rgba(255, 255, 255, 0.22)" stroke="#fffaf0" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M12 9 L28 9 L26.3 21 Q25.3 26 20 26 Q14.7 26 13.7 21 Z" fill={color} />
        <path d="M20 27 L20 38 M12 40 Q20 36 28 40" fill="none" stroke="#fffaf0" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="17" cy="19" r="1.5" fill="#fffaf0" opacity="0.85" />
        <circle cx="22.5" cy="15" r="1.2" fill="#fffaf0" opacity="0.85" />
        <circle cx="21" cy="22" r="1" fill="#fffaf0" opacity="0.85" />
        <path d="M14.5 7 L15.6 18" stroke="rgba(255, 255, 255, 0.8)" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </Box>
  )
}

const SHARDS = Array.from({ length: 9 }, (_, i) => ({
  angle: (i / 9) * Math.PI * 2 + scatter(i, 3),
  dist: 0.9 + scatter(i, 5) * 0.9,
  spin: Math.round((scatter(i, 7) - 0.5) * 720),
  scale: 0.6 + scatter(i, 9) * 0.7,
}))

/** Taça que acabou de quebrar: o pé fica e os cacos voam. */
function BrokenGlass({ color, size }: { color: string; size: number }) {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'relative',
        width: size,
        height: size * 1.1,
        '@keyframes rmmShard': {
          '0%': { opacity: 1, transform: 'translate(-50%, -50%) rotate(0deg) scale(1)' },
          '100%': {
            opacity: 0,
            transform: 'translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(var(--spin)) scale(0.4)',
          },
        },
        '@keyframes rmmPoof': {
          '0%': { opacity: 0.9, transform: 'translate(-50%, -50%) scale(0.4)' },
          '100%': { opacity: 0, transform: 'translate(-50%, -50%) scale(2.4)' },
        },
      }}
    >
      <svg width={size} height={size * 1.1} viewBox="0 0 40 44" style={{ display: 'block', overflow: 'visible' }}>
        <path d="M14.5 22 L17 18 L19.5 22 L22.5 17.5 L25.5 21.5 Q25 27 20 27 Q15 27 14.5 22 Z" fill={color} opacity="0.55" />
        <path d="M20 27 L20 38 M12 40 Q20 36 28 40" fill="none" stroke="rgba(255, 250, 240, 0.6)" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M11 3 L29 3 L26.5 21 M11 3 L13.5 21" fill="none" stroke="rgba(255, 250, 240, 0.3)" strokeWidth="1.6" strokeDasharray="3 4" />
      </svg>
      <Box
        sx={{
          position: 'absolute',
          left: '50%',
          top: '57%',
          width: size,
          height: size,
          borderRadius: '50%',
          border: `3px solid ${color}`,
          opacity: 0,
          animation: 'rmmPoof 700ms ease-out both',
        }}
      />
      {SHARDS.map((shard, index) => (
        <Box
          key={index}
          style={
            {
              '--dx': `${Math.cos(shard.angle) * shard.dist * size}px`,
              '--dy': `${Math.sin(shard.angle) * shard.dist * size + size * 0.6}px`,
              '--spin': `${shard.spin}deg`,
            } as CSSProperties
          }
          sx={{
            position: 'absolute',
            left: '50%',
            top: '57%',
            width: size * 0.22 * shard.scale,
            height: size * 0.3 * shard.scale,
            background: color,
            clipPath: 'polygon(50% 0, 100% 100%, 0 80%)',
            opacity: 0,
            animation: 'rmmShard 1100ms cubic-bezier(0.2, 0.7, 0.4, 1) both',
          }}
        />
      ))}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Prédio da orla: uma janela acende por nível vencido
// ---------------------------------------------------------------------------

export function WindowRow({
  opened,
  current,
  max,
  size = 48,
}: {
  /** Quantas janelas já acenderam (níveis vencidos). */
  opened: number
  /** Nível em jogo agora (janela piscando), ou null. */
  current: number | null
  max: number
  size?: number
}) {
  return (
    <Box
      role="img"
      aria-label={`Prédio da orla: ${opened} de ${max} níveis`}
      sx={{
        display: 'flex',
        gap: `${Math.round(size * 0.14)}px`,
        p: `${Math.round(size * 0.16)}px`,
        borderRadius: `${Math.round(size * 0.24)}px`,
        background: `linear-gradient(180deg, #3b3470, #1a1440)`,
        border: `2px solid ${NIGHT.gold}`,
        boxShadow: '0 8px 24px rgba(0,0,0,0.45), inset 0 0 0 3px rgba(0,0,0,0.25)',
      }}
    >
      {Array.from({ length: max }, (_, index) => {
        const day = index + 1
        const isOpen = day <= opened
        const isCurrent = current === day && !isOpen
        return (
          <Box
            key={day}
            sx={{
              position: 'relative',
              width: size,
              height: Math.round(size * 1.18),
              borderRadius: `${Math.round(size * 0.14)}px`,
              background: `radial-gradient(circle at 50% 45%, #fff2b8, ${NIGHT.gold})`,
              perspective: `${size * 6}px`,
              boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.35)',
              display: 'grid',
              placeItems: 'center',
              '--pulse-color': 'rgba(255, 210, 63, 0.85)',
              animation: isCurrent ? 'pulseGlow 1.6s ease-in-out infinite' : undefined,
            }}
          >
            <Box aria-hidden sx={{ fontSize: size * 0.56, lineHeight: 1 }}>
              {WINDOW_TREATS[index % WINDOW_TREATS.length]}
            </Box>
            {/* A persiana */}
            <Box
              aria-hidden
              sx={{
                position: 'absolute',
                inset: 0,
                borderRadius: `${Math.round(size * 0.14)}px`,
                transformOrigin: 'left center',
                transform: isOpen ? 'rotateY(-112deg)' : 'none',
                transition: 'transform 900ms cubic-bezier(0.3, 1.3, 0.5, 1)',
                backfaceVisibility: 'hidden',
                background:
                  day % 2
                    ? `linear-gradient(160deg, #5a35b8, #2c1770)`
                    : `linear-gradient(160deg, #1c6fa8, #0c3566)`,
                border: `2px solid ${isCurrent ? NIGHT.goldLight : 'rgba(255, 210, 63, 0.65)'}`,
                display: 'grid',
                placeItems: 'center',
                fontFamily: NUMBER_FONT,
                fontWeight: 700,
                fontSize: size * 0.5,
                color: '#fffaf0',
                textShadow: '0 2px 0 rgba(0,0,0,0.35)',
                boxShadow: isOpen ? 'none' : 'inset 0 -3px 0 rgba(0,0,0,0.25)',
              }}
            >
              {day}
              <Box
                sx={{
                  position: 'absolute',
                  right: '14%',
                  top: '50%',
                  width: size * 0.1,
                  height: size * 0.1,
                  borderRadius: '50%',
                  background: NIGHT.goldLight,
                }}
              />
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Explosão de faíscas (nível vencido)
// ---------------------------------------------------------------------------

const SPARKS = ['✦', '★', '✧', '✶', '●']
const SPARK_COLORS = [NIGHT.gold, NIGHT.pink, NIGHT.cyan, NIGHT.violet, NIGHT.cream]

export function SparkBurst({ count = 28, spread = 420, seed = 0 }: { count?: number; spread?: number; seed?: number }) {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: 0,
        height: 0,
        pointerEvents: 'none',
        zIndex: 5,
        '@keyframes rmmSpark': {
          '0%': { opacity: 0, transform: 'translate(-50%, -50%) scale(0.3)' },
          '15%': { opacity: 1 },
          '100%': { opacity: 0, transform: 'translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(var(--spin)) scale(1)' },
        },
      }}
    >
      {Array.from({ length: count }, (_, index) => {
        const angle = (index / count) * Math.PI * 2 + scatter(index, seed) * 0.5
        const dist = spread * (0.45 + scatter(index, seed + 1) * 0.55)
        return (
          <Box
            key={index}
            component="span"
            style={
              {
                '--dx': `${Math.cos(angle) * dist}px`,
                '--dy': `${Math.sin(angle) * dist * 0.7 + 60}px`,
                '--spin': `${Math.round((scatter(index, seed + 2) - 0.5) * 540)}deg`,
                animationDelay: `${Math.round(scatter(index, seed + 3) * 260)}ms`,
              } as CSSProperties
            }
            sx={{
              position: 'absolute',
              left: 0,
              top: 0,
              fontSize: 18 + scatter(index, seed + 4) * 30,
              color: SPARK_COLORS[index % SPARK_COLORS.length],
              textShadow: '0 0 10px rgba(255, 210, 63, 0.6)',
              opacity: 0,
              animation: 'rmmSpark 1900ms cubic-bezier(0.15, 0.7, 0.35, 1) both',
            }}
          >
            {SPARKS[index % SPARKS.length]}
          </Box>
        )
      })}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// A mesa: uma canga estendida no deck, com ondas de telepatia no centro
// ---------------------------------------------------------------------------

export function BeachTable({ children, sx, round = 48 }: { children: ReactNode; sx?: SxProps<Theme>; round?: number }) {
  return (
    <Box
      sx={[
        {
          position: 'relative',
          p: { xs: 1.25, md: 2 },
          borderRadius: `${round}px`,
          background: `linear-gradient(180deg, ${NIGHT.woodLight} 0%, ${NIGHT.wood} 40%, ${NIGHT.woodDark} 100%)`,
          boxShadow: '0 24px 60px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.18)',
          overflow: 'hidden',
        },
        ...asArray(sx),
      ]}
    >
      <Box
        sx={{
          position: 'relative',
          height: '100%',
          borderRadius: `${Math.max(12, round - 14)}px`,
          background: [
            'radial-gradient(ellipse 70% 60% at 50% 45%, rgba(255,255,255,0.08), transparent 70%)',
            'repeating-conic-gradient(from 0deg at 50% 50%, rgba(255, 210, 63, 0.07) 0deg 7.5deg, transparent 7.5deg 15deg)',
            `radial-gradient(ellipse at 50% 40%, #6a35d6 0%, ${NIGHT.cloth} 45%, ${NIGHT.clothDark} 100%)`,
          ].join(', '),
          boxShadow: 'inset 0 0 70px rgba(0,0,0,0.55), inset 0 0 0 3px rgba(255, 210, 63, 0.35)',
          outline: '2px dashed rgba(255, 210, 63, 0.28)',
          outlineOffset: '-14px',
          overflow: 'hidden',
          '@keyframes rmmWave': {
            '0%': { opacity: 0, transform: 'translate(-50%, -50%) scale(0.25)' },
            '20%': { opacity: 0.5 },
            '100%': { opacity: 0, transform: 'translate(-50%, -50%) scale(1)' },
          },
        }}
      >
        {[0, 1, 2].map((index) => (
          <Box
            key={index}
            aria-hidden
            sx={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: '78%',
              aspectRatio: '1.9',
              borderRadius: '50%',
              border: `3px solid ${[NIGHT.pink, NIGHT.gold, NIGHT.cyan][index]}`,
              opacity: 0,
              pointerEvents: 'none',
              animation: `rmmWave 6s ease-out ${index * 2}s infinite`,
              '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
            }}
          />
        ))}
        {children}
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Assento de cada jogador (TV)
// ---------------------------------------------------------------------------

/** Chapeuzinho de festa por cima do avatar. */
function PartyHat({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size * 0.7}
      viewBox="0 0 40 28"
      aria-hidden
      style={{ position: 'absolute', top: -size * 0.38, left: '50%', transform: 'translateX(-38%) rotate(14deg)', overflow: 'visible' }}
    >
      <path d="M7 27 L20 1 L33 27 Q20 32 7 27 Z" fill={NIGHT.violet} />
      <path d="M12.5 16 L26 12.5 L28.4 17.5 L10 22 Z" fill={NIGHT.gold} />
      <circle cx="20" cy="1" r="4" fill={NIGHT.pink} />
    </svg>
  )
}

export type SeatTone = 'normal' | 'justPlayed' | 'oops' | 'hadLower'

export function PlayerSeat({
  player,
  tone = 'normal',
  compact = false,
  revealed = [],
}: {
  player: Player
  tone?: SeatTone
  compact?: boolean
  /** Cartas menores reveladas no erro (aparecem viradas para cima). */
  revealed?: number[]
}) {
  const avatar = compact ? 46 : 62
  const out = player.isEliminated
  const ring =
    tone === 'justPlayed' ? NIGHT.gold : tone === 'oops' ? NIGHT.pink : tone === 'hadLower' ? NIGHT.cyan : 'rgba(255,255,255,0.25)'
  const count = player.cards.length
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 0.6,
        minWidth: compact ? 92 : 120,
        maxWidth: compact ? 130 : 170,
        opacity: out ? 0.55 : player.connected ? 1 : 0.6,
        transition: 'opacity 320ms ease',
      }}
    >
      <Box sx={{ position: 'relative', mt: `${avatar * 0.3}px` }}>
        <Box
          key={tone}
          className={tone === 'oops' ? 'animate-shake' : tone === 'justPlayed' ? 'animate-pop-in' : undefined}
          sx={{
            width: avatar,
            height: avatar,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            fontFamily: NUMBER_FONT,
            fontWeight: 700,
            fontSize: avatar * 0.46,
            color: '#0b1a33',
            background: out
              ? 'radial-gradient(circle at 35% 30%, #ffffff, #cfe3f7)'
              : `radial-gradient(circle at 35% 30%, #ffffff55, transparent 45%), ${playerColor(Number(player.id) || 0)}`,
            border: `3px solid ${ring}`,
            boxShadow: tone === 'normal' ? '0 6px 16px rgba(0,0,0,0.45)' : `0 0 22px ${ring}, 0 6px 16px rgba(0,0,0,0.45)`,
          }}
        >
          {out ? '🧊' : player.name.charAt(0).toUpperCase()}
        </Box>
        {!out && <PartyHat size={avatar * 0.62} />}
        {tone === 'oops' && (
          <Box
            className="animate-pop-in"
            sx={{ position: 'absolute', right: -10, top: -6, fontSize: avatar * 0.42, lineHeight: 1 }}
            aria-hidden
          >
            🙈
          </Box>
        )}
      </Box>

      <Typography
        noWrap
        sx={{
          maxWidth: '100%',
          fontWeight: 800,
          fontSize: compact ? '1.45rem' : '1.75rem',
          lineHeight: 1.1,
          color: tone === 'justPlayed' ? NIGHT.goldLight : 'var(--text-primary)',
        }}
      >
        {player.name}
      </Typography>

      {revealed.length > 0 ? (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {revealed.map((value) => (
            <Box
              key={value}
              className="animate-pop-in"
              sx={{
                px: 0.9,
                borderRadius: '8px',
                background: NIGHT.cream,
                color: NIGHT.ink,
                border: `2px solid ${NIGHT.cyan}`,
                fontFamily: NUMBER_FONT,
                fontWeight: 700,
                fontSize: compact ? '1.3rem' : '1.6rem',
                lineHeight: 1.3,
              }}
            >
              {value}
            </Box>
          ))}
        </Box>
      ) : out || count === 0 || !player.connected ? (
        <Typography sx={{ fontSize: compact ? '1.2rem' : '1.4rem', fontWeight: 700, color: out ? '#bdf1ff' : count === 0 ? NIGHT.green : 'var(--text-muted)' }}>
          {count === 0 && !out && player.connected ? '✓ ' : ''}
          {seatLabel(player)}
        </Typography>
      ) : (
        <Box sx={{ display: 'flex', alignItems: 'flex-end', height: compact ? 22 : 28 }} aria-label={seatLabel(player)}>
          {Array.from({ length: Math.min(count, 10) }, (_, index) => (
            <Box key={index} sx={{ ml: index ? (compact ? '-7px' : '-8px') : 0 }}>
              <MiniBack size={compact ? 14 : 18} tilt={(index - (Math.min(count, 10) - 1) / 2) * 6} />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  )
}
